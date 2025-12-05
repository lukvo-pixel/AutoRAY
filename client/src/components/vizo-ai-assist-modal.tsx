import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Brain, Send, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface VizoAIAssistModalProps {
  isOpen: boolean;
  onClose: () => void;
  vizoTitle: string;
  vizoDescription?: string;
}

export function VizoAIAssistModal({
  isOpen,
  onClose,
  vizoTitle,
  vizoDescription,
}: VizoAIAssistModalProps) {
  const { toast } = useToast();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string }>
  >([
    {
      role: "assistant",
      content: `I'm your AI assistant. Ask me anything about this reel: "${vizoTitle}". I can help identify cars, provide details, suggest tags, or enhance descriptions.`,
    },
  ]);

  const askAI = useMutation({
    mutationFn: async (q: string) => {
      const context = `Reel Title: "${vizoTitle}"\nDescription: ${vizoDescription || "No description"}\n\nUser Question: ${q}`;
      
      const response = await apiRequest("POST", "/api/ai/chat", {
        message: context,
        conversationType: "vizo-assist",
      });
      return response.json();
    },
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        { role: "user", content: question },
        {
          role: "assistant",
          content: data.response || "I couldn't process that. Try asking something specific.",
        },
      ]);
      setQuestion("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to get AI response",
        variant: "destructive",
        duration: 2000,
      });
    },
  });

  const handleSubmit = () => {
    if (!question.trim()) return;
    askAI.mutate(question);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[90vw] max-w-lg bg-[rgba(15,20,35,0.95)] backdrop-blur-xl border border-cyan-400/30 shadow-[0_0_30px_rgba(0,229,255,0.3)]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-cyan-400" />
            <DialogTitle className="text-white">AI Assist</DialogTitle>
          </div>
        </DialogHeader>

        <ScrollArea className="h-96 pr-4 space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-xs rounded-lg p-3 ${
                  msg.role === "user"
                    ? "bg-cyan-500/30 border border-cyan-400/50 text-white"
                    : "bg-white/10 border border-white/20 text-white/90"
                }`}
              >
                <p className="text-sm">{msg.content}</p>
              </div>
            </div>
          ))}
        </ScrollArea>

        <div className="flex gap-2 mt-4">
          <Input
            placeholder="Ask about this reel..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter") handleSubmit();
            }}
            className="bg-white/10 border border-white/20 text-white placeholder:text-white/50"
            disabled={askAI.isPending}
          />
          <Button
            size="icon"
            onClick={handleSubmit}
            disabled={!question.trim() || askAI.isPending}
            className="bg-cyan-500/30 border border-cyan-400/50 hover:bg-cyan-500/40"
          >
            <Send className="h-4 w-4 text-cyan-400" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={onClose}
            className="text-white/60 hover:text-white"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
