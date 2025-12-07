import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DollarSign, TrendingDown, TrendingUp, Minus, RefreshCw, Car } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface VehicleValuation {
  id: number;
  vehicleId: string;
  marketValueNow: number | null;
  rangeLow: number | null;
  rangeHigh: number | null;
  dealerRetailValue: number | null;
  privatePartyValue: number | null;
  tradeInValue: number | null;
  comparablesCount: number | null;
  avgComparablePrice: number | null;
  avgComparableMiles: number | null;
  forecast3Month: number | null;
  forecast12Month: number | null;
  forecastTrend: "up" | "down" | "stable" | null;
  monthlyDepreciation: number | null;
  dataProvider: "marketcheck" | "internal" | null;
  providerConfidence: number | null;
  lastRefreshAt: string | null;
}

interface ResaleValueForecastProps {
  vehicleId: string;
  fallbackResaleValue?: number | null;
  isLoading?: boolean;
}

export function ResaleValueForecast({ vehicleId, fallbackResaleValue, isLoading: parentLoading }: ResaleValueForecastProps) {
  const { data: valuation, isLoading, isError } = useQuery<VehicleValuation>({
    queryKey: ['/api/valuation', vehicleId],
    enabled: !!vehicleId,
  });

  const refreshMutation = useMutation({
    mutationFn: () => apiRequest(`/api/valuation/refresh/${vehicleId}`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/valuation', vehicleId] });
    },
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value / 100);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat("en-US").format(value);
  };

  const getTrendIcon = (trend: string | null) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-emerald-500" />;
      case "down":
        return <TrendingDown className="h-4 w-4 text-amber-500" />;
      default:
        return <Minus className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getTrendLabel = (trend: string | null) => {
    switch (trend) {
      case "up":
        return "Appreciating";
      case "down":
        return "Depreciating";
      default:
        return "Stable";
    }
  };

  if (isLoading || parentLoading) {
    return (
      <Card className="glass">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-cyan-400" />
            <div>
              <CardTitle className="text-lg">Market Valuation</CardTitle>
              <CardDescription className="text-xs">Loading market data...</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-4 w-48" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-24" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError || !valuation?.marketValueNow) {
    const displayValue = fallbackResaleValue ? formatCurrency(fallbackResaleValue * 100) : "—";
    return (
      <Card className="glass hover-elevate transition-all">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-cyan-400" />
              <div>
                <CardTitle className="text-lg">Resale Value Estimate</CardTitle>
                <CardDescription className="text-xs">
                  Estimated value based on age, mileage, and condition
                </CardDescription>
              </div>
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

  const marketValue = valuation.marketValueNow;
  const rangeLow = valuation.rangeLow || marketValue * 0.85;
  const rangeHigh = valuation.rangeHigh || marketValue * 1.15;
  const comparablesCount = valuation.comparablesCount || 0;
  const dataProvider = valuation.dataProvider || "internal";
  const confidence = valuation.providerConfidence || 60;
  const forecast3Month = valuation.forecast3Month;
  const forecast12Month = valuation.forecast12Month;
  const monthlyDepreciation = valuation.monthlyDepreciation;

  return (
    <Card className="glass hover-elevate transition-all">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-cyan-400" />
            <div>
              <CardTitle className="text-lg">Market Valuation</CardTitle>
              <CardDescription className="text-xs">
                Real-time market pricing based on comparable sales
              </CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => refreshMutation.mutate()}
            disabled={refreshMutation.isPending}
            data-testid="button-refresh-valuation"
          >
            <RefreshCw className={`h-4 w-4 ${refreshMutation.isPending ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-4xl font-bold text-cyan-400" data-testid="text-market-value">
                {formatCurrency(marketValue)}
              </span>
              <div className="flex items-center gap-1">
                {getTrendIcon(valuation.forecastTrend)}
                <span className="text-sm text-muted-foreground">
                  {getTrendLabel(valuation.forecastTrend)}
                </span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Range: {formatCurrency(rangeLow)} – {formatCurrency(rangeHigh)}
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            {comparablesCount > 0 && (
              <Badge variant="secondary" className="text-xs" data-testid="badge-comparables">
                <Car className="h-3 w-3 mr-1" />
                {comparablesCount} similar listings
              </Badge>
            )}
            <Badge 
              variant={confidence >= 80 ? "default" : "secondary"} 
              className="text-xs"
              data-testid="badge-confidence"
            >
              {confidence}% confidence
            </Badge>
            {dataProvider === "marketcheck" && (
              <Badge variant="outline" className="text-xs">
                Market data
              </Badge>
            )}
          </div>

          {(forecast3Month || forecast12Month) && (
            <div className="pt-2 border-t border-border/50">
              <p className="text-xs font-medium text-muted-foreground mb-2">Forecast</p>
              <div className="grid grid-cols-2 gap-3">
                {forecast3Month && (
                  <div>
                    <p className="text-sm font-semibold" data-testid="text-forecast-3m">
                      {formatCurrency(forecast3Month)}
                    </p>
                    <p className="text-xs text-muted-foreground">in 3 months</p>
                  </div>
                )}
                {forecast12Month && (
                  <div>
                    <p className="text-sm font-semibold" data-testid="text-forecast-12m">
                      {formatCurrency(forecast12Month)}
                    </p>
                    <p className="text-xs text-muted-foreground">in 12 months</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {monthlyDepreciation && monthlyDepreciation > 0 && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <TrendingDown className="h-3.5 w-3.5 text-amber-500/60" />
              <span>~{formatCurrency(monthlyDepreciation)}/month depreciation</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
