import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, TrendingUp, CheckCircle2, Activity, Zap, Shield, DollarSign, Brain, Gauge } from "lucide-react";
import type { Vehicle } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface AdvancedAIInsightsProps {
  vehicle?: Vehicle;
  vehicleId?: string;
  predictions?: any[];
  analytics?: any;
}

export function AdvancedAIInsights({ vehicle, vehicleId, predictions = [], analytics }: AdvancedAIInsightsProps) {
  // Fetch real market value for vehicle
  const { data: marketValue } = useQuery({
    queryKey: ["market-value", vehicleId, vehicle?.currentMileage],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/valuation/${vehicleId}`);
      return res.json();
    },
    enabled: !!vehicleId,
  });

  // Fetch smart analytics for current vehicle
  const { data: smartAnalytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["smart-analytics", vehicleId, vehicle?.currentMileage],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/analytics/${vehicleId}`);
      return res.json();
    },
    enabled: !!vehicleId,
  });
  const formatCostRange = (item: any) => {
    if (item.userCostRange) {
      return `$${item.userCostRange[0]}${item.userCostRange[1] !== item.userCostRange[0] ? `-$${item.userCostRange[1]}` : ''}`;
    }
    if (item.localCostRange) {
      return `$${item.localCostRange[0]}-$${item.localCostRange[1]}`;
    }
    if (item.nationalAverage) {
      return `$${item.nationalAverage[0]}-$${item.nationalAverage[1]}`;
    }
    return '';
  };

  const formatSavings = (item: any) => {
    if (item.estimatedSavings && item.estimatedSavings > 0) {
      return `Save $${item.estimatedSavings}`;
    }
    return '';
  };

  const getIconForComponent = (component: string) => {
    const lower = component.toLowerCase();
    if (lower.includes('tire')) return AlertTriangle;
    if (lower.includes('filter')) return Activity;
    if (lower.includes('oil')) return Zap;
    if (lower.includes('brake')) return Shield;
    return Activity;
  };

  const riskCategories = predictions && predictions.length > 0 
    ? predictions.slice(0, 3).map((p: any) => ({
        icon: getIconForComponent(p.component || p.componentName || ''),
        title: p.component || p.componentName || 'Maintenance',
        risk: p.failureRisk || `${p.failureRiskPercent || 0}%`,
        urgency: p.urgency || p.severity || 'Medium',
        timeframe: p.timeframeMonths ? `${p.timeframeMonths} months` : p.timeframeMiles ? `${Math.round(p.timeframeMiles / 1000)}k miles` : '',
        cost: formatCostRange(p),
        dealershipCost: p.dealershipCostRange ? `$${p.dealershipCostRange[0]}-$${p.dealershipCostRange[1]}` : null,
        localCost: p.localMechanicCostRange ? `$${p.localMechanicCostRange[0]}-$${p.localMechanicCostRange[1]}` : p.localCostRange ? `$${p.localCostRange[0]}-$${p.localCostRange[1]}` : null,
        nationalAvg: p.nationalAverageCostRange ? `$${p.nationalAverageCostRange[0]}-$${p.nationalAverageCostRange[1]}` : p.nationalAverage ? `$${p.nationalAverage[0]}-$${p.nationalAverage[1]}` : null,
        userCost: p.userTypicalCost ? `$${p.userTypicalCost}` : p.userCostRange ? `$${p.userCostRange[0]}` : null,
        savings: p.estimatedSavings ? `Save $${p.estimatedSavings}` : formatSavings(p),
        color: p.riskLevel === 'critical' ? 'red' : p.riskLevel === 'high' ? 'orange' : p.riskLevel === 'medium' ? 'yellow' : 'green',
      }))
    : [];

  const analyticsData = smartAnalytics ? [
    { 
      title: "Summary", 
      icon: Brain, 
      value: smartAnalytics.summary || "Good", 
      description: "Vehicle operating condition overview", 
      color: smartAnalytics.summary === "Excellent" ? "green" : smartAnalytics.summary === "Good" ? "green" : smartAnalytics.summary === "Fair" ? "yellow" : "red" 
    },
    { 
      title: "Driving Behavior", 
      icon: Gauge, 
      value: smartAnalytics.drivingBehavior || "Safe", 
      description: "Estimated driving style based on age & mileage", 
      color: smartAnalytics.drivingBehavior === "Safe" ? "green" : smartAnalytics.drivingBehavior === "Moderate" ? "yellow" : "orange" 
    },
    { 
      title: "Efficiency Trends", 
      icon: TrendingUp, 
      value: smartAnalytics.efficiencyTrend || "+5%", 
      description: "Change over the last 30 days (simulated)", 
      color: smartAnalytics.efficiencyTrend?.includes("+") ? "green" : "orange" 
    },
    { 
      title: "Anomalies Detected", 
      icon: AlertTriangle, 
      value: Array.isArray(smartAnalytics?.anomaliesDetected)
        ? `${smartAnalytics.anomaliesDetected.length} detected`
        : smartAnalytics?.anomaliesDetected ?? "0",
      description: Array.isArray(smartAnalytics?.anomaliesDetected)
        ? smartAnalytics.anomaliesDetected
            .map((a: any) =>
              typeof a === "string"
                ? a
                : a.description || a.type || a.code || "Unknown anomaly"
            )
            .join(", ")
        : "No anomalies detected",
      color: Array.isArray(smartAnalytics?.anomaliesDetected) && smartAnalytics.anomaliesDetected.length > 0 ? "orange" : "green" 
    },
    { 
      title: "Recommended Actions", 
      icon: Zap, 
      value: smartAnalytics.recommendedAction?.split(" ")[0] || "Maintain", 
      description: smartAnalytics.recommendedAction || "Maintain regular service intervals", 
      color: "blue" 
    },
    { 
      title: "Fraud & History Integrity", 
      icon: Shield, 
      value: smartAnalytics.fraudStatus || "Clean", 
      description: "Odometer & history check", 
      color: smartAnalytics.fraudStatus === "Clean" ? "green" : "orange" 
    },
    { 
      title: "Resale Value Forecast", 
      icon: DollarSign, 
      value: marketValue ? `$${Math.round(marketValue).toLocaleString()}` : "Estimating...", 
      description: marketValue 
        ? `Estimated value based on ${vehicle?.year} ${vehicle?.make} ${vehicle?.model} with ${vehicle?.currentMileage?.toLocaleString() || 0} miles`
        : "Loading market value...", 
      color: "orange" 
    },
    { 
      title: "Safety & Recall Alerts", 
      icon: Shield, 
      value: `${smartAnalytics.recallsCount || 0} recalls`, 
      description: "Open recalls found for this vehicle", 
      color: (smartAnalytics.recallsCount || 0) === 0 ? "green" : "orange" 
    },
    { 
      title: "Driving Risk & Insurance Impact", 
      icon: Activity, 
      value: `${smartAnalytics.riskScore || 50}/100`, 
      description: "Higher score = higher risk / premium", 
      color: (smartAnalytics.riskScore || 50) > 70 ? "orange" : "green" 
    },
  ] : [];

  const getRiskColor = (urgency: string) => {
    switch (urgency) {
      case "Critical": return "border-red-500/30 bg-red-500/5";
      case "Medium": return "border-yellow-500/30 bg-yellow-500/5";
      default: return "border-green-500/30 bg-green-500/5";
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "Critical": return "text-red-400";
      case "Medium": return "text-yellow-400";
      default: return "text-green-400";
    }
  };

  const getCardColor = (color: string) => {
    switch (color) {
      case "red": return "border-red-500/20 bg-red-500/5";
      case "yellow": return "border-yellow-500/20 bg-yellow-500/5";
      case "green": return "border-green-500/20 bg-green-500/5";
      case "orange": return "border-orange-500/20 bg-orange-500/5";
      case "blue": return "border-blue-500/20 bg-blue-500/5";
      default: return "border-primary/20 bg-primary/5";
    }
  };

  const getIconColor = (color: string) => {
    switch (color) {
      case "red": return "text-red-400";
      case "yellow": return "text-yellow-400";
      case "green": return "text-green-400";
      case "orange": return "text-orange-400";
      case "blue": return "text-blue-400";
      default: return "text-primary";
    }
  };

  return (
    <div data-testid="section-ai-insights" className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent mb-2">
          Advanced AI Insights
        </h2>
        <p className="text-sm text-muted-foreground">
          {vehicle ? `AI-powered analysis for ${vehicle.year} ${vehicle.make} ${vehicle.model}` : "AI-powered vehicle analysis"}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column - Predictive Maintenance */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Predictive Maintenance</h3>
            <Badge variant="outline" className="ml-auto text-xs border-primary/30 text-primary">
              {predictions.length || "3"} Risks
            </Badge>
          </div>
          {riskCategories.length > 0 ? (
            riskCategories.map((risk, idx) => {
              const RiskIcon = risk.icon;
              return (
                <Card key={idx} className={`border hover-elevate transition-all ${getRiskColor(risk.urgency)}`}>
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <RiskIcon className={`h-5 w-5 ${getIconColor(risk.color)} flex-shrink-0 mt-0.5`} />
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{risk.title}</p>
                          <Badge className={`mt-1 text-xs font-semibold ${getUrgencyColor(risk.urgency)}`} variant="outline">
                            {risk.risk}
                          </Badge>
                        </div>
                      </div>
                      <div className="bg-background/50 rounded p-3 text-xs space-y-1">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Urgency:</span>
                          <span className={`font-semibold ${getUrgencyColor(risk.urgency)}`}>{risk.urgency}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Timeframe:</span>
                          <span className="font-semibold">{risk.timeframe}</span>
                        </div>
                        {risk.localCost && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Local Mechanic:</span>
                            <span className="font-semibold text-green-400">{risk.localCost}</span>
                          </div>
                        )}
                        {risk.dealershipCost && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Dealership:</span>
                            <span className="font-semibold text-yellow-400">{risk.dealershipCost}</span>
                          </div>
                        )}
                        {risk.nationalAvg && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">National Avg:</span>
                            <span className="font-semibold text-blue-400">{risk.nationalAvg}</span>
                          </div>
                        )}
                        {risk.userCost && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">You Typically Pay:</span>
                            <span className="font-semibold text-cyan-400">{risk.userCost}</span>
                          </div>
                        )}
                        {risk.savings && (
                          <div className="flex justify-between text-green-400">
                            <span className="text-muted-foreground text-green-400/70">{risk.savings}</span>
                            <span className="font-semibold">Potential Savings</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-6 text-center space-y-2">
              <Activity className="h-8 w-8 text-primary/60 mx-auto" />
              <p className="text-sm font-medium text-primary/80">No Critical Issues</p>
              <p className="text-xs text-muted-foreground">Your vehicle is operating normally with no urgent maintenance predicted</p>
            </div>
          )}
        </div>

        {/* Right Column - Smart Analytics */}
        <div className="flex flex-col w-full">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="h-5 w-5 text-purple-400" />
            <h3 className="text-lg font-semibold">Smart Analytics</h3>
            <Badge variant="outline" className="ml-auto text-xs border-purple-500/30 text-purple-500">
              AI Insights
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full">
            {analyticsData.map((item, idx) => {
              const ItemIcon = item.icon;
              return (
                <div key={idx} className="rounded-xl bg-[#0f1624]/60 border border-white/5 p-4 shadow-sm min-h-[120px] flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <ItemIcon className={`h-4 w-4 ${getIconColor(item.color)} flex-shrink-0 mt-0.5`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{item.title}</p>
                        <p className={`text-sm font-bold ${getIconColor(item.color)} mt-0.5`}>{item.value}</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground/70 mt-1">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
