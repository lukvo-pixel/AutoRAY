import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Brain, 
  TrendingUp, 
  Activity, 
  Gauge, 
  DollarSign, 
  Clock, 
  Flame, 
  Shield, 
  Zap, 
  AlertTriangle, 
  CheckCircle2, 
  Bot, 
  Sparkles,
  ArrowRight,
  RefreshCw,
  Calendar,
  Wrench,
  BarChart3
} from "lucide-react";
import { Link } from "wouter";
import type { Vehicle } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";

export default function PredictiveMaintenance() {
  const { toast } = useToast();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const primaryVehicle = vehicles?.[0];
  const activeVehicleId = selectedVehicleId || primaryVehicle?.id;

  const { data: predictions, isLoading: predictionsLoading } = useQuery<any[]>({
    queryKey: ["/api/predictions", activeVehicleId],
    enabled: !!activeVehicleId,
  });

  const { data: systemHealth, isLoading: systemHealthLoading } = useQuery<any[]>({
    queryKey: ["/api/system-health", activeVehicleId],
    enabled: !!activeVehicleId,
  });

  const { data: forecasts, isLoading: forecastsLoading } = useQuery<any[]>({
    queryKey: ["/api/forecasts", activeVehicleId],
    enabled: !!activeVehicleId,
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery<any>({
    queryKey: ["/api/analytics", activeVehicleId],
    enabled: !!activeVehicleId,
  });

  const generatePredictionsMutation = useMutation({
    mutationFn: async (vehicleId: string) => {
      return await apiRequest("POST", `/api/predictions/${vehicleId}/generate`, {});
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/predictions", activeVehicleId] });
      queryClient.invalidateQueries({ queryKey: ["/api/system-health", activeVehicleId] });
      queryClient.invalidateQueries({ queryKey: ["/api/forecasts", activeVehicleId] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics", activeVehicleId] });
      toast({
        title: "Predictions Generated",
        description: "AI-powered predictive maintenance analysis complete",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate predictions",
        variant: "destructive",
      });
    },
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'border-red-500/40 bg-red-500/10';
      case 'high': return 'border-orange-500/40 bg-orange-500/10';
      case 'moderate': return 'border-yellow-500/40 bg-yellow-500/10';
      case 'low': return 'border-green-500/40 bg-green-500/10';
      default: return 'border-primary/30 bg-primary/10';
    }
  };

  const getSeverityTextColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-500';
      case 'high': return 'text-orange-500';
      case 'moderate': return 'text-yellow-500';
      case 'low': return 'text-green-500';
      default: return 'text-primary';
    }
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 75) return 'text-yellow-500';
    if (score >= 50) return 'text-orange-500';
    return 'text-red-500';
  };

  const getHealthScoreLabel = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 75) return 'Good';
    if (score >= 50) return 'Fair';
    return 'Poor';
  };

  const selectedVehicle = vehicles?.find(v => v.id === activeVehicleId);

  const radarData = systemHealth?.map((system: any) => ({
    system: system.systemCategory,
    score: system.healthScore,
  })) || [];

  const isLoading = vehiclesLoading || predictionsLoading || systemHealthLoading || forecastsLoading || analyticsLoading;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950/20 via-background to-primary/10">
      <div className="container mx-auto p-4 space-y-6">
        {/* Header */}
        <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/10 via-primary/5 to-transparent backdrop-blur-sm relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-primary/20 rounded-full blur-3xl" />
          
          <CardHeader className="relative z-10">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="relative">
                    <Brain className="h-6 w-6 text-purple-500" />
                    <div className="absolute -bottom-1 -right-1 h-2 w-2 bg-primary rounded-full animate-pulse" />
                  </div>
                  <CardTitle className="text-2xl bg-gradient-to-r from-purple-500 via-primary to-purple-400 bg-clip-text text-transparent">
                    Predictive Maintenance
                  </CardTitle>
                  <Badge variant="outline" className="border-purple-500/30 text-purple-500 text-xs">
                    <Sparkles className="h-2.5 w-2.5 mr-1" />
                    AI Powered
                  </Badge>
                </div>
                <CardDescription className="text-sm">
                  {selectedVehicle 
                    ? `${selectedVehicle.year} ${selectedVehicle.make} ${selectedVehicle.model} - ${selectedVehicle.currentMileage.toLocaleString()} miles`
                    : 'Comprehensive vehicle health analysis and maintenance forecasting'
                  }
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  asChild 
                  variant="outline" 
                  className="border-purple-500/30 hover-elevate"
                  data-testid="button-talk-evosync"
                >
                  <Link href="/ai-assistant">
                    <Bot className="h-4 w-4 mr-2 text-purple-500" />
                    Talk to EvoSync
                  </Link>
                </Button>
                <Button
                  onClick={() => activeVehicleId && generatePredictionsMutation.mutate(activeVehicleId)}
                  disabled={!activeVehicleId || generatePredictionsMutation.isPending}
                  className="bg-primary hover-elevate"
                  data-testid="button-generate-predictions"
                >
                  {generatePredictionsMutation.isPending ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  Generate Predictions
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Vehicle Selector */}
        {vehicles && vehicles.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {vehicles.map((vehicle) => (
              <Button
                key={vehicle.id}
                variant={activeVehicleId === vehicle.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedVehicleId(vehicle.id)}
                className="whitespace-nowrap"
                data-testid={`button-select-vehicle-${vehicle.id}`}
              >
                {vehicle.year} {vehicle.make} {vehicle.model}
              </Button>
            ))}
          </div>
        )}

        {/* Main Content Tabs */}
        <Tabs defaultValue="predictions" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-card/50 backdrop-blur-sm">
            <TabsTrigger value="predictions" data-testid="tab-predictions">
              <Flame className="h-4 w-4 mr-2" />
              Predictions
            </TabsTrigger>
            <TabsTrigger value="system-health" data-testid="tab-system-health">
              <Activity className="h-4 w-4 mr-2" />
              System Health
            </TabsTrigger>
            <TabsTrigger value="forecasts" data-testid="tab-forecasts">
              <TrendingUp className="h-4 w-4 mr-2" />
              Forecasts
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Predictions Tab */}
          <TabsContent value="predictions" className="space-y-4">
            {predictionsLoading ? (
              <div className="grid gap-4 md:grid-cols-2">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-48 w-full" />
              </div>
            ) : predictions && predictions.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {predictions.map((pred: any, idx: number) => (
                  <Card
                    key={idx}
                    className={`border backdrop-blur-sm ${getSeverityColor(pred.severity)}`}
                    data-testid={`prediction-card-${idx}`}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Flame className={`h-4 w-4 ${getSeverityTextColor(pred.severity)}`} />
                            <CardTitle className="text-lg">{pred.componentName}</CardTitle>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs border-primary/30">
                              {pred.componentCategory}
                            </Badge>
                            <span className={`text-sm font-bold ${getSeverityTextColor(pred.severity)}`}>
                              {pred.failureRiskPercent}% Failure Risk
                            </span>
                          </div>
                        </div>
                        <Badge 
                          className={`capitalize ${getSeverityTextColor(pred.severity)} border-current`}
                          variant="outline"
                        >
                          {pred.severity}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">{pred.description}</p>
                      
                      <Separator />
                      
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">Estimated Cost</p>
                            <p className="font-semibold">${pred.estimatedCostMin}-${pred.estimatedCostMax}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Gauge className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">Timeframe</p>
                            <p className="font-semibold">{pred.timeframeMiles.toLocaleString()} mi</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">Days</p>
                            <p className="font-semibold">~{pred.timeframeDays} days</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Zap className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">Performance</p>
                            <p className="font-semibold capitalize">{pred.performanceImpact || 'None'}</p>
                          </div>
                        </div>
                      </div>

                      {pred.oemRecommendation && (
                        <>
                          <Separator />
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">OEM Recommendation</p>
                            <p className="text-sm">{pred.oemRecommendation}</p>
                          </div>
                        </>
                      )}

                      {pred.relatedComponents && pred.relatedComponents.length > 0 && (
                        <>
                          <Separator />
                          <div>
                            <p className="text-xs text-muted-foreground mb-2">Related Components</p>
                            <div className="flex flex-wrap gap-1">
                              {pred.relatedComponents.map((comp: string, i: number) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {comp}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-dashed border-purple-500/30">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Brain className="h-16 w-16 text-purple-500/50 mb-4" />
                  <p className="text-lg font-semibold mb-2">No Predictions Available</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Generate AI-powered predictive maintenance analysis
                  </p>
                  <Button
                    onClick={() => activeVehicleId && generatePredictionsMutation.mutate(activeVehicleId)}
                    disabled={!activeVehicleId || generatePredictionsMutation.isPending}
                    className="bg-primary"
                    data-testid="button-generate-empty"
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Predictions
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* System Health Tab */}
          <TabsContent value="system-health" className="space-y-4">
            {systemHealthLoading ? (
              <Skeleton className="h-96 w-full" />
            ) : systemHealth && systemHealth.length > 0 ? (
              <div className="grid gap-4">
                <Card className="border-primary/20 bg-card/50 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5 text-primary" />
                      System Health Radar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="hsl(var(--border))" />
                        <PolarAngleAxis dataKey="system" tick={{ fill: 'hsl(var(--foreground))' }} />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <Radar name="Health Score" dataKey="score" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.3} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {systemHealth.map((system: any, idx: number) => (
                    <Card
                      key={idx}
                      className="border-primary/20 bg-card/50 backdrop-blur-sm"
                      data-testid={`system-health-card-${idx}`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base">{system.systemCategory}</CardTitle>
                          <Badge className={getHealthScoreColor(system.healthScore)} variant="outline">
                            {getHealthScoreLabel(system.healthScore)}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-muted-foreground">Health Score</span>
                            <span className={`text-2xl font-bold ${getHealthScoreColor(system.healthScore)}`}>
                              {system.healthScore}
                            </span>
                          </div>
                          <Progress value={system.healthScore} className="h-2" />
                        </div>

                        <Separator />

                        <div className="space-y-2 text-sm">
                          <div className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-xs text-muted-foreground">Strengths</p>
                              <p>{system.strengths}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-xs text-muted-foreground">Concerns</p>
                              <p>{system.concerns}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <Wrench className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-xs text-muted-foreground">Recommendation</p>
                              <p>{system.recommendation}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <Card className="border-dashed border-purple-500/30">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Activity className="h-16 w-16 text-purple-500/50 mb-4" />
                  <p className="text-lg font-semibold mb-2">No System Health Data</p>
                  <p className="text-sm text-muted-foreground">
                    Generate predictions to view system health analysis
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Forecasts Tab */}
          <TabsContent value="forecasts" className="space-y-4">
            {forecastsLoading ? (
              <Skeleton className="h-96 w-full" />
            ) : forecasts && forecasts.length > 0 ? (
              <div className="grid gap-4">
                {forecasts.map((forecast: any, idx: number) => (
                  <Card
                    key={idx}
                    className="border-primary/20 bg-card/50 backdrop-blur-sm"
                    data-testid={`forecast-card-${idx}`}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-primary" />
                            {forecast.milestoneMileage.toLocaleString()} Mile Forecast
                          </CardTitle>
                          <CardDescription className="mt-1">
                            Estimated: {forecast.estimatedDate ? new Date(forecast.estimatedDate).toLocaleDateString() : 'TBD'}
                          </CardDescription>
                        </div>
                        <Badge variant="outline" className="text-lg">
                          ${forecast.totalEstimatedCost.toLocaleString()}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="text-sm font-semibold mb-2">Required Services</h4>
                        <div className="space-y-2">
                          {forecast.requiredServices.map((service: string, i: number) => (
                            <div key={i} className="flex items-center gap-2 text-sm">
                              <Wrench className="h-3 w-3 text-primary" />
                              {service}
                            </div>
                          ))}
                        </div>
                      </div>

                      <Separator />

                      <div>
                        <h4 className="text-sm font-semibold mb-2 text-orange-500">Critical Items</h4>
                        <div className="space-y-2">
                          {forecast.criticalItems.map((item: string, i: number) => (
                            <div key={i} className="flex items-center gap-2 text-sm">
                              <AlertTriangle className="h-3 w-3 text-orange-500" />
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>

                      {forecast.notes && (
                        <>
                          <Separator />
                          <div>
                            <h4 className="text-sm font-semibold mb-2">Notes</h4>
                            <p className="text-sm text-muted-foreground">{forecast.notes}</p>
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-dashed border-purple-500/30">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <TrendingUp className="h-16 w-16 text-purple-500/50 mb-4" />
                  <p className="text-lg font-semibold mb-2">No Forecast Data</p>
                  <p className="text-sm text-muted-foreground">
                    Generate predictions to view maintenance forecasts
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            {analyticsLoading ? (
              <Skeleton className="h-96 w-full" />
            ) : analytics ? (
              <div className="grid gap-4 md:grid-cols-2">
                <Card className="border-primary/20 bg-card/50 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-primary" />
                      Overall Vehicle Health
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-muted-foreground">Health Score</span>
                        <span className={`text-3xl font-bold ${getHealthScoreColor(analytics.overallHealthScore)}`}>
                          {analytics.overallHealthScore}
                        </span>
                      </div>
                      <Progress value={analytics.overallHealthScore} className="h-3" />
                    </div>

                    <Separator />

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Predicted Failures</p>
                        <p className="text-2xl font-bold text-orange-500">{analytics.predictedFailuresCount}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Total Est. Cost</p>
                        <p className="text-2xl font-bold">${analytics.totalEstimatedCost.toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-primary/20 bg-card/50 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle>Priority Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {analytics.priorityRecommendations?.map((rec: string, i: number) => (
                        <div key={i} className="flex items-start gap-2">
                          <ArrowRight className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                          <p className="text-sm">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {analytics.summary && (
                  <Card className="border-primary/20 bg-card/50 backdrop-blur-sm md:col-span-2">
                    <CardHeader>
                      <CardTitle>Analysis Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{analytics.summary}</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <Card className="border-dashed border-purple-500/30">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BarChart3 className="h-16 w-16 text-purple-500/50 mb-4" />
                  <p className="text-lg font-semibold mb-2">No Analytics Data</p>
                  <p className="text-sm text-muted-foreground">
                    Generate predictions to view vehicle analytics
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
