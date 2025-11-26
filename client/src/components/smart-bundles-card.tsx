import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, TrendingDown, Zap, DollarSign } from "lucide-react";

interface OptimizationSuggestion {
  bundleId: string;
  services: string[];
  recommendedWhen: string;
  optimalShopType: "local" | "dealer";
  separateCostLocal: number;
  bundledCostLocal: number;
  savingsLocal: number;
  savingsLocalPercent: number;
  separateCostDealer: number;
  bundledCostDealer: number;
  savingsDealer: number;
  savingsDealerPercent: number;
  priority: "high" | "medium" | "low";
}

interface SmartBundlesCardProps {
  suggestions?: OptimizationSuggestion[];
  isLoading?: boolean;
}

export function SmartBundlesCard({ suggestions = [], isLoading }: SmartBundlesCardProps) {
  if (!suggestions || suggestions.length === 0) return null;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "border-red-500/30 bg-red-500/5";
      case "medium":
        return "border-yellow-500/30 bg-yellow-500/5";
      default:
        return "border-blue-500/30 bg-blue-500/5";
    }
  };

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive";
      case "medium":
        return "default";
      default:
        return "secondary";
    }
  };

  const topSuggestion = suggestions[0];

  return (
    <Card className={`border-l-4 hover-elevate relative overflow-hidden transition-all ${getPriorityColor(topSuggestion.priority)}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent -z-10" />

      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <TrendingDown className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Smart Service Bundles</CardTitle>
              <CardDescription className="text-xs mt-1">
                Level 7: Optimization Intelligence
              </CardDescription>
            </div>
          </div>
          <Badge variant={getPriorityBadgeVariant(topSuggestion.priority)}>
            {topSuggestion.priority === "high"
              ? "High Priority"
              : topSuggestion.priority === "medium"
              ? "Plan Soon"
              : "Monitor"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {suggestions.map((suggestion, idx) => {
          const isLocal = suggestion.optimalShopType === "local";
          const savings = isLocal ? suggestion.savingsLocal : suggestion.savingsDealer;
          const savingsPercent = isLocal ? suggestion.savingsLocalPercent : suggestion.savingsDealerPercent;
          const bundledCost = isLocal ? suggestion.bundledCostLocal : suggestion.bundledCostDealer;
          const separateCost = isLocal ? suggestion.separateCostLocal : suggestion.separateCostDealer;

          return (
            <div
              key={suggestion.bundleId}
              className="p-3 rounded-lg border border-primary/20 bg-black/30 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="font-semibold text-sm flex items-center gap-2">
                    <span>Bundle: {suggestion.services.join(" + ")}</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {suggestion.recommendedWhen}
                  </p>
                </div>
                <Badge variant="outline" className="ml-auto flex-shrink-0">
                  {suggestion.optimalShopType === "local" ? "Local" : "Dealer"}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs pt-2 border-t border-primary/10">
                <div>
                  <p className="text-muted-foreground">Individual Cost</p>
                  <p className="font-semibold text-primary">${separateCost}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Bundled Cost</p>
                  <p className="font-semibold text-green-500">${bundledCost}</p>
                </div>
                <div className="text-right">
                  <p className="text-muted-foreground">You Save</p>
                  <p className="font-bold text-green-400 flex items-center justify-end gap-1">
                    <DollarSign className="h-3 w-3" />
                    {savings} ({savingsPercent}%)
                  </p>
                </div>
              </div>

              {idx === 0 && (
                <Button
                  size="sm"
                  className="w-full mt-2 bg-gradient-to-r from-primary to-purple-500 hover-elevate"
                  data-testid="button-create-bundle-reminder"
                >
                  <Zap className="h-3 w-3 mr-1" />
                  Create Bundled Reminder
                </Button>
              )}
            </div>
          );
        })}

        <div className="flex items-start gap-2 p-2 rounded-lg bg-primary/5 border border-primary/10">
          <AlertCircle className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            Bundling services together saves money on labor and gives mechanics time for comprehensive checks.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
