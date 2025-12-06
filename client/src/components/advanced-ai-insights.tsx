import { useQuery } from "@tanstack/react-query";
import { Brain, Gauge, TrendingUp, AlertTriangle, Zap, Shield, DollarSign, Activity } from "lucide-react";
import { generateAnalyticsDescription } from "@/lib/analytics-descriptions";
import type { Vehicle } from "@shared/schema";

interface AdvancedAIInsightsProps {
  vehicle?: Vehicle | null;
  vehicleId?: string;
  predictions?: any[];
  analytics?: any;
  isMaintenanceMissingRisk?: boolean;
}

export function AdvancedAIInsights({ vehicle, vehicleId, predictions = [], analytics, isMaintenanceMissingRisk }: AdvancedAIInsightsProps) {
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
      type: "summary",
      color: smartAnalytics.summary === "Excellent" ? "emerald" : smartAnalytics.summary === "Good" ? "emerald" : smartAnalytics.summary === "Fair" ? "amber" : "red" 
    },
    { 
      title: "Driving Behavior", 
      icon: Gauge, 
      value: smartAnalytics.drivingBehavior || "Safe",
      type: "drivingBehavior",
      color: smartAnalytics.drivingBehavior === "Safe" ? "emerald" : smartAnalytics.drivingBehavior === "Moderate" ? "amber" : "orange" 
    },
    { 
      title: "Efficiency Trends", 
      icon: TrendingUp, 
      value: smartAnalytics.efficiencyTrend || "+5%",
      type: "efficiencyTrends",
      color: smartAnalytics.efficiencyTrend?.includes("+") ? "emerald" : "orange" 
    },
    { 
      title: "Anomalies Detected", 
      icon: AlertTriangle, 
      value: Array.isArray(smartAnalytics?.anomaliesDetected)
        ? `${smartAnalytics.anomaliesDetected.length} detected`
        : smartAnalytics?.anomaliesDetected ?? "0 detected",
      type: "anomaliesDetected",
      color: Array.isArray(smartAnalytics?.anomaliesDetected) && smartAnalytics.anomaliesDetected.length > 0 ? "orange" : "emerald" 
    },
    { 
      title: "Recommended Actions", 
      icon: Zap, 
      value: smartAnalytics.recommendedAction?.split(" ")[0] || "Maintain",
      type: "recommendedActions",
      color: "blue" 
    },
    { 
      title: "Fraud & History Integrity", 
      icon: Shield, 
      value: smartAnalytics.fraudStatus || "Clean",
      type: "fraudStatus",
      color: smartAnalytics.fraudStatus === "Clean" ? "sky" : "orange" 
    },
    { 
      title: "Resale Value Forecast", 
      icon: DollarSign, 
      value: marketValue ? `$${Math.round(marketValue).toLocaleString()}` : "Estimating...",
      type: "resaleValue",
      color: "amber" 
    },
    { 
      title: "Safety & Recall Alerts", 
      icon: Shield, 
      value: `${smartAnalytics.recallsCount || 0} recalls`,
      type: "safetyRecalls",
      color: (smartAnalytics.recallsCount || 0) === 0 ? "emerald" : "orange" 
    },
    { 
      title: "Driving Risk & Insurance", 
      icon: Activity, 
      value: `${smartAnalytics.riskScore || 50}/100`,
      type: "drivingRisk",
      color: (smartAnalytics.riskScore || 50) > 70 ? "orange" : "emerald" 
    },
  ] : [];

  const getValueColor = (color: string) => {
    switch (color) {
      case "emerald": return "text-emerald-300";
      case "amber": return "text-amber-300";
      case "orange": return "text-orange-300";
      case "red": return "text-red-300";
      case "blue": return "text-blue-300";
      case "sky": return "text-sky-300";
      default: return "text-cyan-300";
    }
  };

  const getIconColor = (color: string) => {
    switch (color) {
      case "emerald": return "text-emerald-400";
      case "amber": return "text-amber-400";
      case "orange": return "text-orange-400";
      case "red": return "text-red-400";
      case "blue": return "text-blue-400";
      case "sky": return "text-sky-400";
      default: return "text-cyan-400";
    }
  };

  return (
    <div data-testid="section-ai-insights" className="space-y-6">
      {isMaintenanceMissingRisk && (
        <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30" data-testid="alert-maintenance-missing-ai">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-red-400" />
            <div>
              <p className="text-red-300 font-medium">Insufficient Data for AI Analysis</p>
              <p className="text-red-400/70 text-sm">Add maintenance records to enable accurate predictions and insights.</p>
            </div>
          </div>
        </div>
      )}
      <div>
        <h2 className="text-2xl font-bold text-gray-100 mb-2">
          Smart Analytics
        </h2>
        <p className="text-sm text-gray-400">
          {vehicle ? `AI-powered analysis for ${vehicle.year} ${vehicle.make} ${vehicle.model}` : "AI-powered vehicle analysis"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6 w-full">
        {analyticsData.map((item, idx) => {
          const ItemIcon = item.icon;
          const description = generateAnalyticsDescription(item.type, item.value);
          
          return (
            <div 
              key={idx}
              className="bg-gradient-to-b from-[#111827]/40 to-[#0d121c]/60 border border-white/10 rounded-2xl backdrop-blur-xl shadow-[0_0_20px_rgba(0,0,0,0.4)] hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] hover:translate-y-[-3px] hover:border-white/20 hover:bg-white/5 transition-all duration-1000 p-6"
              data-testid={`analytics-card-${item.title.toLowerCase()}`}
            >
              {/* Icon and Title Row */}
              <div className="flex items-center gap-4 mb-3">
                <div className={`h-12 w-12 rounded-lg bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center drop-shadow-[0_0_6px_rgba(0,0,0,0.4)]`}>
                  <ItemIcon className={`h-6 w-6 ${getIconColor(item.color)}`} />
                </div>
                <h3 className="text-[18px] font-semibold tracking-wide text-gray-200">
                  {item.title}
                </h3>
              </div>

              {/* Divider */}
              <div className="border-b border-white/5 my-3" />

              {/* Status Value */}
              <p className={`text-[17px] font-semibold ${getValueColor(item.color)} mb-2`}>
                {item.value}
              </p>

              {/* Dynamic AI Description */}
              <p className="text-[14px] text-gray-400 leading-relaxed">
                {description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AdvancedAIInsights;
