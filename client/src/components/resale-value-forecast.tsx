import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingDown } from "lucide-react";

interface ResaleValueForecastProps {
  resaleValue: number | null | undefined;
  isLoading?: boolean;
}

export function ResaleValueForecast({ resaleValue, isLoading }: ResaleValueForecastProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (isLoading) {
    return (
      <Card className="glass">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-cyan-400" />
            <div>
              <CardTitle className="text-lg">Resale Value Forecast</CardTitle>
              <CardDescription className="text-xs">Loading...</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-12 bg-white/5 rounded-md animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  const displayValue = resaleValue ? formatCurrency(resaleValue) : "—";

  return (
    <Card className="glass hover-elevate transition-all">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-cyan-400" />
          <div>
            <CardTitle className="text-lg">Resale Value Forecast</CardTitle>
            <CardDescription className="text-xs">
              Estimated private-party value based on age, mileage, and condition
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-cyan-400" data-testid="text-resale-value">
              {displayValue}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <TrendingDown className="h-3.5 w-3.5 text-amber-500/60" />
            <span>Depreciation factored into calculation</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
