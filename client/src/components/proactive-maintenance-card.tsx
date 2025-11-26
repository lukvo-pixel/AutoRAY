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

  // Theme-aware gradient
  const getCardGradient = () => {
    switch (backgroundTheme) {
      case "neon":
        return "bg-gradient-to-br from-cyan-950 to-cyan-900 border-cyan-700";
      case "cyberpunk":
        return "bg-gradient-to-br from-pink-950 to-pink-900 border-pink-700";
      case "matrix":
        return "bg-gradient-to-br from-green-950 to-green-900 border-green-700";
      case "sunset":
        return "bg-gradient-to-br from-orange-950 to-orange-900 border-orange-700";
      default:
        return "bg-gradient-to-br from-cyan-950/50 to-cyan-900/50 border-cyan-700/50 backdrop-blur-sm";
    }
  };

  if (!itemCount && !isLoading) {
    return null;
  }

  return (
    <Card 
      className={`${getCardGradient()} cursor-pointer hover-elevate transition-all duration-300`}
      onClick={() => navigate("/maintenance-plan")}
      data-testid="card-proactive-maintenance"
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className={`h-5 w-5 ${getBoltColor()}`} />
            <div>
              <CardTitle className="text-lg text-white">EvoSync Recommendations</CardTitle>
              <CardDescription className="text-gray-300">
                {isLoading ? "Loading..." : `${itemCount} upcoming maintenance ${itemCount === 1 ? "item" : "items"}`}
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>

      {!isLoading && itemCount > 0 && (
        <CardContent className="space-y-3">
          {/* Overdue items - highest priority */}
          {overdue && overdue.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-red-300 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                Overdue
              </h4>
              {overdue.slice(0, 2).map((item, idx) => (
                <div key={`overdue-${idx}`} className="flex items-center justify-between rounded-lg bg-white/10 backdrop-blur-sm p-2">
                  <span className="text-sm font-medium text-white">{item.serviceType}</span>
                  <Badge variant="destructive" className="text-xs">
                    {item.overdueMileage} mi overdue
                  </Badge>
                </div>
              ))}
            </div>
          )}

          {/* Upcoming items - medium priority */}
          {upcoming && upcoming.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-300 flex items-center gap-1">
                <Clock className="h-4 w-4" />
                Coming Up
              </h4>
              {upcoming.slice(0, 2).map((item, idx) => (
                <div key={`upcoming-${idx}`} className="flex items-center justify-between rounded-lg bg-white/10 backdrop-blur-sm p-2">
                  <span className="text-sm font-medium text-white">{item.serviceType}</span>
                  <Badge variant="secondary" className="text-xs">
                    {item.mileagesRemaining} mi
                  </Badge>
                </div>
              ))}
            </div>
          )}

          {/* Quick action buttons */}
          <div className="flex gap-2 pt-2">
            <Button
              variant="default"
              size="sm"
              className="flex-1"
              onClick={(e) => {
                e.stopPropagation();
                navigate("/maintenance-plan");
              }}
              data-testid="button-view-plan"
            >
              View Full Plan
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1" 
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
  );
}
