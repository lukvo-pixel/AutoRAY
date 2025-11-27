import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Clock, Wrench, Home, TrendingDown, Shield, AlertCircle } from "lucide-react";
import type { Vehicle } from "@shared/schema";

interface CostComparisonProps {
  serviceType: string;
  vehicle: Vehicle;
  mileage: number;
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
  colorBg: string;
  colorBorder: string;
  colorText: string;
}

export default function MaintenanceCostComparison({ serviceType, vehicle, mileage }: CostComparisonProps) {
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
          colorBg: "bg-green-500/10",
          colorBorder: "border-green-500/30",
          colorText: "text-green-400",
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
          colorBg: "bg-orange-500/10",
          colorBorder: "border-orange-500/30",
          colorText: "text-orange-400",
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
          colorBg: "bg-blue-500/10",
          colorBorder: "border-blue-500/30",
          colorText: "text-blue-400",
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
          colorBg: "bg-green-500/10",
          colorBorder: "border-green-500/30",
          colorText: "text-green-400",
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
          colorBg: "bg-orange-500/10",
          colorBorder: "border-orange-500/30",
          colorText: "text-orange-400",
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
          colorBg: "bg-blue-500/10",
          colorBorder: "border-blue-500/30",
          colorText: "text-blue-400",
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
          colorBg: "bg-green-500/10",
          colorBorder: "border-green-500/30",
          colorText: "text-green-400",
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
          colorBg: "bg-orange-500/10",
          colorBorder: "border-orange-500/30",
          colorText: "text-orange-400",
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
          colorBg: "bg-blue-500/10",
          colorBorder: "border-blue-500/30",
          colorText: "text-blue-400",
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
          colorBg: "bg-green-500/10",
          colorBorder: "border-green-500/30",
          colorText: "text-green-400",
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
          colorBg: "bg-orange-500/10",
          colorBorder: "border-orange-500/30",
          colorText: "text-orange-400",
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
          colorBg: "bg-blue-500/10",
          colorBorder: "border-blue-500/30",
          colorText: "text-blue-400",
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
  const getCostColor = (total: number) => {
    if (total === 0) return "text-blue-400";
    if (total <= minCost + (maxCost - minCost) * 0.33) return "text-green-400";
    if (total <= minCost + (maxCost - minCost) * 0.66) return "text-orange-400";
    return "text-red-400";
  };

  return (
    <div className="space-y-4 mt-4 ml-8">
      {/* Cost Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {costRanges.map((option, idx) => {
          const minTotal = option.minTotal;
          const maxTotal = option.maxTotal;
          const Icon = option.icon;
          const isCheapest = minTotal > 0 && minTotal === minCost;

          return (
            <div
              key={idx}
              className={`relative rounded-lg border p-4 backdrop-blur-sm transition-all hover-elevate ${option.colorBg} ${option.colorBorder}`}
              data-testid={`cost-option-${idx}`}
            >
              {/* Cheapest badge */}
              {isCheapest && minTotal > 0 && (
                <div className="absolute top-2 right-2 z-10">
                  <Badge className="bg-green-500/30 text-green-300 border-green-500/50 text-xs">
                    Cheapest
                  </Badge>
                </div>
              )}

              <div className="flex items-center gap-2 mb-3">
                <Icon className={`h-4 w-4 ${option.colorText}`} />
                <h4 className="font-semibold text-sm">{option.name}</h4>
              </div>

              {/* Cost breakdown */}
              <div className="space-y-2">
                {option.laborMax > 0 && (
                  <div className="text-xs">
                    <p className="text-muted-foreground">Labor:</p>
                    <p className="font-semibold">${option.laborMin} - ${option.laborMax}</p>
                  </div>
                )}
                {option.partsMax > 0 && (
                  <div className="text-xs">
                    <p className="text-muted-foreground">Parts:</p>
                    <p className="font-semibold">${option.partsMin} - ${option.partsMax}</p>
                  </div>
                )}

                {/* Total */}
                {maxTotal > 0 && (
                  <div className="pt-2 border-t border-white/10">
                    <p className="text-xs text-muted-foreground mb-1">Total:</p>
                    <p className={`font-bold text-lg ${getCostColor(maxTotal)}`}>
                      ${minTotal} - ${maxTotal}
                    </p>
                  </div>
                )}
                {maxTotal === 0 && (
                  <div className="pt-2 border-t border-white/10">
                    <p className={`font-bold text-lg ${getCostColor(0)}`}>Parts Only</p>
                  </div>
                )}
              </div>

              {/* Turnaround & Warranty */}
              <div className="space-y-2 pt-3 border-t border-white/10 mt-3 text-xs">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-muted-foreground">{option.turnaround}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-muted-foreground">Warranty: {option.warranty}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Risk Level */}
      <div className={`rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 flex items-start gap-3`}>
        <AlertCircle className={`h-4 w-4 ${risk.color} flex-shrink-0 mt-0.5`} />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-muted-foreground">Risk if Delayed:</span>
            <span className={`text-xs font-bold ${risk.color}`}>{risk.level}</span>
          </div>
          <p className="text-xs text-muted-foreground">{risk.description}</p>
        </div>
      </div>

      {/* EvoSync Recommendation Box */}
      <div className="rounded-lg border border-accent/40 bg-gradient-to-br from-accent/20 via-accent/10 to-background/80 p-4 backdrop-blur-sm">
        <div className="flex items-start gap-3 mb-2">
          <div className="p-2 rounded-lg bg-accent/20 border border-accent/30">
            <TrendingDown className="h-4 w-4 text-accent" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-sm text-accent mb-1">EvoSync Recommendation</h4>
            <p className="text-xs text-muted-foreground leading-relaxed mb-2">
              {recommendation.reason}
            </p>
            <div className="flex items-center justify-between">
              <Badge className="bg-green-500/30 text-green-300 border-green-500/50 text-xs">
                {recommendation.option}
              </Badge>
              <span className="text-xs font-semibold text-green-400">
                Save ~${recommendation.savings}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
