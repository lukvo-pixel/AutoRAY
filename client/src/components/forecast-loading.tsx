import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Activity, TrendingUp, Zap, AlertCircle, Gauge, Wind, CheckCircle2, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function ForecastLoading() {
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    // After 2.5 seconds, switch to showing the report
    const timer = setTimeout(() => {
      setShowReport(true);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Card className="border-primary/10 hover-elevate relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent -z-10" />
      <CardHeader className="relative z-10">
        <div className="flex items-center gap-2">
          {showReport ? (
            <>
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              <CardTitle>Seasonal AI Report</CardTitle>
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5 text-primary animate-spin" />
              <CardTitle>AI Forecasting...</CardTitle>
            </>
          )}
        </div>
      </CardHeader>
      <CardContent className="relative z-10 space-y-4">
        {!showReport ? (
          <>
            {/* Analyzing Section */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Analyzing</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 bg-primary rounded-full animate-pulse" />
                  <p className="text-sm text-muted-foreground">Driving patterns & behavior</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 bg-accent rounded-full animate-pulse" style={{ animationDelay: "0.2s" }} />
                  <p className="text-sm text-muted-foreground">Mileage trends & forecasts</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 bg-chart-2 rounded-full animate-pulse" style={{ animationDelay: "0.4s" }} />
                  <p className="text-sm text-muted-foreground">Seasonal effects & impacts</p>
                </div>
              </div>
            </div>

            {/* Loading Progress */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Progress</p>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="h-1 flex-1 bg-muted rounded-full overflow-hidden"
                    style={{
                      animation: `pulse 2s ease-in-out infinite`,
                      animationDelay: `${i * 0.15}s`,
                    }}
                  >
                    <div className="h-full bg-gradient-to-r from-primary to-accent" />
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* AI Report Results - Clean Grid Layout */}
            <div className="grid gap-3">
              {/* Tire Pressure Impact */}
              <div className="p-3 rounded-lg border border-primary/20 bg-gradient-to-r from-primary/10 to-transparent hover-elevate">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-primary flex-shrink-0" />
                    <p className="text-sm font-semibold">Seasonal Impact</p>
                  </div>
                </div>
                <p className="text-sm text-foreground ml-6 font-medium">–1.8 psi/week (cold temps)</p>
                <p className="text-xs text-muted-foreground ml-6">Monitor pressure every 2 weeks</p>
              </div>

              {/* Next Maintenance */}
              <div className="p-3 rounded-lg border border-accent/20 bg-gradient-to-r from-accent/10 to-transparent hover-elevate">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-accent flex-shrink-0" />
                    <p className="text-sm font-semibold">Next Maintenance</p>
                  </div>
                </div>
                <p className="text-sm text-foreground ml-6 font-medium">Oil change in ~2,100 miles</p>
                <p className="text-xs text-muted-foreground ml-6">Schedule within 3–4 weeks</p>
              </div>

              {/* Driving Behavior */}
              <div className="p-3 rounded-lg border border-chart-2/20 bg-gradient-to-r from-chart-2/10 to-transparent hover-elevate">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-chart-2 flex-shrink-0" />
                    <p className="text-sm font-semibold">Driving Behavior</p>
                  </div>
                </div>
                <p className="text-sm text-foreground ml-6 font-medium">Safe • Smooth Acceleration</p>
                <p className="text-xs text-muted-foreground ml-6">Great fuel efficiency patterns</p>
              </div>

              {/* Estimated Cost */}
              <div className="p-3 rounded-lg border border-yellow-500/20 bg-gradient-to-r from-yellow-500/10 to-transparent hover-elevate">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-yellow-600 dark:text-yellow-500 flex-shrink-0" />
                    <p className="text-sm font-semibold">Est. Cost (90 days)</p>
                  </div>
                </div>
                <p className="text-sm text-foreground ml-6 font-medium">Calculating...</p>
                <p className="text-xs text-muted-foreground ml-6">Loading personalized pricing</p>
              </div>
            </div>

            {/* Action Button */}
            <div className="pt-2 border-t border-primary/10">
              <Button size="sm" variant="outline" className="w-full hover-elevate" data-testid="button-view-full-report">
                <ExternalLink className="h-4 w-4 mr-2" />
                View Full Report
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
