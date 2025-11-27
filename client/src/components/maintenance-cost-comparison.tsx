import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Clock, Wrench, Home, TrendingDown, Shield, AlertCircle } from "lucide-react";
import type { Vehicle } from "@shared/schema";

interface CostComparisonProps {
  serviceType: string;
  vehicle: Vehicle;
  mileage: number;
  priority?: "routine" | "due_soon" | "critical";
}

interface CostOption {
  name: string;
  laborMin: number;
  laborMax: number;
  partsMin: number;
  partsMax: number;
  turnaround: string;
  warranty: string;
  icon: any;
}

export default function MaintenanceCostComparison({ serviceType, vehicle, mileage, priority = "routine" }: CostComparisonProps) {
  // Generate realistic cost data based on service type
  const getCostData = (): CostOption[] => {
    const costMaps: Record<string, CostOption[]> = {
      "Oil Change": [
        {
          name: "Local Mechanic",
          laborMin: 25,
          laborMax: 45,
          partsMin: 30,
          partsMax: 60,
          turnaround: "30 min",
          warranty: "3 months",
          icon: Wrench,
        },
        {
          name: "Dealership",
          laborMin: 50,
          laborMax: 75,
          partsMin: 50,
          partsMax: 90,
          turnaround: "1-2 hours",
          warranty: "12 months",
          icon: Wrench,
        },
        {
          name: "DIY",
          laborMin: 0,
          laborMax: 0,
          partsMin: 25,
          partsMax: 50,
          turnaround: "1-2 hours",
          warranty: "None",
          icon: Home,
        },
      ],
      "Tire Rotation": [
        {
          name: "Local Mechanic",
          laborMin: 30,
          laborMax: 50,
          partsMin: 0,
          partsMax: 0,
          turnaround: "20 min",
          warranty: "3 months",
          icon: Wrench,
        },
        {
          name: "Dealership",
          laborMin: 60,
          laborMax: 100,
          partsMin: 0,
          partsMax: 0,
          turnaround: "1-2 hours",
          warranty: "12 months",
          icon: Wrench,
        },
        {
          name: "DIY",
          laborMin: 0,
          laborMax: 0,
          partsMin: 0,
          partsMax: 0,
          turnaround: "1-3 hours",
          warranty: "None",
          icon: Home,
        },
      ],
      "Brake Pads Replacement": [
        {
          name: "Local Mechanic",
          laborMin: 100,
          laborMax: 180,
          partsMin: 80,
          partsMax: 150,
          turnaround: "1-2 hours",
          warranty: "6 months",
          icon: Wrench,
        },
        {
          name: "Dealership",
          laborMin: 200,
          laborMax: 350,
          partsMin: 150,
          partsMax: 300,
          turnaround: "2-4 hours",
          warranty: "24 months",
          icon: Wrench,
        },
        {
          name: "DIY",
          laborMin: 0,
          laborMax: 0,
          partsMin: 60,
          partsMax: 120,
          turnaround: "2-4 hours",
          warranty: "None",
          icon: Home,
        },
      ],
      "Battery Replacement": [
        {
          name: "Local Mechanic",
          laborMin: 50,
          laborMax: 100,
          partsMin: 80,
          partsMax: 150,
          turnaround: "30 min",
          warranty: "12 months",
          icon: Wrench,
        },
        {
          name: "Dealership",
          laborMin: 100,
          laborMax: 150,
          partsMin: 150,
          partsMax: 250,
          turnaround: "1-2 hours",
          warranty: "36 months",
          icon: Wrench,
        },
        {
          name: "DIY",
          laborMin: 0,
          laborMax: 0,
          partsMin: 80,
          partsMax: 140,
          turnaround: "30 min",
          warranty: "None",
          icon: Home,
        },
      ],
    };

    return costMaps[serviceType] || costMaps["Oil Change"];
  };

  const riskLevelIfDelayed = () => {
    const riskMap: Record<string, { level: string; color: string; description: string }> = {
      "Oil Change": { level: "Medium", color: "text-yellow-400", description: "Engine damage possible after 2,000 miles" },
      "Tire Rotation": { level: "Low", color: "text-green-400", description: "Uneven wear reduces tire lifespan" },
      "Brake Pads Replacement": { level: "Critical", color: "text-red-400", description: "Braking failure risk - dangerous!" },
      "Battery Replacement": { level: "High", color: "text-orange-400", description: "Vehicle won't start, stranding possible" },
    };
    return riskMap[serviceType] || { level: "Medium", color: "text-yellow-400", description: "May affect vehicle performance" };
  };

  const costOptions = getCostData();
  const risk = riskLevelIfDelayed();

  // Calculate costs and find cheapest/most expensive
  const costRanges = costOptions.map((option) => ({
    ...option,
    minTotal: option.laborMin + option.partsMin,
    maxTotal: option.laborMax + option.partsMax,
  }));

  const allCosts = costRanges.flatMap((c) => [c.minTotal, c.maxTotal]).filter((c) => c > 0);
  const minCost = Math.min(...allCosts);
  const maxCost = Math.max(...allCosts);

  // EvoSync recommendation logic
  const getEvosyncRecommendation = () => {
    if (serviceType.includes("Brake") || serviceType.includes("battery") || serviceType.toLowerCase() === "battery replacement") {
      return {
        option: "Dealership",
        reason: "Critical safety component - dealership warranty & expertise essential",
        savings: Math.round((costRanges[1].maxTotal * 0.1)),
      };
    }

    // For routine maintenance, recommend local if cost conscious
    if (mileage > 100000) {
      return {
        option: "Local Mechanic",
        reason: "Experienced with high-mileage vehicles. Certified local mechanics offer 70% cost savings vs dealership",
        savings: Math.round(costRanges[1].maxTotal - costRanges[0].maxTotal),
      };
    }

    return {
      option: "Local Mechanic",
      reason: "Balanced quality and cost. Certified local shops provide reliable service at competitive prices",
      savings: Math.round(costRanges[1].maxTotal - costRanges[0].maxTotal),
    };
  };

  const recommendation = getEvosyncRecommendation();
  const getPriorityColors = () => {
    switch (priority) {
      case "critical":
        return {
          border: "border-red-500/50",
          bg: "bg-red-500/10",
          text: "text-red-400",
          badge: "bg-red-500/20 border-red-500/50 text-red-300",
        };
      case "due_soon":
        return {
          border: "border-yellow-500/50",
          bg: "bg-yellow-500/10",
          text: "text-yellow-400",
          badge: "bg-yellow-500/20 border-yellow-500/50 text-yellow-300",
        };
      default:
        return {
          border: "border-primary/50",
          bg: "bg-primary/10",
          text: "text-primary",
          badge: "bg-primary/20 border-primary/50 text-primary",
        };
    }
  };

  const colors = getPriorityColors();

  const getCostColor = (total: number) => {
    if (total === 0) return "text-muted-foreground";
    if (total <= minCost + (maxCost - minCost) * 0.33) return colors.text;
    if (total <= minCost + (maxCost - minCost) * 0.66) return "text-muted-foreground";
    return "text-muted-foreground";
  };

  return (
    <div className="space-y-6">
      {/* Cost Comparison Grid - Responsive layout */}
      <div>
        <h4 className="text-sm font-semibold mb-4 text-foreground">Service Options</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {costRanges.map((option, idx) => {
          const minTotal = option.minTotal;
          const maxTotal = option.maxTotal;
          const Icon = option.icon;
          const isCheapest = minTotal > 0 && minTotal === minCost;

          return (
            <div
              key={idx}
              className={`relative rounded-lg border p-5 transition-all hover-elevate ${colors.bg} ${colors.border} shadow-sm`}
              data-testid={`cost-option-${idx}`}
            >
              {/* Best Value badge */}
              {isCheapest && minTotal > 0 && (
                <div className="absolute top-2 right-2 z-10">
                  <Badge className={`${colors.badge} text-xs`}>
                    Best Value
                  </Badge>
                </div>
              )}

              <div className="flex items-center gap-2 mb-3">
                <Icon className={`h-4 w-4 ${colors.text}`} />
                <h4 className="font-semibold text-sm">{option.name}</h4>
              </div>

              {/* Cost breakdown */}
              <div className="space-y-2">
                {option.laborMax > 0 && (
                  <div className="text-xs">
                    <p className="text-muted-foreground/60 text-[12px] font-medium">Labor</p>
                    <p className="font-semibold text-sm">${option.laborMin} - ${option.laborMax}</p>
                  </div>
                )}
                {option.partsMax > 0 && (
                  <div className="text-xs">
                    <p className="text-muted-foreground/60 text-[12px] font-medium">Parts</p>
                    <p className="font-semibold text-sm">${option.partsMin} - ${option.partsMax}</p>
                  </div>
                )}

                {/* Total */}
                {maxTotal > 0 && (
                  <div className="pt-3 border-t border-muted/20 mt-3">
                    <p className="text-[12px] text-muted-foreground/60 font-medium mb-1">Total Cost</p>
                    <p className={`font-bold text-lg ${getCostColor(maxTotal)}`}>
                      ${minTotal} - ${maxTotal}
                    </p>
                  </div>
                )}
                {maxTotal === 0 && (
                  <div className="pt-3 border-t border-muted/20 mt-3">
                    <p className="text-[12px] text-muted-foreground/60 font-medium">Parts Only</p>
                  </div>
                )}
              </div>

              {/* Turnaround & Warranty */}
              <div className="space-y-2 pt-3 border-t border-muted/20 mt-3 text-[12px]">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground/50" />
                  <span className="text-muted-foreground/70">{option.turnaround}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-muted-foreground/50" />
                  <span className="text-muted-foreground/70">{option.warranty}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      </div>

      {/* Risk Level */}
      <div className={`rounded-lg border p-4 flex items-start gap-3 ${colors.bg} ${colors.border} shadow-sm`}>
        <AlertCircle className={`h-4 w-4 ${colors.text} flex-shrink-0 mt-0.5`} style={{ opacity: 0.7 }} />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-muted-foreground/70">Risk if Delayed:</span>
            <span className={`text-xs font-bold ${colors.text}`}>{risk.level}</span>
          </div>
          <p className="text-xs text-muted-foreground/70">{risk.description}</p>
        </div>
      </div>

      {/* Cost Recommendation */}
      <div className={`rounded-lg border p-4 ${colors.bg} ${colors.border} shadow-sm`}>
        <div className="flex items-start gap-3 mb-2">
          <div className={`p-2 rounded-lg border`} style={{ backgroundColor: `${priority === 'critical' ? 'rgba(239,68,68,0.2)' : priority === 'due_soon' ? 'rgba(234,179,8,0.2)' : 'rgba(0,212,255,0.2)'}`, borderColor: `${priority === 'critical' ? 'rgba(239,68,68,0.5)' : priority === 'due_soon' ? 'rgba(234,179,8,0.5)' : 'rgba(0,212,255,0.5)'}` }}>
            <TrendingDown className={`h-4 w-4 ${colors.text}`} />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-sm mb-1">EvoSync Recommendation</h4>
            <p className="text-xs text-muted-foreground/70 leading-relaxed mb-2">
              {recommendation.reason}
            </p>
            <div className="flex items-center justify-between">
              <Badge className={`${colors.badge} text-xs`}>
                {recommendation.option}
              </Badge>
              <span className={`text-xs font-semibold ${colors.text}`}>
                Save ~${recommendation.savings}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
