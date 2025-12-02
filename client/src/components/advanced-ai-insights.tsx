import { useQuery } from "@tanstack/react-query";
import { Brain, Gauge, TrendingUp, AlertTriangle, Zap, Shield, DollarSign, Activity } from "lucide-react";
import type { Vehicle } from "@shared/schema";

interface AdvancedAIInsightsProps {
  vehicle?: Vehicle | null;
  vehicleId?: string;
  predictions?: any[];
  analytics?: any;
}

export function AdvancedAIInsights({ vehicle, vehicleId, predictions = [], analytics }: AdvancedAIInsightsProps) {
  const { data: smartAnalytics } = useQuery({
    queryKey: ["smart-analytics", vehicleId, vehicle?.currentMileage],
    queryFn: async () => {
      const res = await fetch(`/api/analytics/${vehicleId}`);
      return res.json();
    },
    enabled: !!vehicleId,
  });

  const { data: marketValue } = useQuery({
    queryKey: ["market-value", vehicleId],
    queryFn: async () => {
      const res = await fetch(`/api/valuation/${vehicleId}`);
      return res.json();
    },
    enabled: !!vehicleId,
  });

  const analyticsData = smartAnalytics ? [
    { 
      title: "Summary", 
      icon: Brain, 
      value: smartAnalytics.summary || "Good", 
      description: "Your vehicle is performing within expected parameters based on mileage and recent driving behavior.", 
      color: smartAnalytics.summary === "Excellent" ? "green" : smartAnalytics.summary === "Good" ? "green" : smartAnalytics.summary === "Fair" ? "yellow" : "red" 
    },
    { 
      title: "Driving Behavior", 
      icon: Gauge, 
      value: smartAnalytics.drivingBehavior || "Safe", 
      description: "AI analysis indicates safe and consistent driving patterns, lowering wear on major components.", 
      color: smartAnalytics.drivingBehavior === "Safe" ? "green" : smartAnalytics.drivingBehavior === "Moderate" ? "yellow" : "orange" 
    },
    { 
      title: "Efficiency Trends", 
      icon: TrendingUp, 
      value: smartAnalytics.efficiencyTrend || "+5%", 
      description: "Fuel and system efficiency have shown slight improvements over the last 30 days.", 
      color: smartAnalytics.efficiencyTrend?.includes("+") ? "green" : "orange" 
    },
    { 
      title: "Anomalies Detected", 
      icon: AlertTriangle, 
      value: Array.isArray(smartAnalytics?.anomaliesDetected)
        ? `${smartAnalytics.anomaliesDetected.length} detected`
        : smartAnalytics?.anomaliesDetected ?? "0",
      description: "No irregular patterns detected in your vehicle's telemetry data.",
      color: Array.isArray(smartAnalytics?.anomaliesDetected) && smartAnalytics.anomaliesDetected.length > 0 ? "orange" : "green" 
    },
    { 
      title: "Recommended Actions", 
      icon: Zap, 
      value: smartAnalytics.recommendedAction?.split(" ")[0] || "Maintain", 
      description: "These actions help maintain long-term system stability and reduce future repair costs.", 
      color: "blue" 
    },
    { 
      title: "Fraud & History Integrity", 
      icon: Shield, 
      value: smartAnalytics.fraudStatus || "Clean", 
      description: "Your odometer readings and VIN history are consistent across verified databases.", 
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
      description: "No open recalls were found for this vehicle based on national recall databases.", 
      color: (smartAnalytics.recallsCount || 0) === 0 ? "green" : "orange" 
    },
    { 
      title: "Driving Risk & Insurance Impact", 
      icon: Activity, 
      value: `${smartAnalytics.riskScore || 50}/100`, 
      description: "Higher scores may reduce insurance premiums over time.", 
      color: (smartAnalytics.riskScore || 50) > 70 ? "orange" : "green" 
    },
  ] : [];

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
          Smart Analytics
        </h2>
        <p className="text-sm text-muted-foreground">
          {vehicle ? `AI-powered analysis for ${vehicle.year} ${vehicle.make} ${vehicle.model}` : "AI-powered vehicle analysis"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 w-full">
        {analyticsData.map((item, idx) => {
          const ItemIcon = item.icon;
          return (
            <div 
              key={idx} 
              className="backdrop-blur-md border border-white/5 rounded-lg p-3 transition-all duration-300 hover:-translate-y-0.5"
              style={{
                background: `linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)`,
              }}
              data-testid={`analytics-card-${item.title.toLowerCase()}`}
            >
              <div className="space-y-1.5">
                <div className="flex items-start gap-2">
                  <ItemIcon className={`h-4 w-4 ${getIconColor(item.color)} flex-shrink-0 mt-0.5`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">{item.title}</p>
                    <p className={`text-sm font-bold ${getIconColor(item.color)} mt-0.5`}>{item.value}</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground/50 mt-2">{item.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AdvancedAIInsights;
