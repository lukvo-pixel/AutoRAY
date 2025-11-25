import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Activity, TrendingUp } from "lucide-react";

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

        {/* Placeholder Predictions */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Estimated Maintenance</p>
          <div className="space-y-2 opacity-60">
            <div className="p-3 rounded-lg border border-primary/10 bg-gradient-to-r from-primary/5 to-transparent">
              <p className="text-sm font-medium">Oil change in 2,100 miles</p>
              <p className="text-xs text-muted-foreground mt-1">Analyzing patterns...</p>
            </div>
            <div className="p-3 rounded-lg border border-primary/10 bg-gradient-to-r from-primary/5 to-transparent">
              <p className="text-sm font-medium">Tire rotation in 5,500 miles</p>
              <p className="text-xs text-muted-foreground mt-1">Analyzing patterns...</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
