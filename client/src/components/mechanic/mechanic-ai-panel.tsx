import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Activity, MessageCircle, Sparkles, Search, Camera, Clock, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Mechanics } from "@shared/schema";

const modes = [
  { id: "quote", label: "AI Quote Writer", icon: FileText },
  { id: "diagnostics", label: "AI Diagnostics", icon: Activity },
  { id: "reply", label: "AI Customer Reply", icon: MessageCircle },
  { id: "recommend", label: "AI Recommendations", icon: Sparkles },
  { id: "parts", label: "AI Parts Finder", icon: Search },
  { id: "photo", label: "AI Photo Analyzer", icon: Camera },
  { id: "time", label: "AI Job Time Estimator", icon: Clock },
];

interface MechanicAIPanelProps {
  mechanic?: Mechanics;
}

export default function MechanicAIPanel({ mechanic }: MechanicAIPanelProps) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState("quote");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Get current user
  const { data: userData } = useQuery({
    queryKey: ["/api/auth/user"],
  });

  const handleRunAI = async () => {
    if (!input.trim()) {
      toast({
        title: "Input required",
        description: "Please provide information for the AI to analyze.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setOutput("");

    try {
      const res = await fetch("/api/evosync/mechanic-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input,
          mode,
          mechanicId: mechanic?.id,
          userId: userData?.id,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || errorData.message || "AI analysis failed");
      }

      const data = await res.json();
      setOutput(data.result);
      toast({
        title: "Analysis complete",
        description: "EvoSync AI has processed your request.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to run AI analysis",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const currentMode = modes.find((m) => m.id === mode);
  const CurrentIcon = currentMode?.icon || FileText;

  return (
    <Card className="p-6 bg-gradient-to-br from-primary/5 via-purple-500/5 to-transparent border-primary/20 mt-8">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-primary/10 rounded-lg">
          <CurrentIcon className="h-5 w-5 text-primary" />
        </div>
        <h2 className="text-xl font-semibold">EvoSync AI — Mechanic Intelligence Suite</h2>
      </div>

      {/* Mode Selector */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
        {modes.map((m) => {
          const ModeIcon = m.icon;
          return (
            <Button
              key={m.id}
              variant={mode === m.id ? "default" : "outline"}
              size="sm"
              onClick={() => setMode(m.id)}
              className="flex items-center gap-1 whitespace-nowrap"
              data-testid={`button-ai-mode-${m.id}`}
            >
              <ModeIcon className="h-3 w-3" />
              <span className="text-xs">{m.label}</span>
            </Button>
          );
        })}
      </div>

      {/* Input Area */}
      <Textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={`Enter information for ${currentMode?.label || "AI analysis"}…`}
        className="w-full mt-4 resize-none"
        rows={5}
        data-testid="textarea-ai-input"
      />

      {/* Run Button */}
      <Button
        onClick={handleRunAI}
        disabled={loading || !input.trim()}
        className="w-full mt-4"
        data-testid="button-run-evosync-ai"
      >
        {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
        {loading ? "Running EvoSync AI..." : "Run EvoSync AI"}
      </Button>

      {/* Output Area */}
      {output && (
        <Card className="mt-6 p-4 bg-muted border-primary/20">
          <div className="text-sm text-muted-foreground mb-2">AI Analysis Result:</div>
          <div className="text-sm whitespace-pre-wrap text-foreground" data-testid="div-ai-output">
            {output}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => {
              navigator.clipboard.writeText(output);
              toast({
                title: "Copied",
                description: "Result copied to clipboard",
              });
            }}
            data-testid="button-copy-ai-result"
          >
            Copy Result
          </Button>
        </Card>
      )}
    </Card>
  );
}
