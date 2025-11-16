import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { MessageCircle, X, Send, Loader2, Minimize2 } from "lucide-react";
import { EvoAvatar } from "@/components/evo-avatar";
import { queryClient } from "@/lib/queryClient";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "wouter";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className="text-[14px] leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children, ...props }) => {
            if (href?.startsWith('/')) {
              return (
                <Link
                  href={href}
                  className="text-primary hover:text-primary/80 underline font-medium transition-colors"
                >
                  {children}
                </Link>
              );
            }
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 underline font-medium transition-colors"
                {...props}
              >
                {children}
              </a>
            );
          },
          p: ({ children }) => <div className="my-1">{children}</div>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [message, setMessage] = useState("");
  const [streamingMessage, setStreamingMessage] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: chatHistory = [] } = useQuery<ChatMessage[]>({
    queryKey: ["/api/ai/chat-history"],
    enabled: isOpen,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, streamingMessage]);

  const chatMutation = useMutation({
    mutationFn: async (msg: string) => {
      const formData = new FormData();
      formData.append('message', msg);
      
      setIsStreaming(true);
      setStreamingMessage("");
      
      const response = await fetch('/api/ai/chat-stream', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      
      if (!response.ok) throw new Error('Failed to send message');
      
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      
      if (!reader) throw new Error('No response stream');
      
      let fullMessage = '';
      let buffer = '';
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              
              if (data.content) {
                fullMessage += data.content;
                setStreamingMessage(fullMessage);
              }
              
              if (data.done) {
                setStreamingMessage(fullMessage);
                setIsStreaming(false);
                return { success: true };
              }
              
              if (data.error) throw new Error(data.error);
            } catch (parseError) {
              console.warn('SSE parse error:', parseError);
            }
          }
        }
      }
      
      if (fullMessage) setStreamingMessage(fullMessage);
      setIsStreaming(false);
      return { success: true };
    },
    onSuccess: async () => {
      setMessage("");
      await queryClient.invalidateQueries({ queryKey: ["/api/ai/chat-history"] });
      await queryClient.refetchQueries({ queryKey: ["/api/ai/chat-history"] });
      setStreamingMessage("");
    },
    onError: () => {
      setIsStreaming(false);
      setStreamingMessage("");
    },
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    chatMutation.mutate(message);
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg bg-gradient-to-br from-primary to-purple-500 hover:shadow-xl hover:scale-105 transition-all z-50"
        data-testid="button-open-chat"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>
    );
  }

  if (isMinimized) {
    return (
      <Button
        onClick={() => setIsMinimized(false)}
        className="fixed bottom-6 right-6 h-12 px-4 rounded-full shadow-lg bg-gradient-to-br from-primary to-purple-500 hover:shadow-xl transition-all z-50 flex items-center gap-2"
        data-testid="button-restore-chat"
      >
        <EvoAvatar size="sm" />
        <span className="text-sm font-medium">EvoSync</span>
        <MessageCircle className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 w-[380px] h-[600px] shadow-2xl z-50 flex flex-col border-primary/20 bg-card/95 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-primary/10 bg-gradient-to-r from-primary/10 to-purple-500/10">
        <div className="flex items-center gap-3">
          <EvoAvatar size="sm" />
          <div>
            <h3 className="font-semibold text-sm">EvoSync</h3>
            <p className="text-xs text-muted-foreground">Automotive AI Assistant</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setIsMinimized(true)}
            data-testid="button-minimize-chat"
          >
            <Minimize2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setIsOpen(false)}
            data-testid="button-close-chat"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {chatHistory.length === 0 && !isStreaming && (
            <div className="text-center py-8 space-y-3">
              <EvoAvatar size="md" />
              <p className="text-sm text-muted-foreground">
                Hi! Ask me anything about cars.
              </p>
            </div>
          )}

          {chatHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} items-end gap-2`}
            >
              {msg.role === "assistant" && (
                <div className="flex-shrink-0">
                  <EvoAvatar size="xs" />
                </div>
              )}
              
              <div
                className={`max-w-[75%] rounded-2xl px-3 py-2 ${
                  msg.role === "user"
                    ? "bg-primary/60 text-white rounded-br-sm"
                    : "bg-accent/10 border border-accent/20 text-foreground rounded-bl-sm"
                }`}
              >
                <MarkdownMessage content={msg.content} />
              </div>
            </div>
          ))}

          {isStreaming && streamingMessage && (
            <div className="flex justify-start items-end gap-2">
              <div className="flex-shrink-0">
                <EvoAvatar size="xs" />
              </div>
              <div className="max-w-[75%] rounded-2xl px-3 py-2 bg-accent/10 border border-accent/20 text-foreground rounded-bl-sm">
                <MarkdownMessage content={streamingMessage} />
                <span className="inline-block w-1 h-4 ml-0.5 bg-accent animate-pulse" />
              </div>
            </div>
          )}

          {chatMutation.isPending && !streamingMessage && (
            <div className="flex justify-start items-end gap-2">
              <div className="flex-shrink-0">
                <EvoAvatar size="xs" />
              </div>
              <div className="rounded-2xl px-3 py-2 bg-accent/10 border border-accent/20 rounded-bl-sm">
                <Loader2 className="h-4 w-4 animate-spin text-accent" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t border-primary/10">
        <div className="flex items-center gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask about your car..."
            className="flex-1"
            disabled={chatMutation.isPending}
            data-testid="input-floating-chat"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!message.trim() || chatMutation.isPending}
            className="bg-primary hover:bg-primary/90"
            data-testid="button-send-floating-chat"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </Card>
  );
}
