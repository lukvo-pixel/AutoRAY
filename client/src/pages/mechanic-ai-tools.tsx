import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain } from "lucide-react";

export default function MechanicAIToolsPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Brain className="h-8 w-8 text-pink-400" />
          <h1 className="text-3xl font-bold">EvoSync AI Tools</h1>
        </div>
        <p className="text-muted-foreground mb-6">AI-powered insights for your business</p>
        <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
          <Badge className="mb-4">Coming Soon</Badge>
          <h2 className="text-2xl font-semibold">AI Assistant for Mechanics</h2>
          <p className="text-muted-foreground mt-2">Get AI-powered recommendations, pricing suggestions, and business insights tailored to your shop.</p>
        </Card>
      </div>
    </div>
  );
}
