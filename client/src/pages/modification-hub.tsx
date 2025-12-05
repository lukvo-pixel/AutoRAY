import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ChevronLeft } from "lucide-react";

export default function ModificationHub() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen p-6 space-y-8">
      {/* Back Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate("/knowledge-grid")}
        className="gap-2"
        data-testid="button-back-to-knowledge-grid"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Knowledge Grid
      </Button>

      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-4xl font-bold text-white">Car Modification Hub</h1>
        <p className="text-gray-400 text-lg">
          Explore tuning, engine upgrades, exhaust mods, suspension mods, and more.
        </p>
      </div>

      {/* Placeholder Content */}
      <Card className="p-8 bg-gradient-to-br from-purple-500/10 via-background/50 to-pink-500/10 border-purple-500/30">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Coming Soon</h2>
          <p className="text-gray-300">
            Comprehensive modification guides, performance upgrades, and tuning recommendations are being prepared.
          </p>
          <Button
            onClick={() => navigate("/modifications")}
            data-testid="button-view-full-hub"
          >
            View Full Modifications Hub
          </Button>
        </div>
      </Card>
    </div>
  );
}
