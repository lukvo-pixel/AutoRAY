import { useQuery } from "@tanstack/react-query";
import { Brain, Gauge, TrendingUp, AlertTriangle, Zap, Shield, DollarSign, Activity, Wrench, Stethoscope } from "lucide-react";
import { generateAnalyticsDescription } from "@/lib/analytics-descriptions";
import type { Vehicle } from "@shared/schema";
import { Progress } from "@/components/ui/progress";

interface AdvancedAIInsightsProps {
  vehicle?: Vehicle | null;
  vehicleId?: string;
  predictions?: any[];
  analytics?: any;
  isMaintenanceMissingRisk?: boolean;
}

export function AdvancedAIInsights({ vehicle, vehicleId, predictions = [], analytics, isMaintenanceMissingRisk }: AdvancedAIInsightsProps) {
  const { data: smartAnalytics } = useQuery({
    queryKey: ["/api/analytics", vehicleId],
    queryFn: async () => {
      const res = await fetch(`/api/analytics/${vehicleId}`);
      return res.json();
    },
    enabled: !!vehicleId,
  });

  const { data: vehicleInsights } = useQuery({
    queryKey: ["/api/vehicles", vehicleId, "insights"],
    queryFn: async () => {
      const res = await fetch(`/api/vehicles/${vehicleId}/insights`);
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!vehicleId,
  });

  const getSummaryLabel = (riskScore: number, efficiencyScore: number): string => {
    if (riskScore >= 70) return "Needs Attention";
    if (riskScore >= 40) return "Fair";
    if (efficiencyScore >= 80) return "Excellent";
    return "Good";
  };

  const getSummaryColor = (label: string): string => {
    if (label === "Excellent") return "emerald";
    if (label === "Good") return "emerald";
    if (label === "Fair") return "amber";
    return "red";
  };

  const getEfficiencyLabel = (score: number): string => {
    if (score >= 80) return `${score}% - Excellent`;
    if (score >= 70) return `${score}% - Good`;
    return `${score}% - Declining`;
  };

  const getEfficiencyColor = (score: number): string => {
    if (score >= 80) return "emerald";
    if (score >= 70) return "amber";
    return "orange";
  };

  const riskScore = vehicleInsights?.maintenanceRiskScore ?? smartAnalytics?.riskScore ?? 20;
  const efficiencyScore = vehicleInsights?.efficiencyScore ?? 75;
  const resaleValue = vehicleInsights?.resaleValue ?? null;
  const anomalyFlag = vehicleInsights?.anomalyFlag ?? false;
  const nextMaintenanceType = vehicleInsights?.nextMaintenanceType ?? "Oil Change";
  const nextMaintenanceMiles = vehicleInsights?.nextMaintenanceMiles ?? null;
  const summaryText = vehicleInsights?.summary ?? null;
  
  const conditionIssues = vehicleInsights?.conditionIssues ?? [];
  const conditionSeverityScore = vehicleInsights?.conditionSeverityScore ?? 0;
  const conditionImpactOnRisk = vehicleInsights?.conditionImpactOnRisk ?? 0;
  const conditionImpactOnResale = vehicleInsights?.conditionImpactOnResale ?? 0;

  const summaryLabel = getSummaryLabel(riskScore, efficiencyScore);
  
  const getSeverityColor = (severity: number): string => {
    if (severity >= 70) return "bg-red-500";
    if (severity >= 50) return "bg-orange-500";
    if (severity >= 30) return "bg-amber-500";
    return "bg-yellow-500";
  };
  
  const getSeverityLabel = (severity: number): string => {
    if (severity >= 70) return "Critical";
    if (severity >= 50) return "High";
    if (severity >= 30) return "Moderate";
    return "Low";
  };

  const analyticsData = [
    { 
      title: "Summary", 
      icon: Brain, 
      value: summaryLabel,
      type: "summary",
      color: getSummaryColor(summaryLabel),
      description: summaryText || undefined,
    },
    { 
      title: "Maintenance Risk", 
      icon: Wrench, 
      value: `${riskScore}/100`,
      type: "maintenanceRisk",
      color: riskScore >= 70 ? "red" : riskScore >= 40 ? "amber" : "emerald",
    },
    { 
      title: "Efficiency Score", 
      icon: TrendingUp, 
      value: getEfficiencyLabel(efficiencyScore),
      type: "efficiencyTrends",
      color: getEfficiencyColor(efficiencyScore),
    },
    { 
      title: "Anomalies Detected", 
      icon: AlertTriangle, 
      value: anomalyFlag ? "1 detected" : "None",
      type: "anomaliesDetected",
      color: anomalyFlag ? "orange" : "emerald",
    },
    { 
      title: "Next Service", 
      icon: Zap, 
      value: nextMaintenanceMiles !== null 
        ? `${nextMaintenanceType} in ${nextMaintenanceMiles.toLocaleString()} mi`
        : nextMaintenanceType,
      type: "nextService",
      color: nextMaintenanceMiles !== null && nextMaintenanceMiles < 1000 ? "orange" : "blue",
    },
    { 
      title: "Fraud & History Integrity", 
      icon: Shield, 
      value: anomalyFlag ? "Review needed" : "Clean",
      type: "fraudStatus",
      color: anomalyFlag ? "orange" : "sky",
    },
    { 
      title: "Resale Value Forecast", 
      icon: DollarSign, 
      value: resaleValue !== null ? `$${resaleValue.toLocaleString()}` : "Estimating...",
      type: "resaleValue",
      color: "amber",
    },
    { 
      title: "Safety & Recall Alerts", 
      icon: Shield, 
      value: `${smartAnalytics?.recallsCount || 0} recalls`,
      type: "safetyRecalls",
      color: (smartAnalytics?.recallsCount || 0) === 0 ? "emerald" : "orange",
    },
    { 
      title: "Driving Risk & Insurance", 
      icon: Activity, 
      value: `${riskScore}/100`,
      type: "drivingRisk",
      color: riskScore > 70 ? "orange" : "emerald",
    },
  ];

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
          const description = (item as any).description || generateAnalyticsDescription(item.type, item.value);
          
          return (
            <div 
              key={idx}
              className="bg-gradient-to-b from-[#111827]/40 to-[#0d121c]/60 border border-white/10 rounded-2xl backdrop-blur-xl shadow-[0_0_20px_rgba(0,0,0,0.4)] hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] hover:translate-y-[-3px] hover:border-white/20 hover:bg-white/5 transition-all duration-1000 p-6"
              data-testid={`analytics-card-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <div className="flex items-center gap-4 mb-3">
                <div className={`h-12 w-12 rounded-lg bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center drop-shadow-[0_0_6px_rgba(0,0,0,0.4)]`}>
                  <ItemIcon className={`h-6 w-6 ${getIconColor(item.color)}`} />
                </div>
                <h3 className="text-[18px] font-semibold tracking-wide text-gray-200">
                  {item.title}
                </h3>
              </div>

              <div className="border-b border-white/5 my-3" />

              <p className={`text-[17px] font-semibold ${getValueColor(item.color)} mb-2`}>
                {item.value}
              </p>

              <p className="text-[14px] text-gray-400 leading-relaxed">
                {description}
              </p>
            </div>
          );
        })}
      </div>

      {conditionIssues.length > 0 && (
        <div className="mt-8" data-testid="section-condition-diagnostics">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-purple-700 to-purple-900 flex items-center justify-center">
              <Stethoscope className="h-5 w-5 text-purple-300" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-100">Condition Diagnostics</h3>
              <p className="text-sm text-gray-400">Issues detected from your vehicle condition notes</p>
            </div>
          </div>
          
          <div className="bg-gradient-to-b from-[#111827]/40 to-[#0d121c]/60 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-300">Overall Severity Score</span>
              <span className={`font-semibold ${conditionSeverityScore >= 70 ? 'text-red-400' : conditionSeverityScore >= 50 ? 'text-orange-400' : conditionSeverityScore >= 30 ? 'text-amber-400' : 'text-yellow-400'}`}>
                {conditionSeverityScore}/100
              </span>
            </div>
            <Progress value={conditionSeverityScore} className="h-2 mb-2" />
            
            <div className="flex gap-4 mt-4 mb-6 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Risk Impact:</span>
                <span className={`font-medium ${conditionImpactOnRisk > 0 ? 'text-orange-400' : 'text-gray-300'}`}>
                  +{conditionImpactOnRisk} pts
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Resale Impact:</span>
                <span className={`font-medium ${conditionImpactOnResale < 0 ? 'text-red-400' : 'text-gray-300'}`}>
                  ${conditionImpactOnResale.toLocaleString()}
                </span>
              </div>
            </div>
            
            <div className="border-t border-white/10 pt-4">
              <h4 className="text-gray-300 font-medium mb-3">Detected Issues</h4>
              <div className="space-y-3">
                {conditionIssues.map((issue: { issue: string; category: string; severity: number }, idx: number) => (
                  <div key={idx} className="flex items-center justify-between" data-testid={`condition-issue-${idx}`}>
                    <div className="flex items-center gap-3">
                      <div className={`h-2 w-2 rounded-full ${getSeverityColor(issue.severity)}`} />
                      <span className="text-gray-200">{issue.issue}</span>
                      <span className="text-xs text-gray-500 uppercase">{issue.category}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded ${getSeverityColor(issue.severity)} text-white`}>
                        {getSeverityLabel(issue.severity)}
                      </span>
                      <span className="text-gray-400 text-sm">{issue.severity}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdvancedAIInsights;
