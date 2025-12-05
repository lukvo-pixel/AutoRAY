import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { modCategories, modifications, calculateHPGain } from "@/data/modifications";
import { useLocation } from "wouter";
import { useState } from "react";
import { Zap, Gauge, Circle, Square, Activity, Wind, Monitor, Cpu, Plus, X, TrendingUp, Palette } from "lucide-react";

const iconMap: Record<string, any> = {
  Zap, Gauge, Circle, Square, Activity, Wind, Monitor, Cpu, Palette
};

export default function ModificationsHub() {
  const [, navigate] = useLocation();
  const [showCalculator, setShowCalculator] = useState(false);
  const [selectedMods, setSelectedMods] = useState<string[]>([]);
  const hpGain = calculateHPGain(selectedMods);

  const toggleMod = (modId: string) => {
    setSelectedMods(prev =>
      prev.includes(modId) ? prev.filter(m => m !== modId) : [...prev, modId]
    );
  };

  return (
    <div className="min-h-screen p-6 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold text-white">Car Modification Hub</h1>
        <p className="text-gray-400">Learn about every popular modification for performance, sound, style, and handling</p>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {modCategories.map((category) => {
          const Icon = iconMap[category.icon];
          const modCount = modifications.filter(m => m.category === category.id).length;

          return (
            <Card
              key={category.id}
              className="cursor-pointer hover-elevate transition-all"
              onClick={() => navigate(`/modifications/${category.id}`)}
              data-testid={`card-mod-category-${category.id}`}
              style={{
                background: "var(--box-bg)",
                border: "1px solid var(--box-border)",
                boxShadow: "var(--box-shadow)",
              }}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                    <CardDescription className="text-xs mt-1">{modCount} modifications</CardDescription>
                  </div>
                  <Icon className="h-5 w-5 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">{category.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* HP Calculator */}
      <Card
        style={{
          background: "var(--box-bg)",
          border: "1px solid var(--box-border)",
          boxShadow: "var(--box-shadow)",
        }}
        className="w-full"
      >
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <CardTitle>Horsepower Gain Estimator</CardTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCalculator(!showCalculator)}
              data-testid="button-toggle-calculator"
            >
              {showCalculator ? "Hide" : "Show"}
            </Button>
          </div>
        </CardHeader>

        {showCalculator && (
          <CardContent className="space-y-6">
            {/* Mod Selection */}
            <div className="space-y-3">
              <p className="text-sm font-medium">Select Modifications</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {modifications
                  .filter(m => m.hpGain)
                  .slice(0, 12)
                  .map(mod => (
                    <button
                      key={mod.id}
                      onClick={() => toggleMod(mod.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                        selectedMods.includes(mod.id)
                          ? "bg-primary text-primary-foreground"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                      data-testid={`button-select-mod-${mod.id}`}
                    >
                      {mod.name}
                    </button>
                  ))}
              </div>
            </div>

            {/* Results */}
            {selectedMods.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-primary/20">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Total HP Gain</p>
                    <p className="text-2xl font-bold text-primary">+{hpGain.total}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Risk Level</p>
                    <Badge
                      variant={
                        hpGain.riskLevel === "Low"
                          ? "default"
                          : hpGain.riskLevel === "Moderate"
                          ? "secondary"
                          : "destructive"
                      }
                    >
                      {hpGain.riskLevel}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Mods Selected</p>
                    <p className="text-2xl font-bold">{selectedMods.length}</p>
                  </div>
                </div>

                {/* Breakdown */}
                <div className="bg-white/5 rounded-lg p-3 space-y-2">
                  <p className="text-xs font-medium">Breakdown</p>
                  {Object.entries(hpGain.breakdown).map(([name, gain]) => (
                    <div key={name} className="flex justify-between text-xs">
                      <span className="text-muted-foreground">{name}</span>
                      <span className="text-primary font-medium">+{gain} HP</span>
                    </div>
                  ))}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedMods([]);
                    setShowCalculator(false);
                  }}
                  data-testid="button-reset-calculator"
                >
                  Reset Calculator
                </Button>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Button
          variant="outline"
          onClick={() => navigate("/modifications/engine")}
          data-testid="button-view-engine-mods"
        >
          Browse Engine Mods
        </Button>
        <Button
          variant="outline"
          onClick={() => navigate("/ai-assistant?alert=What%20modifications%20would%20you%20recommend%20for%20my%20car?")}
          data-testid="button-ask-evosync-mods"
        >
          Ask EvoSync for Recommendations
        </Button>
      </div>
    </div>
  );
}
