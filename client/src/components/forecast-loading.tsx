import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Activity, TrendingUp, Zap, AlertCircle, Gauge, Wind } from "lucide-react";

export function ForecastLoading() {
  return (
    <Card className="border-primary/10 hover-elevate relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent -z-10" />
      <CardHeader className="relative z-10">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary animate-spin" />
          <CardTitle>AI Forecasting...</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="relative z-10 space-y-4">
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

        {/* AI Report Summary Card - The Main UX Win */}
        <div className="space-y-3 pt-2 border-t border-primary/10">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-primary" />
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">AI Report Summary</p>
          </div>

          <div className="grid gap-3">
            {/* Next Maintenance */}
            <div className="p-3 rounded-lg border border-primary/20 bg-gradient-to-r from-primary/10 to-transparent hover-elevate">
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary flex-shrink-0" />
                  <p className="text-sm font-semibold">Next Maintenance</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground ml-6">Oil change in 2,100 miles</p>
            </div>

            {/* Estimated Cost */}
            <div className="p-3 rounded-lg border border-accent/20 bg-gradient-to-r from-accent/10 to-transparent hover-elevate">
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-accent flex-shrink-0" />
                  <p className="text-sm font-semibold">Est. Cost</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground ml-6">$150–$350</p>
            </div>

            {/* Driving Rating */}
            <div className="p-3 rounded-lg border border-chart-2/20 bg-gradient-to-r from-chart-2/10 to-transparent hover-elevate">
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-chart-2 flex-shrink-0" />
                  <p className="text-sm font-semibold">Driving Rating</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground ml-6">Safe • Smooth acceleration</p>
            </div>

            {/* Seasonal Impact */}
            <div className="p-3 rounded-lg border border-yellow-500/20 bg-gradient-to-r from-yellow-500/10 to-transparent hover-elevate">
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  <Wind className="h-4 w-4 text-yellow-600 dark:text-yellow-500 flex-shrink-0" />
                  <p className="text-sm font-semibold">Seasonal Impact</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground ml-6">–3% tire pressure / week (cold temps)</p>
            </div>
          </div>
        </div>

        {/* Footer Message */}
        <div className="text-center pt-2 border-t border-primary/10">
          <p className="text-xs text-muted-foreground italic">Analysis in progress • Refining estimates...</p>
        </div>
      </CardContent>
    </Card>
  );
}
