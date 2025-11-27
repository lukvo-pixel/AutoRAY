import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, Clock, Zap } from "lucide-react";
import { useLocation } from "wouter";

interface ProactiveInsight {
  serviceType: string;
  dueMileage?: number;
  overdueMileage?: number;
  mileagesRemaining?: number;
  urgency?: string;
  make?: string;
  model?: string;
  vehicleId?: string;
  estimatedCost?: number;
}

interface ProactiveMaintenanceCardProps {
  upcoming?: ProactiveInsight[];
  overdue?: ProactiveInsight[];
  predicted?: ProactiveInsight[];
  isLoading?: boolean;
  backgroundTheme?: "default" | "neon" | "cyberpunk" | "matrix" | "sunset";
  onDismiss?: () => void;
}

export function ProactiveMaintenanceCard({
  upcoming = [],
  overdue = [],
  predicted = [],
  isLoading = false,
  backgroundTheme = "default",
  onDismiss,
}: ProactiveMaintenanceCardProps) {
  const [, navigate] = useLocation();
  const allItems = [...(overdue || []), ...(upcoming || []), ...(predicted || [])];
  const itemCount = allItems.length;

  // Theme-aware bolt icon color
  const getBoltColor = () => {
    switch (backgroundTheme) {
      case "neon":
        return "text-cyan-400";
      case "cyberpunk":
        return "text-pink-400";
      case "matrix":
        return "text-green-400";
      case "sunset":
        return "text-orange-400";
      default:
        return "text-cyan-500";
    }
  };

  // Theme-aware glass gradient with neon edge glow
  const getCardGradient = () => {
    switch (backgroundTheme) {
      case "neon":
        return "bg-gradient-to-br from-slate-900/40 to-slate-950/40 border-l-2 border-t-2 border-cyan-500/20 backdrop-blur-xl";
      case "cyberpunk":
        return "bg-gradient-to-br from-slate-900/40 to-slate-950/40 border-l-2 border-t-2 border-pink-500/20 backdrop-blur-xl";
      case "matrix":
        return "bg-gradient-to-br from-slate-900/40 to-slate-950/40 border-l-2 border-t-2 border-green-500/20 backdrop-blur-xl";
      case "sunset":
        return "bg-gradient-to-br from-slate-900/40 to-slate-950/40 border-l-2 border-t-2 border-orange-500/20 backdrop-blur-xl";
      default:
        return "bg-gradient-to-br from-slate-900/40 to-slate-950/40 border-l-2 border-t-2 border-cyan-500/20 backdrop-blur-xl";
    }
  };

  if (!itemCount && !isLoading) {
    return null;
  }

  return (
    <div onClick={() => navigate("/maintenance-plan")} className="cursor-pointer">
      <Card 
        className={`${getCardGradient()} hover-elevate transition-all duration-300 shadow-lg`}
        data-testid="card-proactive-maintenance"
        style={{
          boxShadow: backgroundTheme === "neon" 
            ? "0 0 20px rgba(34, 211, 238, 0.1), inset 0 1px 0 rgba(255,255,255,0.1)"
            : backgroundTheme === "cyberpunk"
            ? "0 0 20px rgba(244, 114, 182, 0.1), inset 0 1px 0 rgba(255,255,255,0.1)"
            : backgroundTheme === "matrix"
            ? "0 0 20px rgba(34, 197, 94, 0.1), inset 0 1px 0 rgba(255,255,255,0.1)"
            : backgroundTheme === "sunset"
            ? "0 0 20px rgba(249, 115, 22, 0.1), inset 0 1px 0 rgba(255,255,255,0.1)"
            : "0 0 20px rgba(34, 211, 238, 0.1), inset 0 1px 0 rgba(255,255,255,0.1)"
        }}
      >
      <CardHeader className="pb-2 pt-2 px-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Zap className={`h-4 w-4 ${getBoltColor()}`} />
            <div>
              <CardTitle className="text-sm text-white">EvoSync Recommendations</CardTitle>
              <CardDescription className="text-xs text-gray-400">
                {isLoading ? "Loading..." : `${itemCount} item${itemCount === 1 ? "" : "s"}`}
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>

      {!isLoading && itemCount > 0 && (
        <CardContent className="space-y-1.5 pt-1 px-3">
          {/* Overdue items - highest priority */}
          {overdue && overdue.length > 0 && (
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-red-300 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                Overdue
              </h4>
              {overdue.slice(0, 2).map((item, idx) => (
                <div key={`overdue-${idx}`} className="flex items-center justify-between rounded-md bg-white/10 backdrop-blur-sm p-1.5">
                  <span className="text-xs font-medium text-white truncate">{item.serviceType}</span>
                  <Badge variant="destructive" className="text-xs ml-1">
                    {item.overdueMileage} mi
                  </Badge>
                </div>
              ))}
            </div>
          )}

          {/* Upcoming items - medium priority */}
          {upcoming && upcoming.length > 0 && (
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-gray-300 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Coming Up
              </h4>
              {upcoming.slice(0, 2).map((item, idx) => (
                <div key={`upcoming-${idx}`} className="flex items-center justify-between rounded-md bg-white/10 backdrop-blur-sm p-1.5">
                  <span className="text-xs font-medium text-white truncate">{item.serviceType}</span>
                  <Badge variant="secondary" className="text-xs ml-1">
                    {item.mileagesRemaining} mi
                  </Badge>
                </div>
              ))}
            </div>
          )}

          {/* Quick action buttons */}
          <div className="flex gap-1.5 pt-1">
            <Button
              variant="default"
              size="sm"
              className="flex-1 h-7 text-xs"
              onClick={(e) => {
                e.stopPropagation();
                navigate("/maintenance-plan");
              }}
              data-testid="button-view-plan"
            >
              View Plan
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1 h-7 text-xs" 
              onClick={(e) => {
                e.stopPropagation();
                onDismiss?.();
              }}
              data-testid="button-dismiss"
            >
              Dismiss
            </Button>
          </div>
        </CardContent>
      )}
      </Card>
    </div>
  );
}
