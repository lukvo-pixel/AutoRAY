import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { MessageCircle, X, Send, Loader2, Minimize2, ThumbsUp, ThumbsDown, ChevronDown } from "lucide-react";
import { EvoAvatar } from "@/components/evo-avatar";
import { useCommentsContext } from "@/contexts/comments-context";
import { useRecommendationContext } from "@/contexts/recommendation-context";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "wouter";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  confidence?: "low" | "medium" | "high";
  dataUsed?: any;
  reasoningSummary?: string;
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
  const { commentsDrawerOpen } = useCommentsContext();
  const { recommendationPanelOpen } = useRecommendationContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [message, setMessage] = useState("");
  const [streamingMessage, setStreamingMessage] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [expandedMessage, setExpandedMessage] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load initial history only once when chat opens
  useEffect(() => {
    if (isOpen && !historyLoaded) {
      fetch('/api/ai/chat-history', { credentials: 'include' })
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setChatHistory(data.map((msg: any, i: number) => ({
              ...msg,
              id: msg.id || `history-${i}`,
            })));
          }
          setHistoryLoaded(true);
        })
        .catch(() => setHistoryLoaded(true));
    }
  }, [isOpen, historyLoaded]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, streamingMessage]);

  useEffect(() => {
    const handlePageExit = () => {
      navigator.sendBeacon('/api/ai/chat-history-clear');
    };

    window.addEventListener('beforeunload', handlePageExit);
    window.addEventListener('pagehide', handlePageExit);

    return () => {
      window.removeEventListener('beforeunload', handlePageExit);
      window.removeEventListener('pagehide', handlePageExit);
    };
  }, []);

  const chatMutation = useMutation({
    mutationFn: async (msg: string) => {
      // Add user message to chat history immediately
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: msg,
        createdAt: new Date().toISOString(),
      };
      setChatHistory(prev => [...prev, userMsg]);
      
      setIsStreaming(true);
      setStreamingMessage("");
      
      // Try simple JSON endpoint first (more reliable)
      try {
        const formData = new FormData();
        formData.append('message', msg);
        const response = await fetch('/api/ai/chat', {
          method: 'POST',
          credentials: 'include',
          body: formData,
        });
        
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const data = await response.json();
        
        if (data.success && data.message) {
          const assistantMsg: ChatMessage = {
            id: `assistant-${Date.now()}`,
            role: "assistant",
            content: data.message,
            createdAt: new Date().toISOString(),
          };
          setChatHistory(prev => [...prev, assistantMsg]);
          setStreamingMessage("");
          setIsStreaming(false);
          return { success: true };
        } else {
          throw new Error(data.error || 'No response from AI');
        }
      } catch (jsonError) {
        console.warn('[Chat] JSON endpoint failed, trying streaming:', jsonError);
        
        // Fallback to streaming if JSON endpoint fails
        const formData = new FormData();
        formData.append('message', msg);
        
        try {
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
                    // Add assistant message to chat history and clear streaming
                    const assistantMsg: ChatMessage = {
                      id: `assistant-${Date.now()}`,
                      role: "assistant",
                      content: fullMessage,
                      createdAt: new Date().toISOString(),
                    };
                    setChatHistory(prev => [...prev, assistantMsg]);
                    setStreamingMessage("");
                    setIsStreaming(false);
                    return { success: true };
                  }

                  if (data.error) throw new Error(data.error);
                } catch (parseError) {
                  // SSE parse error silently ignored
                }
              }
            }
          }
        } catch (streamError) {
          console.error('[Chat] Stream error:', streamError);
          throw streamError;
        }
      }
      
      // Handle case where stream ends without data.done
      if (fullMessage) {
        const assistantMsg: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: fullMessage,
          createdAt: new Date().toISOString(),
        };
        setChatHistory(prev => [...prev, assistantMsg]);
        setStreamingMessage("");
      }
      setIsStreaming(false);
      return { success: true };
    },
    onSuccess: () => {
      setMessage("");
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

  const handleFeedback = async (messageId: string, isPositive: boolean) => {
    try {
      const msg = chatHistory.find(m => m.id === messageId);
      if (!msg) return;
      
      await fetch('/api/ai/feedback', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isPositive,
          rawPrompt: chatHistory.find(m => m.role === "user" && chatHistory.indexOf(m) < chatHistory.indexOf(msg))?.content || msg.content,
          aiResponse: { message: msg.content, confidence: msg.confidence },
          confidence: msg.confidence,
        }),
      });
    } catch (error) {
      // Failed to save feedback silently ignored
    }
  };

  // Don't render if comments panel or recommendation panel is open - all hooks have been called above
  if (commentsDrawerOpen || recommendationPanelOpen) {
    return null;
  }

  if (!isOpen) {
    return (
      <div className="fixed bottom-7 right-7 z-[999999]">
        {/* Animated glow rings */}
        <div className="absolute inset-0 rounded-full bg-primary/30 blur-xl animate-pulse" />
        <div className="absolute inset-0 rounded-full bg-accent/30 blur-2xl animate-pulse" style={{ animationDelay: '0.5s' }} />
        
        <Button
          onClick={() => setIsOpen(true)}
          className="relative h-14 w-14 rounded-full shadow-2xl bg-gradient-to-br from-primary via-primary to-accent hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] hover:scale-110 transition-all duration-300 border-2 border-primary/50"
          data-testid="button-open-chat"
        >
          <MessageCircle className="h-6 w-6 drop-shadow-[0_0_4px_rgba(255,255,255,0.8)]" />
          <div className="absolute -top-1 -right-1 h-3 w-3 bg-accent rounded-full animate-ping" />
          <div className="absolute -top-1 -right-1 h-3 w-3 bg-accent rounded-full" />
        </Button>
      </div>
    );
  }

  if (isMinimized) {
    return (
      <div className="fixed bottom-7 right-7 z-[999999]">
        <div className="absolute inset-0 rounded-full bg-primary/20 blur-lg animate-pulse" />
        <Button
          onClick={() => setIsMinimized(false)}
          className="relative h-12 px-4 rounded-full shadow-xl bg-gradient-to-br from-primary to-accent hover:shadow-[0_0_20px_rgba(0,240,255,0.5)] transition-all flex items-center gap-2 border border-primary/30"
          data-testid="button-restore-chat"
        >
          <EvoAvatar size="xs" animated />
          <span className="text-sm font-medium">EvoSync</span>
          <MessageCircle className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <Card 
      className="fixed w-[380px] h-[600px] shadow-2xl z-[999999] flex flex-col border-primary/30 bg-card/95 backdrop-blur-sm shadow-[0_0_40px_rgba(0,240,255,0.2)] pointer-events-auto transition-all duration-300"
      style={{ 
        bottom: '28px',
        right: '28px',
        opacity: isOpen ? 1 : 0,
        transform: isOpen ? 'scale(1)' : 'scale(0.95)',
        pointerEvents: isOpen ? 'auto' : 'none',
      }}
    >
      {/* Header */}
      <div 
        className="flex items-center justify-between p-4 border-b border-primary/20 bg-gradient-to-r from-primary/10 to-accent/10"
      >
        <div className="flex items-center gap-3">
          <EvoAvatar size="sm" animated />
          <div>
            <h3 className="font-semibold text-sm flex items-center gap-2">
              EvoSync
              <span className="h-2 w-2 bg-accent rounded-full animate-pulse" />
            </h3>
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
            <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} items-end gap-2`}>
              {msg.role === "assistant" && <div className="flex-shrink-0"><EvoAvatar size="xs" /></div>}
              
              <div className="flex flex-col gap-1 max-w-[75%]">
                <div className={`rounded-2xl px-3 py-2 ${msg.role === "user" ? "bg-primary/60 text-white rounded-br-sm" : "bg-accent/10 border border-accent/20 text-foreground rounded-bl-sm"}`}>
                  <MarkdownMessage content={msg.content} />
                </div>
                
                {msg.role === "assistant" && (
                  <div className="flex items-center gap-1 px-1">
                    {msg.confidence && (
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        msg.confidence === "high" ? "bg-green-500/20 text-green-700 dark:text-green-300" :
                        msg.confidence === "medium" ? "bg-yellow-500/20 text-yellow-700 dark:text-yellow-300" :
                        "bg-red-500/20 text-red-700 dark:text-red-300"
                      }`} data-testid="badge-confidence">
                        {msg.confidence === "high" ? "✓ High" : msg.confidence === "medium" ? "~ Medium" : "? Low"} confidence
                      </span>
                    )}
                    
                    {msg.reasoningSummary && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-5 w-5 p-0"
                        onClick={() => setExpandedMessage(expandedMessage === msg.id ? null : msg.id)}
                        data-testid="button-expand-reasoning"
                      >
                        <ChevronDown className={`h-3 w-3 transition-transform ${expandedMessage === msg.id ? "rotate-180" : ""}`} />
                      </Button>
                    )}
                    
                    <Button type="button" variant="ghost" size="sm" className="h-5 w-5 p-0" onClick={() => handleFeedback(msg.id, true)} data-testid="button-thumbs-up">
                      <ThumbsUp className="h-3 w-3" />
                    </Button>
                    <Button type="button" variant="ghost" size="sm" className="h-5 w-5 p-0" onClick={() => handleFeedback(msg.id, false)} data-testid="button-thumbs-down">
                      <ThumbsDown className="h-3 w-3" />
                    </Button>
                  </div>
                )}
                
                {expandedMessage === msg.id && msg.reasoningSummary && (
                  <div className="text-xs text-muted-foreground bg-muted/50 rounded p-2 mt-1" data-testid="text-reasoning">
                    <p className="font-semibold mb-1">How I calculated this:</p>
                    <p>{msg.reasoningSummary}</p>
                    {msg.dataUsed && (
                      <div className="mt-1 pt-1 border-t border-muted">
                        <p className="font-semibold">Data used:</p>
                        {msg.dataUsed.year && <p>{msg.dataUsed.year} {msg.dataUsed.make} {msg.dataUsed.model}</p>}
                        {msg.dataUsed.currentMileage && <p>{msg.dataUsed.currentMileage?.toLocaleString()} miles</p>}
                        {msg.dataUsed.drivingBehavior && <p>Driving: {msg.dataUsed.drivingBehavior}</p>}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {streamingMessage && (
            <div className="flex justify-start items-end gap-2">
              <div className="flex-shrink-0">
                <EvoAvatar size="xs" />
              </div>
              <div className="max-w-[75%] rounded-2xl px-3 py-2 bg-accent/10 border border-accent/20 text-foreground rounded-bl-sm">
                <MarkdownMessage content={streamingMessage} />
                {isStreaming && <span className="inline-block w-1 h-4 ml-0.5 bg-accent animate-pulse" />}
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
