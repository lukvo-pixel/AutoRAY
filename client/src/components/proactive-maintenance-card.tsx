import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, Clock, Zap } from "lucide-react";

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
}

export function ProactiveMaintenanceCard({
  upcoming = [],
  overdue = [],
  predicted = [],
  isLoading = false,
}: ProactiveMaintenanceCardProps) {
  const allItems = [...(overdue || []), ...(upcoming || []), ...(predicted || [])];
  const itemCount = allItems.length;

  if (!itemCount && !isLoading) {
    return null;
  }

  return (
    <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200 dark:border-orange-800">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            <div>
              <CardTitle className="text-lg">EvoSync Recommendations</CardTitle>
              <CardDescription className="text-orange-700 dark:text-orange-300">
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
              <h4 className="text-sm font-semibold text-red-700 dark:text-red-400 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                Overdue
              </h4>
              {overdue.slice(0, 2).map((item, idx) => (
                <div key={`overdue-${idx}`} className="flex items-center justify-between rounded-lg bg-white/60 dark:bg-black/20 p-2">
                  <span className="text-sm font-medium">{item.serviceType}</span>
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
              <h4 className="text-sm font-semibold text-orange-700 dark:text-orange-300 flex items-center gap-1">
                <Clock className="h-4 w-4" />
                Coming Up
              </h4>
              {upcoming.slice(0, 2).map((item, idx) => (
                <div key={`upcoming-${idx}`} className="flex items-center justify-between rounded-lg bg-white/60 dark:bg-black/20 p-2">
                  <span className="text-sm font-medium">{item.serviceType}</span>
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
              className="flex-1 bg-orange-600 hover:bg-orange-700 dark:bg-orange-500 dark:hover:bg-orange-600"
              data-testid="button-view-plan"
            >
              View Plan
            </Button>
            <Button variant="outline" size="sm" className="flex-1" data-testid="button-dismiss">
              Dismiss
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
