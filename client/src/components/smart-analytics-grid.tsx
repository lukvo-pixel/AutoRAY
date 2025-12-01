import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  AlertTriangle,
  Zap,
  Shield,
  BarChart3,
  Flame,
} from "lucide-react";

interface SmartAnalyticsGridProps {
  analytics?: {
    summary?: {
      overallHealthScore?: number;
      maintenanceScore?: number;
      efficiencyScore?: number;
    };
    drivingBehavior?: {
      aggressiveBraking?: number;
      speedingEvents?: number;
      harshAccelerations?: number;
    };
    efficiency?: {
      averageMPG?: number;
      efficiency?: number;
      fuelConsumption?: number;
    };
    anomalies?: {
      count?: number;
      severity?: string;
      lastDetected?: string;
    };
    recommendations?: {
      count?: number;
      topPriority?: string;
    };
    fraudDetection?: {
      mileageStatus?: string;
      vinStatus?: string;
      riskLevel?: string;
    };
  };
  isLoading?: boolean;
}

const analyticsMetrics = [
  {
    id: "summary",
    title: "Summary",
    icon: BarChart3,
    color: "text-blue-400",
    bgColor: "from-blue-500/10 to-blue-400/5",
    borderColor: "border-blue-500/20",
    getData: (analytics: any) => ({
      metric: analytics?.summary?.overallHealthScore || "N/A",
      unit: "%",
      label: "Health Score",
    }),
  },
  {
    id: "driving",
    title: "Driving",
    icon: Zap,
    color: "text-yellow-400",
    bgColor: "from-yellow-500/10 to-yellow-400/5",
    borderColor: "border-yellow-500/20",
    getData: (analytics: any) => ({
      metric: analytics?.drivingBehavior?.speedingEvents || 0,
      unit: "events",
      label: "Speeding Events",
    }),
  },
  {
    id: "efficiency",
    title: "Efficiency",
    icon: TrendingUp,
    color: "text-green-400",
    bgColor: "from-green-500/10 to-green-400/5",
    borderColor: "border-green-500/20",
    getData: (analytics: any) => ({
      metric: analytics?.efficiency?.averageMPG || "--",
      unit: "MPG",
      label: "Avg Efficiency",
    }),
  },
  {
    id: "anomalies",
    title: "Anomalies",
    icon: AlertTriangle,
    color: "text-orange-400",
    bgColor: "from-orange-500/10 to-orange-400/5",
    borderColor: "border-orange-500/20",
    getData: (analytics: any) => ({
      metric: analytics?.anomalies?.count || 0,
      unit: "detected",
      label: "Issues Found",
    }),
  },
  {
    id: "recommendations",
    title: "Recommendations",
    icon: Shield,
    color: "text-purple-400",
    bgColor: "from-purple-500/10 to-purple-400/5",
    borderColor: "border-purple-500/20",
    getData: (analytics: any) => ({
      metric: analytics?.recommendations?.count || 0,
      unit: "pending",
      label: "Action Items",
    }),
  },
  {
    id: "fraud",
    title: "Fraud/VIN",
    icon: Flame,
    color: "text-red-400",
    bgColor: "from-red-500/10 to-red-400/5",
    borderColor: "border-red-500/20",
    getData: (analytics: any) => ({
      metric: analytics?.fraudDetection?.riskLevel || "Low",
      unit: "",
      label: "Risk Level",
    }),
  },
];

export function SmartAnalyticsGrid({
  analytics,
  isLoading,
}: SmartAnalyticsGridProps) {
  if (!analytics || Object.keys(analytics).length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
      {analyticsMetrics.map((metric) => {
        const Icon = metric.icon;
        const data = metric.getData(analytics);

        return (
          <Card
            key={metric.id}
            className={`
              relative overflow-hidden border ${metric.borderColor}
              bg-gradient-to-br ${metric.bgColor}
              hover:shadow-lg hover:shadow-${metric.id}/20
              transition-all duration-300 group cursor-pointer
              aspect-square flex flex-col items-center justify-center p-4
              hover-elevate glass-neon-analytics
              backdrop-blur-xl
            `}
            data-testid={`analytics-tile-${metric.id}`}
            style={{
              boxShadow: `0 0 30px ${metric.color === 'text-blue-400' ? 'rgba(96, 165, 250, 0.15)' : 
                                       metric.color === 'text-yellow-400' ? 'rgba(250, 204, 21, 0.15)' :
                                       metric.color === 'text-green-400' ? 'rgba(74, 222, 128, 0.15)' :
                                       metric.color === 'text-orange-400' ? 'rgba(251, 146, 60, 0.15)' :
                                       metric.color === 'text-purple-400' ? 'rgba(192, 132, 250, 0.15)' :
                                       'rgba(239, 68, 68, 0.15)'}, inset 0 1px 2px rgba(255,255,255,0.1)`
            }}
          >
            {/* Neon glow on hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-r from-cyan-500/20 via-transparent to-blue-500/20 blur-2xl transition-opacity duration-300 -z-10" />

            <div className="relative z-10 text-center w-full">
              <div className="mb-3 flex justify-center">
                <Icon className={`h-6 w-6 ${metric.color}`} />
              </div>

              <h3 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                {metric.title}
              </h3>

              <div className="mb-2">
                <p className="text-2xl font-bold text-foreground">
                  {isLoading ? "--" : data.metric}
                </p>
                {data.unit && (
                  <p className={`text-xs ${metric.color} font-medium`}>
                    {data.unit}
                  </p>
                )}
              </div>

              <Badge
                variant="outline"
                className={`text-xs ${metric.borderColor}`}
              >
                {data.label}
              </Badge>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
