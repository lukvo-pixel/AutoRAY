import { useState, useEffect } from "react";
import { X, ExternalLink, MessageSquare, Package, AlertCircle, Wrench, DollarSign, TrendingDown, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PartData {
  id: string;
  name: string;
  description: string;
  function: string;
  importance: string;
  symptoms: string;
  replacementInterval: string;
  costRange: string;
  difficultyLevel: string;
  safetyRisk: string;
  partLinks: {
    autoZone: string;
    oReilly: string;
    amazon: string;
  };
}

interface CarPartsPanelProps {
  selectedPart: PartData | null;
  onClose: () => void;
  onAskEvoSync: (partName: string) => void;
}

export function CarPartsPanel({ selectedPart, onClose, onAskEvoSync }: CarPartsPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(!!selectedPart);
  }, [selectedPart]);

  if (!selectedPart) return null;

  const getSafetyColor = (risk: string) => {
    if (risk.includes("Critical")) return "bg-destructive/20 text-destructive border-destructive/30";
    if (risk.includes("High")) return "bg-yellow-500/20 text-yellow-600 border-yellow-500/30";
    return "bg-primary/20 text-primary border-primary/30";
  };

  const getDifficultyColor = (level: string) => {
    if (level.includes("Expert")) return "bg-red-500/20 text-red-600 border-red-500/30";
    if (level.includes("Moderate")) return "bg-yellow-500/20 text-yellow-600 border-yellow-500/30";
    return "bg-green-500/20 text-green-600 border-green-500/30";
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sliding Panel */}
      <div
        className={`fixed right-0 top-0 bottom-0 w-96 bg-gradient-to-br from-card/95 via-card/90 to-card/85 backdrop-blur-xl border-l border-primary/20 shadow-2xl z-50 transform transition-transform duration-300 ease-out overflow-y-auto ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-b from-card/95 to-card/80 border-b border-primary/10 p-6 z-10">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-foreground mb-1">{selectedPart.name}</h2>
              <p className="text-sm text-muted-foreground">{selectedPart.description}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="flex-shrink-0 hover-elevate"
              data-testid="button-close-parts-panel"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Function */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-foreground">What It Does</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.function}</p>
          </div>

          {/* Importance */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-accent" />
              <h3 className="font-semibold text-foreground">Why It's Important</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.importance}</p>
          </div>

          {/* Symptoms */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-yellow-500" />
              <h3 className="font-semibold text-foreground">Failure Symptoms</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{selectedPart.symptoms}</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            {/* Replacement Interval */}
            <Card className="p-3 border-primary/10 bg-primary/5">
              <p className="text-xs text-muted-foreground mb-1">Replacement Interval</p>
              <p className="text-sm font-semibold text-foreground">{selectedPart.replacementInterval}</p>
            </Card>

            {/* Cost Range */}
            <Card className="p-3 border-accent/10 bg-accent/5">
              <p className="text-xs text-muted-foreground mb-1">Cost Range</p>
              <p className="text-sm font-semibold text-foreground">{selectedPart.costRange}</p>
            </Card>

            {/* Difficulty */}
            <Card className={`p-3 border ${getDifficultyColor(selectedPart.difficultyLevel).split(" ")[0]}`}>
              <p className="text-xs text-muted-foreground mb-1">Difficulty</p>
              <Badge variant="outline" className={getDifficultyColor(selectedPart.difficultyLevel)}>
                {selectedPart.difficultyLevel}
              </Badge>
            </Card>

            {/* Safety Risk */}
            <Card className={`p-3 border ${getSafetyColor(selectedPart.safetyRisk).split(" ")[0]}`}>
              <p className="text-xs text-muted-foreground mb-1">Safety Risk</p>
              <Badge variant="outline" className={getSafetyColor(selectedPart.safetyRisk)}>
                {selectedPart.safetyRisk}
              </Badge>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-4">
            {/* Ask EvoSync */}
            <Button
              onClick={() => {
                onAskEvoSync(selectedPart.name);
                onClose();
              }}
              className="w-full hover-elevate"
              data-testid="button-ask-evosync"
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Ask EvoSync about {selectedPart.name}
            </Button>

            {/* View Parts Pricing */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground px-1">Buy {selectedPart.name}:</p>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="hover-elevate text-xs"
                  data-testid="button-parts-autozone"
                >
                  <a href={selectedPart.partLinks.autoZone} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3 w-3 mr-1" />
                    AutoZone
                  </a>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="hover-elevate text-xs"
                  data-testid="button-parts-oreilly"
                >
                  <a href={selectedPart.partLinks.oReilly} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3 w-3 mr-1" />
                    O'Reilly
                  </a>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="hover-elevate text-xs"
                  data-testid="button-parts-amazon"
                >
                  <a href={selectedPart.partLinks.amazon} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3 w-3 mr-1" />
                    Amazon
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
