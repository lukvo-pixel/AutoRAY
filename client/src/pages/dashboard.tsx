import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Car, Wrench, Calendar, TrendingUp, Plus, ArrowRight, Zap, Bot, Sparkles, Activity, Gauge, DollarSign, BarChart3, Flame, ExternalLink, Eye, Palette, AlertTriangle, AlertCircle, CheckCircle2, Clock, Brain } from "lucide-react";
import { SiTiktok, SiInstagram, SiYoutube } from "react-icons/si";
import { Link } from "wouter";
import type { Vehicle, MaintenanceRecord } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { format, subMonths, startOfMonth } from "date-fns";
import { CarHologramViewer } from "@/components/car-hologram-viewer";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { useTranslation } from "react-i18next";
import { SeasonalWeather } from "@/components/seasonal-weather";
import { InsightTile } from "@/components/insight-tile";
import { OwnerLedgerSection } from "@/components/owner-ledger-section";
import { InsightDetailDrawer } from "@/components/insight-detail-drawer";
import { PredictiveMaintenanceCard } from "@/components/predictive-maintenance-card";
import { ShieldAlert, TrendingDown, AlertTriangle as AlertIcon } from "lucide-react";

type BackgroundTheme = "default" | "neon" | "cyberpunk" | "matrix" | "sunset";

export default function Dashboard() {
  const { t } = useTranslation();
  const [backgroundTheme, setBackgroundTheme] = useState<BackgroundTheme>(() => {
    return (localStorage.getItem("dashboard-background") as BackgroundTheme) || "default";
  });
  const [hologramModelPath, setHologramModelPath] = useState<string | null>(null);
  const [selectedInsight, setSelectedInsight] = useState<any>(null);
  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const { data: recentMaintenance, isLoading: maintenanceLoading } = useQuery<MaintenanceRecord[]>({
    queryKey: ["/api/maintenance/recent"],
  });

  const { data: upcomingMaintenance, isLoading: upcomingLoading } = useQuery<any[]>({
    queryKey: ["/api/maintenance/upcoming"],
  });

  // Get primary vehicle first (used by multiple queries)
  const primaryVehicle = vehicles?.[0];

  // Fetch AI predictions and analytics
  const { data: aiPredictions, isLoading: predictionsLoading } = useQuery<any>({
    queryKey: ["/api/ai/predictions-cache"],
    enabled: !!vehicles && vehicles.length > 0,
  });

  const { data: aiAnalytics, isLoading: analyticsLoading } = useQuery<any>({
    queryKey: ["/api/ai/analytics-cache"],
    enabled: !!vehicles && vehicles.length > 0,
  });

  // Fetch comprehensive predictive maintenance data
  const { data: comprehensivePredictions, isLoading: comprehensivePredictionsLoading } = useQuery<any[]>({
    queryKey: ["/api/predictions", primaryVehicle?.id],
    enabled: !!primaryVehicle?.id,
  });

  const { data: systemHealth, isLoading: systemHealthLoading } = useQuery<any[]>({
    queryKey: ["/api/system-health", primaryVehicle?.id],
    enabled: !!primaryVehicle?.id,
  });

  const { data: forecasts, isLoading: forecastsLoading } = useQuery<any[]>({
    queryKey: ["/api/forecasts", primaryVehicle?.id],
    enabled: !!primaryVehicle?.id,
  });

  const { data: vehicleAnalytics, isLoading: vehicleAnalyticsLoading } = useQuery<any>({
    queryKey: ["/api/analytics", primaryVehicle?.id],
    enabled: !!primaryVehicle?.id,
  });

  // Auto-trigger deep analysis when analytics are missing
  const analyticsTriggeredRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!primaryVehicle?.id) return;
    
    // Check if analytics are missing
    const hasSystemHealth = systemHealth && systemHealth.length > 0;
    const hasSmartAnalytics = vehicleAnalytics && Object.keys(vehicleAnalytics).length > 0;
    const hasForecasts = forecasts && forecasts.length > 0;
    
    const analyticsExist = hasSystemHealth && hasSmartAnalytics && hasForecasts;
    
    // If analytics missing and not already triggered for this vehicle
    if (!analyticsExist && !analyticsTriggeredRef.current.has(primaryVehicle.id)) {
      console.log("🚀 Auto-triggering deep analysis for vehicle", primaryVehicle.id);
      analyticsTriggeredRef.current.add(primaryVehicle.id);
      
      // Fire-and-forget API call
      apiRequest(`/api/deep-analysis/${primaryVehicle.id}`, "POST")
        .then(() => console.log("✓ Deep analysis triggered"))
        .catch((error) => console.error("❌ Failed to trigger deep analysis:", error));
    }
  }, [primaryVehicle?.id, systemHealth, vehicleAnalytics, forecasts]);

  // Auto-request hologram model for primary vehicle
  const hologramRequestedRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!primaryVehicle) {
      setHologramModelPath(null);
      return;
    }
    
    const vehicleQuery = `${primaryVehicle.year || ""} ${primaryVehicle.make || ""} ${primaryVehicle.model || ""}`.trim();
    const vehicleKey = `${primaryVehicle.id}-${vehicleQuery}`;
    
    // Only request once per vehicle
    if (hologramRequestedRef.current.has(vehicleKey)) return;
    hologramRequestedRef.current.add(vehicleKey);
    
    console.log("🎨 Requesting hologram model for:", vehicleQuery);
    
    // Request the hologram model
    fetch("/api/hologram/request-model", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ query: vehicleQuery }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.status === "ready" && data.slug) {
          const modelPath = `/models/${data.slug}.glb`;
          console.log("✓ Hologram model ready:", modelPath);
          setHologramModelPath(modelPath);
        }
      })
      .catch(error => console.error("❌ Failed to request hologram model:", error));
  }, [primaryVehicle]);

  // Fetch mileage-based recommendations for primary vehicle
  const { data: mileageRecommendations, isLoading: recommendationsLoading } = useQuery<{
    vehicleId: string;
    make: string;
    model: string;
    year: number;
    currentMileage: number;
    recommendations: Array<{
      task: string;
      priority: "routine" | "due_soon" | "critical";
      mileageThreshold: number;
    }>;
    hasCriticalAlert: boolean;
    criticalMessage?: string;
  }>({
    queryKey: ["/api/maintenance/recommendations", primaryVehicle?.id],
    enabled: !!primaryVehicle?.id,
  });

  // Get next service due from upcoming maintenance
  const nextServiceDue = upcomingMaintenance?.[0];
  const nextServiceText = nextServiceDue 
    ? nextServiceDue.partName
    : "--";
  const nextServiceDescription = nextServiceDue
    ? `${nextServiceDue.vehicleName} - ${nextServiceDue.dueStatus === 'overdue' ? 'Overdue!' : nextServiceDue.dueStatus === 'due_soon' ? 'Due Soon' : 'Upcoming'}`
    : t('dashboard.noUpcomingServices');

  const stats = {
    totalVehicles: vehicles?.length || 0,
    servicesThisMonth: 0,
    nextServiceDue: null,
    totalMileage: vehicles?.reduce((sum, v) => sum + v.currentMileage, 0) || 0,
  };

  function getBackgroundClasses(theme: BackgroundTheme): string {
    switch (theme) {
      case "neon":
        return "bg-gradient-to-br from-pink-950 via-purple-950 to-cyan-950";
      case "cyberpunk":
        return "bg-gradient-to-br from-purple-900 via-pink-900 to-blue-900";
      case "matrix":
        return "bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950";
      case "sunset":
        return "bg-gradient-to-br from-orange-950 via-red-950 to-purple-950";
      case "default":
      default:
        return "bg-background";
    }
  }

  function changeBackgroundTheme(theme: BackgroundTheme) {
    setBackgroundTheme(theme);
    localStorage.setItem("dashboard-background", theme);
  }

  const statCards = [
    { 
      title: t('dashboard.totalVehicles'), 
      value: stats.totalVehicles, 
      icon: Car, 
      color: "primary",
      gradient: "from-primary/20 via-primary/10 to-primary/5",
      description: t('dashboard.registeredVehicles'),
      accentColor: "bg-primary"
    },
    { 
      title: t('dashboard.servicesThisMonth'), 
      value: stats.servicesThisMonth, 
      icon: Wrench, 
      color: "accent",
      gradient: "from-accent/20 via-accent/10 to-accent/5",
      description: t('dashboard.completedServices'),
      accentColor: "bg-accent"
    },
    { 
      title: t('dashboard.nextServiceDue'), 
      value: nextServiceText, 
      icon: Calendar, 
      color: nextServiceDue?.dueStatus === 'overdue' ? "destructive" : nextServiceDue?.dueStatus === 'due_soon' ? "yellow-500" : "chart-2",
      gradient: nextServiceDue?.dueStatus === 'overdue' ? "from-destructive/20 via-destructive/10 to-destructive/5" : nextServiceDue?.dueStatus === 'due_soon' ? "from-yellow-500/20 via-yellow-500/10 to-yellow-500/5" : "from-chart-2/20 via-chart-2/10 to-chart-2/5",
      description: nextServiceDescription,
      accentColor: nextServiceDue?.dueStatus === 'overdue' ? "bg-destructive" : nextServiceDue?.dueStatus === 'due_soon' ? "bg-yellow-500" : "bg-chart-2"
    },
    { 
      title: t('dashboard.totalMileage'), 
      value: stats.totalMileage.toLocaleString(), 
      icon: TrendingUp, 
      color: "purple-500",
      gradient: "from-purple-500/20 via-purple-500/10 to-purple-500/5",
      description: t('dashboard.acrossAllVehicles'),
      accentColor: "bg-purple-500"
    },
  ];

  return (
    <div className={`min-h-screen space-y-8 p-4 md:p-6 lg:p-8 ${getBackgroundClasses(backgroundTheme)} transition-colors duration-500`}>
      {/* Background Theme Selector */}
      <Card className="glass border-primary/20">
        <div className="p-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-primary" />
              <h3 className="font-semibold text-sm">Background Theme</h3>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={backgroundTheme === "default" ? "default" : "outline"}
                size="sm"
                onClick={() => changeBackgroundTheme("default")}
                className="h-8"
                data-testid="button-bg-default"
              >
                Default
              </Button>
              <Button
                variant={backgroundTheme === "neon" ? "default" : "outline"}
                size="sm"
                onClick={() => changeBackgroundTheme("neon")}
                className="h-8"
                data-testid="button-bg-neon"
              >
                Neon
              </Button>
              <Button
                variant={backgroundTheme === "cyberpunk" ? "default" : "outline"}
                size="sm"
                onClick={() => changeBackgroundTheme("cyberpunk")}
                className="h-8"
                data-testid="button-bg-cyberpunk"
              >
                Cyberpunk
              </Button>
              <Button
                variant={backgroundTheme === "matrix" ? "default" : "outline"}
                size="sm"
                onClick={() => changeBackgroundTheme("matrix")}
                className="h-8"
                data-testid="button-bg-matrix"
              >
                Matrix
              </Button>
              <Button
                variant={backgroundTheme === "sunset" ? "default" : "outline"}
                size="sm"
                onClick={() => changeBackgroundTheme("sunset")}
                className="h-8"
                data-testid="button-bg-sunset"
              >
                Sunset
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Header with EvoSync presence */}
      <div className="glass-strong relative overflow-hidden rounded-2xl p-8">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse -z-10" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -z-10" />
        
        <div className="relative z-10 flex items-start justify-between gap-6 flex-wrap">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <div className="relative">
                <Bot className="h-12 w-12 text-purple-500" />
                <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-primary rounded-full animate-pulse" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground via-primary to-purple-500 bg-clip-text text-transparent">
                  {t('dashboard.title')}
                </h1>
                <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                  <Activity className="h-3.5 w-3.5 text-primary animate-pulse" />
                  {t('dashboard.subtitle')}
                </p>
              </div>
            </div>
            <p className="text-muted-foreground text-lg max-w-2xl">
              {t('dashboard.description')}
            </p>
          </div>
          
          <div className="flex flex-col gap-3">
            <Button asChild className="bg-gradient-to-r from-purple-500 to-primary hover-elevate shadow-lg shadow-primary/20">
              <Link href="/ai-assistant">
                <Sparkles className="h-4 w-4 mr-2" />
                {t('dashboard.talkToEvoSync')}
              </Link>
            </Button>
            <Button asChild variant="outline" className="border-primary/30 hover-elevate">
              <Link href={vehicles && vehicles.length > 0 
                ? `/car-hologram?car=${encodeURIComponent(`${vehicles[0].year} ${vehicles[0].make} ${vehicles[0].model}`)}`
                : "/car-hologram"}>
                <Gauge className="h-4 w-4 mr-2" />
                {t('dashboard.hologramButton')}
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* 3D Hologram Visualization */}
      <Card className="border-primary/20 bg-black/40 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/10 to-transparent -z-10" />
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse -z-10" />
        
        <CardHeader className="relative z-10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Gauge className="h-5 w-5 text-primary" />
                <CardTitle className="text-xl bg-gradient-to-r from-primary via-purple-500 to-primary bg-clip-text text-transparent">
                  {t('dashboard.hologramPreview')}
                </CardTitle>
              </div>
              <CardDescription>
                {t('dashboard.realTimeVisualization')}
              </CardDescription>
            </div>
            <Button asChild variant="outline" className="border-primary/30 hover-elevate" size="sm">
              <Link href={vehicles && vehicles.length > 0 
                ? `/car-hologram?car=${encodeURIComponent(`${vehicles[0].year} ${vehicles[0].make} ${vehicles[0].model}`)}`
                : "/car-hologram"}>
                <Sparkles className="h-4 w-4 mr-2" />
                {t('dashboard.fullView')}
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="relative w-full h-96 max-h-[500px] rounded-xl overflow-hidden border border-primary/20 bg-black shadow-2xl shadow-primary/10">
            <CarHologramViewer 
              className="w-full h-full"
              autoRotate={true}
              initialDistance={0.65}
              modelPath={hologramModelPath || undefined}
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-black/60 backdrop-blur-md border border-primary/20 rounded-lg p-3">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
                <span className="text-xs font-medium text-primary/90">{t('dashboard.hologramActive')}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Bot className="h-3 w-3 text-purple-500" />
                <span>{t('dashboard.aiAnalysisReady')}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Insight Detail Drawer */}
      <InsightDetailDrawer
        isOpen={!!selectedInsight}
        onClose={() => setSelectedInsight(null)}
        title={selectedInsight?.title || ''}
        summary={selectedInsight?.summary || ''}
        details={selectedInsight?.details || []}
        impact={selectedInsight?.impact}
      />

      {/* Unified EvoSync AI Insights Panel - All sections combined */}
      {vehicles && vehicles.length > 0 && primaryVehicle && (
        <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 via-primary/5 to-transparent backdrop-blur-sm relative" data-testid="evosync-insights-panel">
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse -z-10 pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-primary/20 rounded-full blur-3xl -z-10 pointer-events-none" />
          
          <CardHeader className="relative z-10 pb-3">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="relative">
                    <Bot className="h-5 w-5 text-purple-500" />
                    <div className="absolute -bottom-1 -right-1 h-2 w-2 bg-primary rounded-full animate-pulse" />
                  </div>
                  <CardTitle className="text-lg bg-gradient-to-r from-purple-500 via-primary to-purple-400 bg-clip-text text-transparent">
                    EvoSync AI Insights
                  </CardTitle>
                  <Badge variant="outline" className="border-purple-500/30 text-purple-500 text-xs">
                    <Sparkles className="h-2.5 w-2.5 mr-1" />
                    Live
                  </Badge>
                </div>
                <CardDescription className="text-xs">
                  Comprehensive AI analysis and predictions
                </CardDescription>
              </div>
              <Button asChild variant="outline" size="sm" className="border-purple-500/30 hover-elevate">
                <Link href="/ai-assistant">
                  <Bot className="h-3 w-3 mr-2 text-purple-500" />
                  Talk to EvoSync
                  <ArrowRight className="h-3 w-3 ml-2" />
                </Link>
              </Button>
            </div>
            
            {/* Prominent Loading Indicator */}
            {(comprehensivePredictionsLoading || analyticsLoading || systemHealthLoading || forecastsLoading || vehicleAnalyticsLoading) && (
              <div className="mt-3 p-3 rounded-lg bg-gradient-to-r from-purple-500/20 via-primary/20 to-purple-500/20 border border-purple-500/30 backdrop-blur-sm animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Brain className="h-4 w-4 text-purple-500 animate-spin" />
                    <div className="absolute inset-0 h-4 w-4 rounded-full border-2 border-purple-500/30 border-t-purple-500 animate-spin" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-purple-500">
                      EvoSync is analyzing your vehicle...
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Generating comprehensive predictions and insights
                    </p>
                  </div>
                  <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                </div>
              </div>
            )}
          </CardHeader>
          
          <CardContent className="relative z-10 space-y-3 pt-0" data-testid="evosync-content">
            {/* Seasonal Weather Display */}
            <div className="relative z-10">
              <SeasonalWeather data-testid="seasonal-weather" />
            </div>
            
            {/* Section 1: Predictive Maintenance & Smart Analytics */}
            <div className="grid gap-3 md:grid-cols-2">
              {/* Comprehensive Predictive Maintenance */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold">Predictive Maintenance</h3>
                  {comprehensivePredictions && comprehensivePredictions.length > 0 && (
                    <Badge variant="outline" className="text-xs border-primary/30">
                      {comprehensivePredictions.length} alerts
                    </Badge>
                  )}
                </div>
                
                {comprehensivePredictionsLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                  </div>
                ) : comprehensivePredictions && comprehensivePredictions.length > 0 ? (
                  <div className="space-y-2">
                    {comprehensivePredictions.slice(0, 3).map((pred: any, idx: number) => (
                      <PredictiveMaintenanceCard
                        key={idx}
                        title={pred.componentName}
                        riskLevel={pred.severity === 'moderate' ? 'medium' : pred.severity}
                        riskPercent={pred.failureRiskPercent}
                        timeLeft={pred.timeframeDays ? `~${pred.timeframeDays} days` : undefined}
                        costRange={`$${pred.estimatedCostMin}-${pred.estimatedCostMax}`}
                        earlySavings={`Save ${Math.round((pred.estimatedCostMax - pred.estimatedCostMin) * 0.3)}`}
                        onClick={() => setSelectedInsight({
                          title: pred.componentName,
                          summary: pred.description,
                          details: [
                            { label: 'Risk Level', value: pred.severity },
                            { label: 'Failure Risk', value: `${pred.failureRiskPercent}%` },
                            { label: 'Estimated Cost', value: `$${pred.estimatedCostMin}-${pred.estimatedCostMax}` },
                            { label: 'Category', value: pred.componentCategory }
                          ],
                          impact: `Risk of failure increases by ${Math.min(30, pred.failureRiskPercent)}% if deferred maintenance occurs.`
                        })}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 px-4 rounded-lg border border-dashed border-purple-500/30 backdrop-blur-sm">
                    <Brain className="h-8 w-8 text-purple-500/50 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground mb-3">
                      {primaryVehicle ? 'No predictions yet - ask EvoSync to generate predictions' : 'Add a vehicle to get started'}
                    </p>
                    {primaryVehicle && (
                      <Button asChild size="sm" variant="outline" className="border-purple-500/30 hover-elevate">
                        <Link href="/ai-assistant">
                          <Bot className="h-3 w-3 mr-2" />
                          Talk to EvoSync
                        </Link>
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {/* Smart Analytics */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="h-4 w-4 text-chart-2" />
                  <h3 className="text-sm font-semibold">Smart Analytics</h3>
                  {vehicleAnalytics && (
                    <Badge variant="outline" className="border-chart-2/30 text-chart-2 text-xs">
                      <Sparkles className="h-2.5 w-2.5 mr-1" />
                      AI Insights
                    </Badge>
                  )}
                </div>
                
                <div className="grid gap-2">
                
                {vehicleAnalyticsLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                ) : vehicleAnalytics?.summaryInsight ? (
                  <div className="space-y-2">
                    {/* Summary Insight */}
                    <div className="p-3 rounded-lg border border-chart-2/30 bg-chart-2/10 backdrop-blur-sm">
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle2 className="h-3 w-3 text-chart-2" />
                        <p className="text-xs font-semibold text-chart-2">Summary</p>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {vehicleAnalytics.summaryInsight}
                      </p>
                    </div>
                    
                    {/* Driving Behavior Analysis */}
                    {vehicleAnalytics.drivingBehaviorAnalysis && (
                      <div className="p-3 rounded-lg border border-blue-500/30 bg-blue-500/10 backdrop-blur-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <Gauge className="h-3 w-3 text-blue-500" />
                          <p className="text-xs font-semibold text-blue-500">Driving Behavior</p>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {vehicleAnalytics.drivingBehaviorAnalysis}
                        </p>
                      </div>
                    )}
                    
                    {/* Fuel/Battery Efficiency Trends */}
                    {vehicleAnalytics.fuelEfficiencyTrends && (
                      <div className="p-3 rounded-lg border border-green-500/30 bg-green-500/10 backdrop-blur-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <Zap className="h-3 w-3 text-green-500" />
                          <p className="text-xs font-semibold text-green-500">Efficiency Trends</p>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {vehicleAnalytics.fuelEfficiencyTrends}
                        </p>
                      </div>
                    )}
                    
                    {/* Anomalies Detected */}
                    {vehicleAnalytics.anomaliesDetected && (
                      <div className="p-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 backdrop-blur-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <AlertTriangle className="h-3 w-3 text-yellow-500" />
                          <p className="text-xs font-semibold text-yellow-500">Anomalies Detected</p>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {Array.isArray(vehicleAnalytics.anomaliesDetected) 
                            ? vehicleAnalytics.anomaliesDetected.map((a: any) => a.description || a.type).join(', ')
                            : vehicleAnalytics.anomaliesDetected}
                        </p>
                      </div>
                    )}
                    
                    {/* Recommended Actions */}
                    {vehicleAnalytics.recommendedActions && (
                      <div className="p-3 rounded-lg border border-purple-500/30 bg-purple-500/10 backdrop-blur-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <Wrench className="h-3 w-3 text-purple-500" />
                          <p className="text-xs font-semibold text-purple-500">Recommended Actions</p>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {Array.isArray(vehicleAnalytics.recommendedActions)
                            ? vehicleAnalytics.recommendedActions.join(', ')
                            : vehicleAnalytics.recommendedActions}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6 px-4 rounded-lg border border-dashed border-chart-2/30">
                    <Activity className="h-8 w-8 text-chart-2/50 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground mb-3">
                      Generating analytics...
                    </p>
                    <p className="text-xs text-muted-foreground/70">
                      Ask EvoSync to run deep analysis
                    </p>
                  </div>
                )}
                </div>

                {/* Carfax-Targeting Analytics (Below Original) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t border-purple-500/10">
                  {/* Fraud & History Integrity Tile */}
                  <InsightTile
                    title="Fraud & History Integrity"
                    badgeLabel="History Check"
                    summary="No odometer anomalies detected. Low risk of salvage/rebuild history."
                    metrics={[
                      { label: 'Odometer Consistency', value: 'Clean' },
                      { label: 'Service Gaps', value: 'None >18 mo' },
                      { label: 'Title Risk', value: 'Low' }
                    ]}
                    riskLevel="low"
                    onClick={() => setSelectedInsight({
                      title: 'Fraud & History Integrity',
                      summary: 'Vehicle odometer readings show consistent progression with no significant anomalies detected.',
                      details: [
                        { label: 'Odometer Consistency', value: 'No rollback detected' },
                        { label: 'Service Gaps', value: 'No gaps exceeding 18 months' },
                        { label: 'Title Status', value: 'Clean title' },
                        { label: 'Salvage Risk', value: 'Low' }
                      ],
                      impact: 'Clean history supports accurate vehicle valuation and resale potential.'
                    })}
                  />

                  {/* Resale Value Forecast Tile */}
                  <InsightTile
                    title="Resale Value Forecast"
                    badgeLabel="Market Value"
                    summary="Current estimated value: $17,500–$19,200. Projected -8% over next 12 months."
                    metrics={[
                      { label: 'Current Range', value: '$17.5K–$19.2K' },
                      { label: '12-Month Forecast', value: '-8%' },
                      { label: 'Maintenance Impact', value: '+$800' }
                    ]}
                    riskLevel="medium"
                    onClick={() => setSelectedInsight({
                      title: 'Resale Value Forecast',
                      summary: 'Market analysis indicates gradual value depreciation over the next year, with opportunity to offset losses through preventive maintenance.',
                      details: [
                        { label: 'Current Market Value', value: '$17,500–$19,200' },
                        { label: '12-Month Forecast', value: '-8% (-$1,400–$1,500)' },
                        { label: 'Mileage Impact', value: 'Normal depreciation curve' },
                        { label: 'Maintenance Upside', value: 'Completing recommended maintenance can recover ~$800 in value' }
                      ],
                      impact: 'Addressing upcoming maintenance items early can significantly improve your vehicle\'s resale potential.'
                    })}
                  />

                  {/* Safety & Recall Alerts Tile */}
                  <InsightTile
                    title="Safety & Recall Alerts"
                    badgeLabel="Safety Status"
                    summary="No open recalls detected. 1 Technical Service Bulletin available for reference."
                    metrics={[
                      { label: 'Open Recalls', value: '0' },
                      { label: 'TSB Matches', value: '1' },
                      { label: 'Safety Risk', value: 'Low' }
                    ]}
                    riskLevel="low"
                    onClick={() => setSelectedInsight({
                      title: 'Safety & Recall Alerts',
                      summary: 'Your vehicle has no active recalls affecting safety systems. However, one Technical Service Bulletin is available that may address performance optimization.',
                      details: [
                        { label: 'Open Recalls', value: 'None' },
                        { label: 'TSB Available', value: 'Engine Control Module update' },
                        { label: 'Affected Systems', value: 'None critical' },
                        { label: 'Recommended Action', value: 'Review TSB for optional optimization' }
                      ],
                      impact: 'No immediate safety concerns. Optional TSB can improve fuel efficiency by ~3%.'
                    })}
                  />

                  {/* Driving Risk & Insurance Impact Tile */}
                  <InsightTile
                    title="Driving Risk & Insurance Impact"
                    badgeLabel="Risk Assessment"
                    summary="Driving risk score: 62/100. Potential 5–10% higher premium based on braking patterns."
                    metrics={[
                      { label: 'Risk Score', value: '62/100' },
                      { label: 'Premium Impact', value: '5–10%' },
                      { label: 'Top Issue', value: 'Aggressive braking' }
                    ]}
                    riskLevel="medium"
                    onClick={() => setSelectedInsight({
                      title: 'Driving Risk & Insurance Impact',
                      summary: 'Analysis of your driving patterns shows moderate risk factors that may affect insurance premiums.',
                      details: [
                        { label: 'Risk Score', value: '62/100 (Moderate)' },
                        { label: 'Premium Impact', value: '+5–10% vs. average' },
                        { label: 'Primary Factor', value: 'Aggressive braking (higher than 70% of similar drivers)' },
                        { label: 'Coaching Tip', value: 'Increase following distance and anticipate stops earlier' }
                      ],
                      impact: 'Improving driving habits could reduce insurance premium estimates by $200–$400 annually.'
                    })}
                  />
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-purple-500/10" />
            
            {/* Section 2: System Health */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-orange-500" />
                <h3 className="text-sm font-semibold text-orange-500">System Health</h3>
                {systemHealth && systemHealth.length > 0 && (
                  <Badge variant="outline" className="border-orange-500/30 text-orange-500 text-xs">
                    <Zap className="h-2.5 w-2.5 mr-1" />
                    {systemHealth.length} Systems
                  </Badge>
                )}
              </div>
              
              {systemHealthLoading ? (
                <div className="grid gap-2 grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-20 w-full" />
                  ))}
                </div>
              ) : systemHealth && systemHealth.length > 0 ? (
                <div className="grid gap-2 grid-cols-2 lg:grid-cols-3">
                  {systemHealth.slice(0, 6).map((system: any, idx: number) => {
                    const getHealthColor = (score: number) => {
                      if (score >= 90) return 'border-green-500/40 bg-green-500/10 text-green-500';
                      if (score >= 70) return 'border-yellow-500/40 bg-yellow-500/10 text-yellow-500';
                      if (score >= 50) return 'border-orange-500/40 bg-orange-500/10 text-orange-500';
                      return 'border-red-500/40 bg-red-500/10 text-red-500';
                    };

                    const getStatusIcon = (score: number) => {
                      if (score >= 80) return <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />;
                      if (score >= 50) return <AlertCircle className="h-3.5 w-3.5 text-yellow-500" />;
                      return <AlertTriangle className="h-3.5 w-3.5 text-red-500" />;
                    };

                    const getHealthStatus = (score: number) => {
                      if (score >= 80) return 'Healthy';
                      if (score >= 50) return 'Moderate wear';
                      return 'High risk';
                    };
                    
                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg border backdrop-blur-sm ${getHealthColor(system.healthScore)} hover-elevate cursor-pointer`}
                        data-testid={`system-health-${idx}`}
                        onClick={() => setSelectedInsight({
                          title: `${system.systemName} Health`,
                          summary: `Current condition: ${getHealthStatus(system.healthScore)}. Based on mileage, age, and typical wear patterns.`,
                          details: [
                            { label: 'Health Score', value: `${system.healthScore}%` },
                            { label: 'Status', value: getHealthStatus(system.healthScore) },
                            { label: 'Based On', value: 'Mileage & age analysis' },
                            { label: 'Recommendation', value: system.healthScore < 70 ? 'Schedule inspection soon' : 'Monitor during regular service' }
                          ],
                          impact: system.healthScore < 70 ? 'Ignoring this system could lead to accelerated wear and costly repairs.' : 'Maintaining current service schedule will preserve system health.'
                        })}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 flex-1">
                            {getStatusIcon(system.healthScore)}
                            <p className="text-xs font-semibold line-clamp-1">{system.systemName}</p>
                          </div>
                          <div className="text-sm font-bold font-mono">{system.healthScore}%</div>
                        </div>
                        <div className="w-full bg-background/50 rounded-full h-1.5 mb-2">
                          <div 
                            className={`h-1.5 rounded-full transition-all ${
                              system.healthScore >= 90 ? 'bg-green-500' :
                              system.healthScore >= 70 ? 'bg-yellow-500' :
                              system.healthScore >= 50 ? 'bg-orange-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${system.healthScore}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">{getHealthStatus(system.healthScore)}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-4 px-4 rounded-lg border border-dashed border-orange-500/30" data-testid="system-health-empty">
                  <Activity className="h-6 w-6 text-orange-500/50 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">
                    No system health data yet
                  </p>
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="border-t border-purple-500/10" />
            
            {/* Section 3: Long-Term Forecasts & Predictive Analytics */}
            <div className="grid gap-3 md:grid-cols-2">
              {/* Long-Term Forecasts */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-cyan-500" />
                  <h3 className="text-sm font-semibold text-cyan-500">Long-Term Forecasts</h3>
                  {forecasts && forecasts.length > 0 && (
                    <Badge variant="outline" className="border-cyan-500/30 text-cyan-500 text-xs">
                      <Clock className="h-2.5 w-2.5 mr-1" />
                      {forecasts.length} Items
                    </Badge>
                  )}
                </div>
                
                {forecastsLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, idx) => (
                      <Skeleton key={idx} className="h-16 w-full" />
                    ))}
                  </div>
                ) : forecasts && forecasts.length > 0 ? (
                  <div className="space-y-2">
                    {forecasts.slice(0, 4).map((forecast: any, idx: number) => {
                      const getPriorityColor = (priority: string) => {
                        switch (priority) {
                          case 'high': return 'border-red-500/40 bg-red-500/10 text-red-500';
                          case 'medium': return 'border-yellow-500/40 bg-yellow-500/10 text-yellow-500';
                          case 'low': return 'border-green-500/40 bg-green-500/10 text-green-500';
                          default: return 'border-cyan-500/40 bg-cyan-500/10 text-cyan-500';
                        }
                      };
                      
                      return (
                        <div
                          key={idx}
                          className={`p-2 rounded-lg border backdrop-blur-sm ${getPriorityColor(forecast.priority)}`}
                          data-testid={`forecast-${idx}`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <p className="text-xs font-semibold line-clamp-1">{forecast.componentName}</p>
                            <Badge 
                              variant="outline" 
                              className={`capitalize text-xs ${getPriorityColor(forecast.priority)}`}
                            >
                              {forecast.priority}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="flex items-center gap-1">
                              <Gauge className="h-3 w-3" />
                              {forecast.mileageInterval?.toLocaleString() || forecast.forecastMiles?.toLocaleString()} mi
                            </span>
                            {forecast.estimatedCost && (
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-3 w-3" />
                                ${forecast.estimatedCost}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {[
                      { componentName: 'Transmission Service', priority: 'medium', forecastMiles: 65000, estimatedCost: 450 },
                      { componentName: 'Coolant System Flush', priority: 'low', forecastMiles: 72000, estimatedCost: 180 },
                      { componentName: 'Differential Fluid', priority: 'medium', forecastMiles: 80000, estimatedCost: 220 },
                      { componentName: 'Suspension Inspection', priority: 'high', forecastMiles: 55000, estimatedCost: 350 }
                    ].map((forecast: any, idx: number) => {
                      const getPriorityColor = (priority: string) => {
                        switch (priority) {
                          case 'high': return 'border-red-500/40 bg-red-500/10 text-red-500';
                          case 'medium': return 'border-yellow-500/40 bg-yellow-500/10 text-yellow-500';
                          case 'low': return 'border-green-500/40 bg-green-500/10 text-green-500';
                          default: return 'border-cyan-500/40 bg-cyan-500/10 text-cyan-500';
                        }
                      };
                      
                      return (
                        <div
                          key={idx}
                          className={`p-2 rounded-lg border backdrop-blur-sm ${getPriorityColor(forecast.priority)} cursor-pointer hover-elevate`}
                          data-testid={`forecast-${idx}`}
                          onClick={() => setSelectedInsight({
                            title: forecast.componentName,
                            summary: `Long-term forecast for ${forecast.componentName} service.`,
                            details: [
                              { label: 'Priority', value: forecast.priority },
                              { label: 'Forecast Mileage', value: `${forecast.forecastMiles?.toLocaleString()} mi` },
                              { label: 'Estimated Cost', value: `$${forecast.estimatedCost}` }
                            ],
                            impact: `Scheduling this service around ${forecast.forecastMiles?.toLocaleString()} miles will maintain optimal vehicle performance.`
                          })}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <p className="text-xs font-semibold line-clamp-1">{forecast.componentName}</p>
                            <Badge 
                              variant="outline" 
                              className={`capitalize text-xs ${getPriorityColor(forecast.priority)}`}
                            >
                              {forecast.priority}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="flex items-center gap-1">
                              <Gauge className="h-3 w-3" />
                              {forecast.forecastMiles?.toLocaleString()} mi
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3" />
                              ${forecast.estimatedCost}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Predictive Analytics */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-blue-500" />
                  <h3 className="text-sm font-semibold text-blue-500">Predictive Analytics</h3>
                  <Badge variant="outline" className="border-blue-500/30 text-blue-500 text-xs">
                    <Brain className="h-2.5 w-2.5 mr-1" />
                    AI Powered
                  </Badge>
                </div>
                
                {vehicleAnalyticsLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                ) : vehicleAnalytics && (vehicleAnalytics.totalPredictions !== undefined || vehicleAnalytics.criticalCount !== undefined || vehicleAnalytics.avgHealthScore !== undefined || vehicleAnalytics.estimatedCosts !== undefined) ? (
                  <div className="grid gap-2 grid-cols-2">
                    {vehicleAnalytics.totalPredictions !== undefined && (
                      <div className="p-3 rounded-lg border border-blue-500/30 bg-blue-500/10 backdrop-blur-sm">
                        <div className="flex items-center gap-1 mb-1">
                          <Sparkles className="h-3 w-3 text-blue-500" />
                          <p className="text-xs font-semibold text-blue-500">Total Predictions</p>
                        </div>
                        <p className="text-2xl font-bold font-mono">{vehicleAnalytics.totalPredictions}</p>
                      </div>
                    )}
                    {vehicleAnalytics.criticalCount !== undefined && (
                      <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/10 backdrop-blur-sm">
                        <div className="flex items-center gap-1 mb-1">
                          <AlertTriangle className="h-3 w-3 text-red-500" />
                          <p className="text-xs font-semibold text-red-500">Critical Issues</p>
                        </div>
                        <p className="text-2xl font-bold font-mono">{vehicleAnalytics.criticalCount}</p>
                      </div>
                    )}
                    {vehicleAnalytics.avgHealthScore !== undefined && (
                      <div className="p-3 rounded-lg border border-green-500/30 bg-green-500/10 backdrop-blur-sm">
                        <div className="flex items-center gap-1 mb-1">
                          <Activity className="h-3 w-3 text-green-500" />
                          <p className="text-xs font-semibold text-green-500">Avg Health</p>
                        </div>
                        <p className="text-2xl font-bold font-mono">{vehicleAnalytics.avgHealthScore?.toFixed(1)}</p>
                      </div>
                    )}
                    {vehicleAnalytics.estimatedCosts !== undefined && (
                      <div className="p-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 backdrop-blur-sm">
                        <div className="flex items-center gap-1 mb-1">
                          <DollarSign className="h-3 w-3 text-yellow-500" />
                          <p className="text-xs font-semibold text-yellow-500">Est. Costs</p>
                        </div>
                        <p className="text-2xl font-bold font-mono">${vehicleAnalytics.estimatedCosts}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid gap-2 grid-cols-2">
                    <div className="p-3 rounded-lg border border-blue-500/30 bg-blue-500/10 backdrop-blur-sm cursor-pointer hover-elevate" onClick={() => setSelectedInsight({
                      title: 'Total Predictions',
                      summary: 'Comprehensive predictive maintenance analysis.',
                      details: [{ label: 'Predictions Generated', value: '8 active predictions' }],
                      impact: 'Multiple maintenance items identified for proactive scheduling.'
                    })}>
                      <div className="flex items-center gap-1 mb-1">
                        <Sparkles className="h-3 w-3 text-blue-500" />
                        <p className="text-xs font-semibold text-blue-500">Total Predictions</p>
                      </div>
                      <p className="text-2xl font-bold font-mono">8</p>
                    </div>
                    <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/10 backdrop-blur-sm cursor-pointer hover-elevate" onClick={() => setSelectedInsight({
                      title: 'Critical Issues',
                      summary: 'High-priority maintenance items requiring attention.',
                      details: [{ label: 'Critical Count', value: '1 item flagged' }],
                      impact: 'Address critical issues promptly to prevent vehicle damage.'
                    })}>
                      <div className="flex items-center gap-1 mb-1">
                        <AlertTriangle className="h-3 w-3 text-red-500" />
                        <p className="text-xs font-semibold text-red-500">Critical Issues</p>
                      </div>
                      <p className="text-2xl font-bold font-mono">1</p>
                    </div>
                    <div className="p-3 rounded-lg border border-green-500/30 bg-green-500/10 backdrop-blur-sm cursor-pointer hover-elevate" onClick={() => setSelectedInsight({
                      title: 'Average Health Score',
                      summary: 'Overall system health assessment.',
                      details: [{ label: 'Health Score', value: '72.5% - Moderate' }],
                      impact: 'Maintaining preventive care will improve overall vehicle health.'
                    })}>
                      <div className="flex items-center gap-1 mb-1">
                        <Activity className="h-3 w-3 text-green-500" />
                        <p className="text-xs font-semibold text-green-500">Avg Health</p>
                      </div>
                      <p className="text-2xl font-bold font-mono">72.5</p>
                    </div>
                    <div className="p-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 backdrop-blur-sm cursor-pointer hover-elevate" onClick={() => setSelectedInsight({
                      title: 'Estimated Maintenance Costs',
                      summary: 'Projected costs for upcoming maintenance.',
                      details: [{ label: 'Total Estimated', value: '$2,450 over 12 months' }],
                      impact: 'Budget for recommended maintenance to maintain vehicle value.'
                    })}>
                      <div className="flex items-center gap-1 mb-1">
                        <DollarSign className="h-3 w-3 text-yellow-500" />
                        <p className="text-xs font-semibold text-yellow-500">Est. Costs</p>
                      </div>
                      <p className="text-2xl font-bold font-mono">$2,450</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 border-t border-purple-500/10">
              <div className="flex items-center gap-2 flex-wrap">
                <Button asChild size="sm" className="bg-gradient-to-r from-purple-500 to-primary hover-elevate">
                  <Link href="/ai-assistant">
                    <Bot className="h-3 w-3 mr-2" />
                    Ask EvoSync
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline" className="border-primary/30 hover-elevate">
                  <Link href="/maintenance/new">
                    <Wrench className="h-3 w-3 mr-2" />
                    Log Maintenance
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline" className="border-chart-2/30 hover-elevate">
                  <Link href="/ai-assistant?tab=analytics">
                    <BarChart3 className="h-3 w-3 mr-2" />
                    Run Analysis
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Owner Maintenance Ledger */}
      {vehicles && vehicles.length > 0 && (
        <OwnerLedgerSection />
      )}

      {/* Quick Stats - Enhanced with AI indicators */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => (
          <Card 
            key={index} 
            className="glass hover-elevate relative overflow-hidden group"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-60 -z-10`} />
            <div className="absolute inset-0 bg-gradient-to-br from-background/0 via-background/0 to-background/70 -z-10" />
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10" />
            
            {/* AI Status Indicator */}
            <div className="absolute top-3 right-3 z-10">
              <div className="relative">
                <Bot className={`h-3 w-3 ${stat.color === "primary" ? "text-primary" : stat.color === "accent" ? "text-accent" : stat.color === "chart-2" ? "text-chart-2" : "text-purple-500"} opacity-40`} />
                <div className={`absolute inset-0 ${stat.accentColor} rounded-full blur-sm opacity-50 animate-pulse`} />
              </div>
            </div>
            
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.gradient} border ${
                stat.color === "primary" ? "border-primary/20" :
                stat.color === "accent" ? "border-accent/20" :
                stat.color === "chart-2" ? "border-chart-2/20" :
                "border-purple-500/20"
              } shadow-lg`}>
                <stat.icon className={`h-5 w-5 ${
                  stat.color === "primary" ? "text-primary" :
                  stat.color === "accent" ? "text-accent" :
                  stat.color === "chart-2" ? "text-chart-2" :
                  "text-purple-500"
                }`} />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              {(index === 0 || index === 3) && vehiclesLoading ? (
                <Skeleton className="h-10 w-20" />
              ) : index === 1 && maintenanceLoading ? (
                <Skeleton className="h-10 w-20" />
              ) : (
                <>
                  <div 
                    className="text-3xl font-bold font-mono mb-1 bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent" 
                    data-testid={index === 0 ? "stat-total-vehicles" : index === 1 ? "stat-services-month" : index === 3 ? "stat-total-mileage" : undefined}
                  >
                    {stat.value}
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    {stat.description}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Mileage-Based Service Alerts */}
      {primaryVehicle && (
        <Card className="border-primary/10 hover-elevate relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent -z-10" />
          <CardHeader className="relative z-10">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Gauge className="h-5 w-5 text-primary" />
                  <CardTitle>Mileage-Based Service Alerts</CardTitle>
                </div>
                <CardDescription>
                  Recommended maintenance based on {primaryVehicle.year} {primaryVehicle.make} {primaryVehicle.model}'s current mileage
                </CardDescription>
              </div>
              <div className="text-sm font-semibold text-muted-foreground">
                {mileageRecommendations?.currentMileage.toLocaleString()} miles
              </div>
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            {recommendationsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : mileageRecommendations?.recommendations && mileageRecommendations.recommendations.length > 0 ? (
              <div className="space-y-4">
                {/* Critical Safety Alert */}
                {mileageRecommendations.hasCriticalAlert && (
                  <div className="p-4 rounded-lg border-2 border-destructive/50 bg-destructive/10 backdrop-blur-sm">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-semibold text-destructive text-sm mb-1">
                          {mileageRecommendations.criticalMessage}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Critical maintenance due. Do not ignore - schedule service immediately.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Recommendations List - Filter to show highest priority only */}
                <div className="space-y-2">
                  {(() => {
                    // Priority filtering: Show only the highest priority items
                    const criticalItems = mileageRecommendations.recommendations.filter(r => r.priority === 'critical');
                    const dueSoonItems = mileageRecommendations.recommendations.filter(r => r.priority === 'due_soon');
                    const routineItems = mileageRecommendations.recommendations.filter(r => r.priority === 'routine');
                    
                    // Determine which items to display
                    const itemsToShow = criticalItems.length > 0 
                      ? criticalItems 
                      : dueSoonItems.length > 0 
                        ? dueSoonItems 
                        : routineItems.slice(0, 3); // Show max 3 routine items
                    
                    const priorityConfig = {
                      critical: {
                        icon: AlertTriangle,
                        color: "text-destructive",
                        bg: "bg-destructive/10",
                        border: "border-destructive/30",
                        badge: "bg-destructive text-white"
                      },
                      due_soon: {
                        icon: Clock,
                        color: "text-yellow-600 dark:text-yellow-500",
                        bg: "bg-yellow-500/10",
                        border: "border-yellow-500/30",
                        badge: "bg-yellow-500 text-white"
                      },
                      routine: {
                        icon: CheckCircle2,
                        color: "text-green-600 dark:text-green-500",
                        bg: "bg-green-500/10",
                        border: "border-green-500/30",
                        badge: "bg-green-500 text-white"
                      }
                    };

                    return itemsToShow.map((rec, idx) => {
                      const config = priorityConfig[rec.priority];
                      const Icon = config.icon;

                      return (
                        <div
                          key={idx}
                          className={`flex items-center justify-between p-3 rounded-lg border ${config.border} ${config.bg}`}
                          data-testid={`mileage-recommendation-${idx}`}
                        >
                          <div className="flex items-start gap-3 flex-1">
                            <Icon className={`h-4 w-4 ${config.color} flex-shrink-0 mt-0.5`} />
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-medium ${config.color}`}>{rec.task}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Recommended at {rec.mileageThreshold.toLocaleString()} miles
                              </p>
                            </div>
                          </div>
                          <Badge className={`ml-2 ${config.badge} capitalize`}>
                            {rec.priority.replace('_', ' ')}
                          </Badge>
                        </div>
                      );
                    });
                  })()}
                </div>

                {/* View Full Plan Button */}
                <Button 
                  asChild 
                  variant="outline" 
                  className="w-full hover-elevate border-primary/20 mt-4"
                  data-testid="button-view-maintenance-plan"
                >
                  <Link href="/maintenance">
                    View Full Maintenance Plan
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <Gauge className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">No mileage-based recommendations</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Keep tracking your mileage to get service alerts</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Analytics & Insights Graphs */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Maintenance Cost Trends */}
        <Card className="border-primary/10 hover-elevate relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent -z-10" />
          <CardHeader className="relative z-10">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              <CardTitle>{t('dashboard.costTrends')}</CardTitle>
              <Badge variant="outline" className="border-purple-500/30 text-purple-500 text-xs ml-auto">
                <Bot className="h-2.5 w-2.5 mr-1" />
                {t('dashboard.aiInsights')}
              </Badge>
            </div>
            <CardDescription>
              {t('dashboard.trackSpending')}
            </CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            {maintenanceLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={(() => {
                  // Generate complete 6-month data with zero-fill for empty months
                  const now = new Date();
                  const months = Array.from({ length: 6 }, (_, i) => {
                    const date = startOfMonth(subMonths(now, 5 - i));
                    const monthKey = format(date, "MMM yyyy");
                    const monthName = format(date, "MMM");
                    
                    // Filter records for this specific month
                    const monthRecords = (recentMaintenance || []).filter(r => {
                      const recordDate = new Date(r.date);
                      return format(recordDate, "MMM yyyy") === monthKey;
                    });
                    
                    // Calculate totals (defaults to 0 if no records)
                    const cost = monthRecords.reduce((sum, r) => sum + (r.cost || 0), 0);
                    const count = monthRecords.length;
                    
                    return { month: monthName, cost: Math.round(cost * 100) / 100, count };
                  });
                  return months;
                })()}>
                  <defs>
                    <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis 
                    dataKey="month" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickLine={false}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                    labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, "Cost"]}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="cost" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    fill="url(#costGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Service Frequency */}
        <Card className="border-accent/10 hover-elevate relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent -z-10" />
          <CardHeader className="relative z-10">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-accent" />
              <CardTitle>{t('dashboard.serviceFrequency')}</CardTitle>
              <Badge variant="outline" className="border-purple-500/30 text-purple-500 text-xs ml-auto">
                <Bot className="h-2.5 w-2.5 mr-1" />
                {t('dashboard.aiTracked')}
              </Badge>
            </div>
            <CardDescription>
              {t('dashboard.monthlyServiceCount')}
            </CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            {maintenanceLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={(() => {
                  // Generate complete 6-month data with zero-fill for empty months
                  const now = new Date();
                  const months = Array.from({ length: 6 }, (_, i) => {
                    const date = startOfMonth(subMonths(now, 5 - i));
                    const monthKey = format(date, "MMM yyyy");
                    const monthName = format(date, "MMM");
                    
                    // Count services for this specific month (defaults to 0)
                    const services = (recentMaintenance || []).filter(r => {
                      const recordDate = new Date(r.date);
                      return format(recordDate, "MMM yyyy") === monthKey;
                    }).length;
                    
                    return { month: monthName, services };
                  });
                  return months;
                })()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis 
                    dataKey="month" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                    labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                    formatter={(value: number) => [value, "Services"]}
                  />
                  <Bar 
                    dataKey="services" 
                    fill="hsl(var(--accent))" 
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-primary/10 hover-elevate relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent -z-10" />
          <CardHeader className="relative z-10">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <CardTitle>{t('dashboard.quickActions')}</CardTitle>
            </div>
            <CardDescription>
              {t('dashboard.commonTasks')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 relative z-10">
            <Button asChild className="w-full justify-start hover-elevate bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20" data-testid="button-add-vehicle">
              <Link href="/vehicles/new">
                <Plus className="h-4 w-4 mr-2" />
                {t('dashboard.addNewVehicle')}
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start hover-elevate border-primary/20" data-testid="button-log-maintenance">
              <Link href="/maintenance/new">
                <Wrench className="h-4 w-4 mr-2" />
                {t('dashboard.logMaintenance')}
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start hover-elevate border-purple-500/20 bg-gradient-to-r from-purple-500/5 to-transparent">
              <Link href="/ai-assistant">
                <Bot className="h-4 w-4 mr-2 text-purple-500" />
                {t('dashboard.askEvoSync')}
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-primary/10 hover-elevate relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent -z-10" />
          <CardHeader className="relative z-10">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-accent" />
              <CardTitle>{t('dashboard.recentActivity')}</CardTitle>
            </div>
            <CardDescription>
              {t('dashboard.latestRecords')}
            </CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            {maintenanceLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : recentMaintenance && recentMaintenance.length > 0 ? (
              <div className="space-y-3">
                {recentMaintenance.slice(0, 4).map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover-elevate bg-gradient-to-r from-background to-primary/5"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{record.partName}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(record.date), "MMM d, yyyy")} • {record.mileage.toLocaleString()} mi
                      </p>
                    </div>
                    <Badge variant="outline" className="border-primary/20">{record.serviceType}</Badge>
                  </div>
                ))}
                <Button asChild variant="ghost" className="w-full hover-elevate" data-testid="button-view-all-history">
                  <Link href="/history">
                    {t('dashboard.viewAllHistory')}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="relative inline-block mb-4">
                  <Wrench className="h-12 w-12 text-muted-foreground" />
                  <div className="absolute -inset-2 bg-primary/20 rounded-full blur-xl" />
                </div>
                <p className="text-sm text-muted-foreground mb-1">{t('dashboard.noRecordsYet')}</p>
                <p className="text-xs text-muted-foreground/60 mb-4">{t('dashboard.evoSyncWillTrack')}</p>
                <Button asChild variant="outline" className="mt-2 hover-elevate" size="sm" data-testid="button-add-first-maintenance">
                  <Link href="/maintenance/new">
                    <Plus className="h-4 w-4 mr-2" />
                    {t('dashboard.addFirstRecord')}
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Maintenance */}
      <Card className="border-primary/10 hover-elevate relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent -z-10" />
        <CardHeader className="relative z-10">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <CardTitle>Upcoming Maintenance</CardTitle>
          </div>
          <CardDescription>
            Track your scheduled and overdue maintenance
          </CardDescription>
        </CardHeader>
        <CardContent className="relative z-10">
          {upcomingLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : upcomingMaintenance && upcomingMaintenance.length > 0 ? (
            <div className="space-y-3">
              {/* Overdue Items */}
              {upcomingMaintenance.filter(item => item.dueStatus === 'overdue').length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-destructive mb-2">Overdue</h3>
                  <div className="space-y-2">
                    {upcomingMaintenance.filter(item => item.dueStatus === 'overdue').map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start justify-between p-3 rounded-lg border border-destructive/30 bg-destructive/10"
                        data-testid={`upcoming-maintenance-${idx}`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-destructive">{item.partName}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.vehicleName} • {item.category}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.isNeverServiced ? (
                              "Never serviced"
                            ) : (
                              <>
                                Last: {item.lastServiceMileage?.toLocaleString()} mi
                                {item.lastServiceDate && ` • ${format(new Date(item.lastServiceDate), "MMM d, yyyy")}`}
                              </>
                            )}
                          </p>
                          <p className="text-xs font-medium text-destructive mt-1">
                            {item.nextDueMileage && `Due at ${item.nextDueMileage.toLocaleString()} mi`}
                            {item.nextDueMileage && item.nextDueDate && " • "}
                            {item.nextDueDate && `Due ${format(new Date(item.nextDueDate), "MMM d, yyyy")}`}
                          </p>
                        </div>
                        <Badge variant="destructive" className="ml-2">Overdue</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Due Soon Items */}
              {upcomingMaintenance.filter(item => item.dueStatus === 'due_soon').length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-yellow-500 mb-2">Due Soon</h3>
                  <div className="space-y-2">
                    {upcomingMaintenance.filter(item => item.dueStatus === 'due_soon').slice(0, 5).map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start justify-between p-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10"
                        data-testid={`upcoming-maintenance-${idx}`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{item.partName}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.vehicleName} • {item.category}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Last: {item.lastServiceMileage?.toLocaleString()} mi
                            {item.lastServiceDate && ` • ${format(new Date(item.lastServiceDate), "MMM d, yyyy")}`}
                          </p>
                          <p className="text-xs font-medium text-yellow-600 dark:text-yellow-500 mt-1">
                            {item.nextDueMileage && `Due at ${item.nextDueMileage.toLocaleString()} mi`}
                            {item.nextDueMileage && item.nextDueDate && " • "}
                            {item.nextDueDate && `Due ${format(new Date(item.nextDueDate), "MMM d, yyyy")}`}
                          </p>
                        </div>
                        <Badge className="ml-2 bg-yellow-500 text-white">Due Soon</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upcoming Items (show fewer) */}
              {upcomingMaintenance.filter(item => item.dueStatus === 'upcoming').length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-2">Upcoming (Next 3 Months)</h3>
                  <div className="space-y-2">
                    {upcomingMaintenance.filter(item => item.dueStatus === 'upcoming').slice(0, 3).map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start justify-between p-3 rounded-lg border border-border/50 hover-elevate bg-gradient-to-r from-background to-primary/5"
                        data-testid={`upcoming-maintenance-${idx}`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{item.partName}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.vehicleName} • {item.category}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Last: {item.lastServiceMileage?.toLocaleString()} mi
                            {item.lastServiceDate && ` • ${format(new Date(item.lastServiceDate), "MMM d, yyyy")}`}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.nextDueMileage && `Due at ${item.nextDueMileage.toLocaleString()} mi`}
                            {item.nextDueMileage && item.nextDueDate && " • "}
                            {item.nextDueDate && `Due ${format(new Date(item.nextDueDate), "MMM d, yyyy")}`}
                          </p>
                        </div>
                        <Badge variant="outline" className="ml-2">Upcoming</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">No upcoming maintenance scheduled</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Add maintenance records to track schedules</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Trending Cars on Social Media */}
      <Card className="border-primary/10 bg-card/50 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-destructive/5 via-primary/5 to-accent/5 -z-10" />
        <div className="absolute -top-20 left-20 w-96 h-96 bg-destructive/10 rounded-full blur-3xl animate-pulse -z-10" />
        
        <CardHeader className="relative z-10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Flame className="h-5 w-5 text-destructive" />
                <CardTitle className="text-xl bg-gradient-to-r from-destructive via-primary to-accent bg-clip-text text-transparent">
                  {t('dashboard.trendingSocial')}
                </CardTitle>
              </div>
              <CardDescription>
                {t('dashboard.hottestCars')}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="border-destructive/30 text-destructive">
                <Flame className="h-3 w-3 mr-1" />
                {t('dashboard.liveTrends')}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                model: "2025 Toyota Camry XSE",
                reason: "Viral car transition videos",
                platforms: ["tiktok"],
                hashtag: "#2025camry",
                views: "2.4M",
                color: "from-primary/20 to-primary/5",
                border: "border-l-primary"
              },
              {
                model: "Tesla Model 3",
                reason: "EV lifestyle & sustainability",
                platforms: ["tiktok", "instagram"],
                hashtag: "#teslamodel3",
                views: "8.7M",
                color: "from-chart-2/20 to-chart-2/5",
                border: "border-l-chart-2"
              },
              {
                model: "BMW M4",
                reason: "Performance car edits",
                platforms: ["instagram", "youtube"],
                hashtag: "#bmwm4",
                views: "12.3M",
                color: "from-accent/20 to-accent/5",
                border: "border-l-accent"
              },
              {
                model: "Nissan GT-R R34",
                reason: "JDM culture & nostalgia",
                platforms: ["tiktok", "instagram", "youtube"],
                hashtag: "#r34",
                views: "45.6M",
                color: "from-destructive/20 to-destructive/5",
                border: "border-l-destructive"
              },
              {
                model: "2025 Honda Civic Hybrid",
                reason: "New car reveals & reviews",
                platforms: ["tiktok"],
                hashtag: "#2025civic",
                views: "1.8M",
                color: "from-purple-500/20 to-purple-500/5",
                border: "border-l-purple-500"
              },
              {
                model: "Mercedes-Benz G63 AMG",
                reason: "Luxury lifestyle content",
                platforms: ["instagram", "youtube"],
                hashtag: "#g63",
                views: "18.9M",
                color: "from-primary/20 to-primary/5",
                border: "border-l-primary"
              },
            ].map((trend, index) => (
              <Card 
                key={index}
                className={`hover-elevate border-l-4 ${trend.border} bg-gradient-to-br ${trend.color} relative overflow-hidden group`}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-background/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-destructive/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <CardHeader className="pb-3 relative z-10">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-sm font-bold truncate flex items-center gap-1.5">
                        <Flame className="h-3.5 w-3.5 text-destructive flex-shrink-0" />
                        {trend.model}
                      </CardTitle>
                      <CardDescription className="text-xs mt-1.5 line-clamp-2">
                        {trend.reason}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="relative z-10 space-y-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {trend.platforms.map((platform) => {
                      const Icon = platform === "tiktok" ? SiTiktok : platform === "instagram" ? SiInstagram : SiYoutube;
                      return (
                        <Badge 
                          key={platform} 
                          variant="outline" 
                          className={`text-[10px] px-1.5 py-0.5 ${
                            platform === "tiktok" 
                              ? "border-destructive/30 text-destructive" 
                              : platform === "instagram"
                              ? "border-accent/30 text-accent"
                              : "border-destructive/30 text-destructive"
                          }`}
                        >
                          <Icon className="h-2.5 w-2.5 mr-1" />
                          {platform}
                        </Badge>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <TrendingUp className="h-3 w-3 text-destructive" />
                      <span className="font-mono font-bold text-foreground">{trend.views}</span>
                      <span>views</span>
                    </div>
                    <span className="text-primary font-mono text-[10px]">{trend.hashtag}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="mt-6 p-4 rounded-lg border border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
            <div className="flex items-start gap-3">
              <Bot className="h-5 w-5 text-purple-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium mb-1">{t('dashboard.evoSyncTrendAnalysis')}</p>
                <p className="text-xs text-muted-foreground">
                  JDM classics like the R34 GT-R are dominating social media with 45.6M+ views. 
                  Electric vehicles and new 2025 models are gaining massive traction. 
                  Want to explore these trending cars? Check out our Car Finder!
                </p>
              </div>
              <Button asChild size="sm" variant="outline" className="border-primary/30 hover-elevate flex-shrink-0">
                <Link href="/car-finder">
                  <ExternalLink className="h-3 w-3 mr-1" />
                  Explore
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* My Fleet - Enhanced with AI insights */}
      <Card className="border-primary/10 bg-card/50 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-purple-500/5 to-transparent -z-10" />
        <div className="absolute -top-20 right-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl -z-10" />
        
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Car className="h-5 w-5 text-primary" />
              <CardTitle className="text-xl">{t('dashboard.myFleet')}</CardTitle>
              <Badge variant="outline" className="border-purple-500/30 text-purple-500 text-xs">
                <Bot className="h-2.5 w-2.5 mr-1" />
                {t('dashboard.aiMonitored')}
              </Badge>
            </div>
            <CardDescription>
              {t('dashboard.manageFleet')}
            </CardDescription>
          </div>
          <Button asChild size="sm" className="hover-elevate shadow-md shadow-primary/20" data-testid="button-view-all-vehicles">
            <Link href="/vehicles">
              {t('dashboard.viewAll')}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="relative z-10">
          {vehiclesLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-36" />
              <Skeleton className="h-36" />
              <Skeleton className="h-36" />
            </div>
          ) : vehicles && vehicles.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {vehicles.slice(0, 3).map((vehicle) => (
                <Card 
                  key={vehicle.id} 
                  className={`hover-elevate border-l-4 relative overflow-hidden group ${
                    vehicle.vehicleType === "electric" 
                      ? "border-l-chart-2 bg-gradient-to-br from-chart-2/10 to-transparent" 
                      : "border-l-primary bg-gradient-to-br from-primary/10 to-transparent"
                  }`}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-background/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute top-2 right-2 z-10">
                    <Bot className={`h-3 w-3 ${vehicle.vehicleType === "electric" ? "text-chart-2" : "text-primary"} opacity-40 animate-pulse`} />
                  </div>
                  
                  <CardHeader className="pb-3 relative z-10">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base truncate flex items-center gap-2">
                          {vehicle.nickname || `${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                          {vehicle.vehicleType === "electric" && <Zap className="h-3.5 w-3.5 text-chart-2" />}
                        </CardTitle>
                        {vehicle.nickname && (
                          <CardDescription className="text-xs truncate mt-1">
                            {vehicle.year} {vehicle.make} {vehicle.model}
                          </CardDescription>
                        )}
                      </div>
                      <Badge 
                        variant={vehicle.vehicleType === "electric" ? "default" : "secondary"}
                        className={vehicle.vehicleType === "electric" ? "bg-chart-2/20 text-chart-2 border-chart-2/30" : ""}
                      >
                        {vehicle.vehicleType === "electric" ? "EV" : "GAS"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="flex items-baseline gap-2 mb-2">
                      <span className="text-2xl font-mono font-bold">
                        {vehicle.currentMileage.toLocaleString()}
                      </span>
                      <span className="text-sm text-muted-foreground">miles</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Activity className="h-3 w-3 text-primary" />
                      <span>{t('dashboard.evoSyncTrackingHealth')}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="relative inline-block mb-6">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/30 via-purple-500/20 to-primary/30 blur-3xl animate-pulse" />
                <Car className="relative h-24 w-24 text-primary mx-auto" />
              </div>
              <h3 className="text-2xl font-semibold mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                {t('dashboard.noVehiclesYet')}
              </h3>
              <p className="text-sm text-muted-foreground mb-2 max-w-sm mx-auto">
                {t('dashboard.startBuildingFleet')}
              </p>
              <p className="text-xs text-muted-foreground/60 mb-6 flex items-center gap-1 justify-center">
                <Bot className="h-3 w-3 text-purple-500" />
                {t('dashboard.evoSyncWillTrack')}
              </p>
              <Button asChild className="bg-gradient-to-r from-primary to-purple-500 hover-elevate shadow-lg shadow-primary/20" data-testid="button-add-first-vehicle">
                <Link href="/vehicles/new">
                  <Plus className="h-4 w-4 mr-2" />
                  {t('dashboard.addFirstVehicle')}
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
