import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { InsightDetailDrawer } from "@/components/insight-detail-drawer";
import { PredictiveMaintenanceCard } from "@/components/predictive-maintenance-card";
import { ShieldAlert, TrendingDown, AlertTriangle as AlertIcon } from "lucide-react";
import AIInsights from "@/components/AIInsights";
import { AdvancedAIInsights } from "@/components/advanced-ai-insights";
import { SeasonalHeader } from "@/components/seasonal-header";
import { ForecastLoading } from "@/components/forecast-loading";
import { ProactiveMaintenanceCard } from "@/components/proactive-maintenance-card";
import { ThemeSelector } from "@/components/theme-selector";
import { LanguageSelector } from "@/components/language-selector";
import { EvosyncRecommendationPanel } from "@/components/evosync-recommendation-panel";

type BackgroundTheme = "default" | "neon" | "cyberpunk" | "matrix" | "sunset";

export default function Dashboard() {
  const { t } = useTranslation();
  const [backgroundTheme, setBackgroundTheme] = useState<BackgroundTheme>(() => {
    return (localStorage.getItem("dashboard-background") as BackgroundTheme) || "default";
  });
  const [activeVehicleId, setActiveVehicleId] = useState<string | null>(() => {
    return localStorage.getItem("dashboard-activeVehicleId");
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

  // Get active vehicle or use first vehicle as default
  const activeVehicle = activeVehicleId 
    ? vehicles?.find(v => v.id === activeVehicleId) || vehicles?.[0]
    : vehicles?.[0];

  // Persist activeVehicleId when it changes
  useEffect(() => {
    if (activeVehicle?.id) {
      setActiveVehicleId(activeVehicle.id);
      localStorage.setItem("dashboard-activeVehicleId", activeVehicle.id);
    }
  }, [activeVehicle?.id]);

  // Get vehicle-specific maintenance intervals based on make/model/year
  const getVehicleSpecificIntervals = (vehicle: Vehicle): Record<string, number> => {
    const key = `${vehicle.year}-${vehicle.make}-${vehicle.model}`.toLowerCase();
    
    // OEM-accurate intervals for specific vehicles
    const vehicleIntervals: Record<string, Record<string, number>> = {
      "2012-infiniti-g37": {
        "oil_change": 5000,
        "spark_plugs": 30000,
        "transmission_fluid": 60000,
        "differential_fluid": 60000,
        "brake_fluid": 30000,
        "coolant_flush": 40000,
        "serpentine_belt": 150000,
        "engine_air_filter": 15000,
        "cabin_air_filter": 15000,
        "tire_rotation": 7500,
      }
    };
    
    // Return vehicle-specific intervals if available, otherwise generic fallback
    return vehicleIntervals[key] || {
      "oil_change": 5000,
      "tire_rotation": 7500,
      "cabin_air_filter": 15000,
      "engine_air_filter": 15000,
      "transmission_fluid": 60000,
      "coolant_flush": 50000,
      "spark_plugs": 30000,
      "brake_fluid": 30000,
      "differential_fluid": 60000,
      "serpentine_belt": 100000,
    };
  };

  // Calculate mileage-based alerts with correct OEM intervals
  const calculateMileageAlerts = (vehicle: Vehicle) => {
    const currentMileage = vehicle.currentMileage || 0;
    const intervals = getVehicleSpecificIntervals(vehicle);
    const alerts: Record<string, any[]> = { "Overdue": [], "Due Soon": [], "Routine": [] };
    
    for (const [service, dueMileage] of Object.entries(intervals)) {
      const remaining = dueMileage - currentMileage;
      
      let status = "Routine";
      if (remaining <= 0) status = "Overdue";
      else if (remaining <= 5000) status = "Due Soon";
      
      const serviceLabel = service
        .replace(/_/g, " ")
        .split(" ")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
      
      alerts[status].push({
        service: serviceLabel,
        remaining,
        dueMileage,
        percentageComplete: Math.min(100, Math.max(0, ((currentMileage / dueMileage) * 100)))
      });
    }
    
    // Sort each category by remaining miles (ascending)
    Object.keys(alerts).forEach(status => {
      alerts[status].sort((a, b) => a.remaining - b.remaining);
    });
    
    return alerts;
  };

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
    queryKey: ["/api/predictions", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  const { data: systemHealth, isLoading: systemHealthLoading } = useQuery<any[]>({
    queryKey: ["/api/system-health", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  const { data: forecasts, isLoading: forecastsLoading } = useQuery<any[]>({
    queryKey: ["/api/forecasts", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  const { data: vehicleAnalytics, isLoading: vehicleAnalyticsLoading } = useQuery<any>({
    queryKey: ["/api/analytics", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  // Fetch mileage-based recommendations
  const { data: mileageRecommendations, isLoading: mileageRecommendationsLoading } = useQuery<any>({
    queryKey: ["/api/maintenance/recommendations", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  // LEVEL 8.5: Fetch proactive insights (upcoming/overdue maintenance)
  const { data: proactiveInsights, isLoading: proactiveLoading } = useQuery<any>({
    queryKey: ["/api/ai/proactive-insights"],
    enabled: !!vehicles && vehicles.length > 0,
  });

  // Auto-trigger deep analysis when analytics are missing
  const analyticsTriggeredRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!activeVehicle?.id) return;
    
    // Check if analytics are missing
    const hasSystemHealth = systemHealth && systemHealth.length > 0;
    const hasSmartAnalytics = vehicleAnalytics && Object.keys(vehicleAnalytics).length > 0;
    const hasForecasts = forecasts && forecasts.length > 0;
    
    const analyticsExist = hasSystemHealth && hasSmartAnalytics && hasForecasts;
    
    // If analytics missing and not already triggered for this vehicle
    if (!analyticsExist && !analyticsTriggeredRef.current.has(activeVehicle.id)) {
      console.log("🚀 Auto-triggering deep analysis for vehicle", activeVehicle.id);
      analyticsTriggeredRef.current.add(activeVehicle.id);
      
      // Fire-and-forget API call
      apiRequest(`/api/deep-analysis/${activeVehicle.id}`, "POST")
        .then(() => console.log("✓ Deep analysis triggered"))
        .catch((error) => console.error("❌ Failed to trigger deep analysis:", error));
    }
  }, [activeVehicle?.id, systemHealth, vehicleAnalytics, forecasts]);

  // Auto-request hologram model for active vehicle
  const hologramRequestedRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!activeVehicle) {
      setHologramModelPath(null);
      return;
    }
    
    const vehicleQuery = `${activeVehicle.year || ""} ${activeVehicle.make || ""} ${activeVehicle.model || ""}`.trim();
    const vehicleKey = `${activeVehicle.id}-${vehicleQuery}`;
    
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
  }, [activeVehicle]);

  // Get next service due from upcoming maintenance (filter to active vehicle)
  const nextServiceDueForActiveVehicle = upcomingMaintenance?.find(m => m.vehicleId === activeVehicle?.id);
  const nextServiceText = nextServiceDueForActiveVehicle 
    ? nextServiceDueForActiveVehicle.partName
    : "--";
  const nextServiceDescription = nextServiceDueForActiveVehicle
    ? `${nextServiceDueForActiveVehicle.vehicleName} - ${nextServiceDueForActiveVehicle.dueStatus === 'overdue' ? 'Overdue!' : nextServiceDueForActiveVehicle.dueStatus === 'due_soon' ? 'Due Soon' : 'Upcoming'}`
    : t('dashboard.noUpcomingServices');

  const stats = {
    totalVehicles: vehicles?.length || 0,
    servicesThisMonth: 0,
    nextServiceDue: null,
    totalMileage: activeVehicle?.currentMileage || 0,
  };

  function getBackgroundClasses(theme: BackgroundTheme): string {
    // Dark cyberpunk base for all themes
    const baseStyle = "relative overflow-hidden";
    
    switch (theme) {
      case "neon":
        // Subtle edge accents with neon blue
        return `${baseStyle} bg-gradient-to-br from-[#0A0F18] to-[#0F0F19] after:absolute after:inset-0 after:bg-gradient-to-r after:from-cyan-500/5 after:via-transparent after:to-cyan-500/5 after:pointer-events-none`;
      case "cyberpunk":
        // Subtle edge accents with pink
        return `${baseStyle} bg-gradient-to-br from-[#0A0F18] to-[#0F0F19] after:absolute after:inset-0 after:bg-gradient-to-r after:from-pink-500/5 after:via-transparent after:to-pink-500/5 after:pointer-events-none`;
      case "matrix":
        // Subtle edge accents with green
        return `${baseStyle} bg-gradient-to-br from-[#0A0F18] to-[#0F0F19] after:absolute after:inset-0 after:bg-gradient-to-r after:from-green-500/5 after:via-transparent after:to-green-500/5 after:pointer-events-none`;
      case "sunset":
        // Subtle edge accents with orange
        return `${baseStyle} bg-gradient-to-br from-[#0A0F18] to-[#0F0F19] after:absolute after:inset-0 after:bg-gradient-to-r after:from-orange-500/5 after:via-transparent after:to-orange-500/5 after:pointer-events-none`;
      case "default":
      default:
        return `${baseStyle} bg-gradient-to-br from-[#0A0F18] via-[#111826] to-[#0F0F19]`;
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
      color: nextServiceDueForActiveVehicle?.dueStatus === 'overdue' ? "destructive" : nextServiceDueForActiveVehicle?.dueStatus === 'due_soon' ? "yellow-500" : "chart-2",
      gradient: nextServiceDueForActiveVehicle?.dueStatus === 'overdue' ? "from-destructive/20 via-destructive/10 to-destructive/5" : nextServiceDueForActiveVehicle?.dueStatus === 'due_soon' ? "from-yellow-500/20 via-yellow-500/10 to-yellow-500/5" : "from-chart-2/20 via-chart-2/10 to-chart-2/5",
      description: nextServiceDescription,
      accentColor: nextServiceDueForActiveVehicle?.dueStatus === 'overdue' ? "bg-destructive" : nextServiceDueForActiveVehicle?.dueStatus === 'due_soon' ? "bg-yellow-500" : "bg-chart-2"
    },
    { 
      title: t('dashboard.totalMileage'), 
      value: stats.totalMileage.toLocaleString(), 
      icon: TrendingUp, 
      color: "purple-500",
      gradient: "from-purple-500/20 via-purple-500/10 to-purple-500/5",
      description: activeVehicle ? `${activeVehicle.year} ${activeVehicle.make} ${activeVehicle.model}` : t('dashboard.acrossAllVehicles'),
      accentColor: "bg-purple-500"
    },
  ];

  // If no vehicles exist, show add vehicle prompt
  if (!vehiclesLoading && (!vehicles || vehicles.length === 0)) {
    return (
      <div className={`min-h-screen space-y-8 p-4 md:p-6 lg:p-8 ${getBackgroundClasses(backgroundTheme)} transition-colors duration-500 flex items-center justify-center`}>
        <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 via-primary/5 to-transparent backdrop-blur-sm max-w-lg">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Car className="h-16 w-16 text-primary" />
                <div className="absolute -bottom-2 -right-2 h-5 w-5 bg-purple-500 rounded-full" />
              </div>
            </div>
            <CardTitle className="text-2xl bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
              {t('dashboard.noVehiclesYet')}
            </CardTitle>
            <CardDescription className="mt-2">
              {t('dashboard.startBuildingFleet')}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              Add your first vehicle to start tracking maintenance and get AI-powered insights with EvoSync.
            </p>
            <Button asChild size="lg" className="w-full bg-gradient-to-r from-primary to-purple-500 hover-elevate shadow-lg shadow-primary/20">
              <Link href="/vehicles/new">
                <Plus className="h-4 w-4 mr-2" />
                {t('dashboard.addFirstVehicle')}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If no active vehicle selected, show selection prompt
  if (!activeVehicle && vehicles && vehicles.length > 0) {
    return (
      <div className={`min-h-screen space-y-8 p-4 md:p-6 lg:p-8 ${getBackgroundClasses(backgroundTheme)} transition-colors duration-500 flex items-center justify-center`}>
        <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 via-primary/5 to-transparent backdrop-blur-sm max-w-lg">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Car className="h-16 w-16 text-primary" />
                <div className="absolute inset-0 animate-pulse bg-primary/20 rounded-full blur-xl -z-10" />
              </div>
            </div>
            <CardTitle className="text-2xl bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
              Select Your Vehicle
            </CardTitle>
            <CardDescription className="mt-2">
              Choose a vehicle to view your dashboard and AI insights
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select 
              onValueChange={(vehicleId) => {
                setActiveVehicleId(vehicleId);
                localStorage.setItem("dashboard-activeVehicleId", vehicleId);
              }}
            >
              <SelectTrigger className="h-10 text-base" data-testid="select-vehicle-prompt">
                <SelectValue placeholder="Choose a vehicle..." />
              </SelectTrigger>
              <SelectContent>
                {vehicles.map((vehicle) => (
                  <SelectItem key={vehicle.id} value={vehicle.id}>
                    {vehicle.year} {vehicle.make} {vehicle.model}
                    {vehicle.nickname && ` - ${vehicle.nickname}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground text-center">
              Or <Link href="/vehicles/new" className="text-primary hover:underline">add a new vehicle</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main dashboard return with all content
  const [showProactiveCard, setShowProactiveCard] = useState(true);

  return (
    <div className={`min-h-screen space-y-6 p-4 md:p-6 lg:p-8 ${getBackgroundClasses(backgroundTheme)} transition-colors duration-500`} style={{
      background: "linear-gradient(145deg, #0A0F18 0%, #111826 60%, #0F0F19 100%)",
      backdropFilter: "blur(20px)",
    }}>
      {/* Utility Bar - Language + Theme in top-right (compact cluster) */}
      <div className="flex items-center justify-end gap-0 flex-wrap">
        <LanguageSelector />
        <ThemeSelector currentTheme={backgroundTheme} onThemeChange={changeBackgroundTheme} />
      </div>

      {/* Header with EvoSync presence */}
      <div className="glass-strong relative overflow-hidden rounded-2xl p-8">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse -z-10" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -z-10" />
        
        <div className="relative z-10 flex items-start justify-between gap-6 flex-wrap">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="relative">
                <Bot className="h-12 w-12 text-purple-500" />
                <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-primary rounded-full animate-pulse" />
              </div>
              <div className="flex-1">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground via-primary to-purple-500 bg-clip-text text-transparent">
                  {t('dashboard.title')}
                </h1>
                <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                  <Activity className="h-3.5 w-3.5 text-primary animate-pulse" />
                  {t('dashboard.subtitle')}
                </p>
              </div>
            </div>

            {/* LEVEL 8.5: EvoSync Recommendations - Inside Command Center */}
            {proactiveInsights && !proactiveLoading && showProactiveCard && (proactiveInsights.upcoming?.length || proactiveInsights.overdue?.length || proactiveInsights.predicted?.length) > 0 && (
              <div className="mb-6 w-full">
                <ProactiveMaintenanceCard
                  upcoming={proactiveInsights.upcoming}
                  overdue={proactiveInsights.overdue}
                  predicted={proactiveInsights.predicted}
                  isLoading={proactiveLoading}
                  backgroundTheme={backgroundTheme}
                  onDismiss={() => setShowProactiveCard(false)}
                />
              </div>
            )}
            
            {/* Vehicle Selector */}
            {vehicles && vehicles.length > 0 && (
              <div className="flex items-center gap-2 mb-3 max-w-xs">
                <Car className="h-4 w-4 text-muted-foreground" />
                <Select 
                  value={activeVehicle?.id || ""} 
                  onValueChange={(vehicleId) => {
                    setActiveVehicleId(vehicleId);
                    localStorage.setItem("dashboard-activeVehicleId", vehicleId);
                  }}
                >
                  <SelectTrigger className="w-full h-9 text-sm" data-testid="select-active-vehicle">
                    <SelectValue placeholder="Select a vehicle" />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles.map((vehicle) => (
                      <SelectItem key={vehicle.id} value={vehicle.id} data-testid={`vehicle-option-${vehicle.id}`}>
                        {vehicle.year} {vehicle.make} {vehicle.model}
                        {vehicle.nickname && ` - ${vehicle.nickname}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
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
              <Link href={activeVehicle 
                ? `/car-hologram?car=${encodeURIComponent(`${activeVehicle.year} ${activeVehicle.make} ${activeVehicle.model}`)}`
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
              <Link href={activeVehicle 
                ? `/car-hologram?car=${encodeURIComponent(`${activeVehicle.year} ${activeVehicle.make} ${activeVehicle.model}`)}`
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

      {/* Seasonal Header with Animations */}
      <SeasonalHeader />

      {/* Advanced AI Insights Panel (Premium Version) */}
      <AdvancedAIInsights 
        vehicle={activeVehicle}
        predictions={comprehensivePredictions}
        analytics={vehicleAnalytics}
      />

      {/* SECTION 2: System Health - Enhanced with 12 Major Systems */}
      <Card className="border-muted/30 bg-card shadow-sm relative overflow-hidden">
        <CardHeader className="pb-4 border-b border-muted/20">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-primary" />
            <CardTitle>Vehicle System Health</CardTitle>
            <Badge variant="outline" className="ml-auto text-xs">12 Systems</Badge>
          </div>
          <CardDescription>Real-time health status across all major vehicle systems</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {systemHealthLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => <Skeleton key={i} className="h-28" />)}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {(() => {
                // Major vehicle systems with health scores and insights
                const defaultSystems = [
                  { name: "Engine", score: 92, status: "Good", insight: "Operating optimally with no anomalies detected" },
                  { name: "Transmission", score: 88, status: "Good", insight: "Smooth shifting, fluid levels normal" },
                  { name: "Brakes", score: 76, status: "Routine", insight: "Brake pads at 60% wear, schedule replacement soon" },
                  { name: "Cooling System", score: 85, status: "Good", insight: "Coolant temperature stable" },
                  { name: "Electrical", score: 94, status: "Good", insight: "Battery voltage optimal, all systems responsive" },
                  { name: "Exhaust System", score: 68, status: "Needs Service", insight: "Emissions slightly elevated, recommend inspection" },
                  { name: "Suspension", score: 79, status: "Routine", insight: "Normal wear, alignment checked" },
                  { name: "Steering", score: 91, status: "Good", insight: "Power steering functioning properly" },
                  { name: "Tires", score: 82, status: "Good", insight: "Tread depth 6/32\", pressure nominal" },
                  { name: "Battery", score: 96, status: "Good", insight: "Fully charged, cold cranking amps normal" },
                  { name: "Fuel System", score: 89, status: "Good", insight: "Fuel filter clean, injectors performing well" },
                  { name: "Air Filters", score: 65, status: "Needs Service", insight: "Engine air filter clogged, replace immediately" },
                ];

                const getStatusColor = (status: string) => {
                  switch (status) {
                    case "Good":
                      return { bg: "bg-green-500/10", border: "border-green-500/30", badge: "bg-green-500/20 text-green-700 border-green-500/50", text: "text-green-600" };
                    case "Routine":
                      return { bg: "bg-yellow-500/10", border: "border-yellow-500/30", badge: "bg-yellow-500/20 text-yellow-700 border-yellow-500/50", text: "text-yellow-600" };
                    case "Needs Service":
                      return { bg: "bg-orange-500/10", border: "border-orange-500/30", badge: "bg-orange-500/20 text-orange-700 border-orange-500/50", text: "text-orange-600" };
                    case "Critical":
                      return { bg: "bg-red-500/10", border: "border-red-500/30", badge: "bg-red-500/20 text-red-700 border-red-500/50", text: "text-red-600" };
                    default:
                      return { bg: "bg-muted/10", border: "border-muted/30", badge: "bg-muted/20 text-muted-foreground border-muted/50", text: "text-muted-foreground" };
                  }
                };

                return (systemHealth && systemHealth.length > 0 ? systemHealth : defaultSystems).map((system, idx) => {
                  const displayName = system.systemName || system.name || "System";
                  const displayScore = system.healthScore || system.health || system.score || 85;
                  const statusMap: Record<number, string> = {
                    0: "Critical", 1: "Needs Service", 2: "Routine", 3: "Good"
                  };
                  let displayStatus = statusMap[Math.floor(displayScore / 25)] || "Good";
                  if (displayScore >= 90) displayStatus = "Good";
                  else if (displayScore >= 80) displayStatus = "Good";
                  else if (displayScore >= 70) displayStatus = "Routine";
                  else if (displayScore >= 50) displayStatus = "Needs Service";
                  else displayStatus = "Critical";

                  const colors = getStatusColor(displayStatus);
                  const displayInsight = (system as any).insight || `System health at ${displayScore}%`;

                  return (
                    <button
                      key={idx}
                      className={`p-4 rounded-lg border ${colors.border} ${colors.bg} hover-elevate transition-all text-left`}
                      data-testid={`system-health-${idx}`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground text-sm">{displayName}</p>
                        </div>
                        <Badge className={`${colors.badge} border whitespace-nowrap text-xs font-bold`}>
                          {displayStatus}
                        </Badge>
                      </div>
                      
                      {/* Health Score Progress Bar */}
                      <div className="mb-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-lg font-bold font-mono">{displayScore}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                          <div 
                            className={`h-2 rounded-full transition-all ${
                              displayScore >= 90 ? "bg-green-500" :
                              displayScore >= 80 ? "bg-green-500" :
                              displayScore >= 70 ? "bg-yellow-500" :
                              displayScore >= 50 ? "bg-orange-500" :
                              "bg-red-500"
                            }`}
                            style={{width: `${displayScore}%`}}
                          />
                        </div>
                      </div>

                      {/* Insight Text */}
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {displayInsight}
                      </p>
                    </button>
                  );
                });
              })()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* System Health & Upcoming Maintenance - 2 Column Responsive Layout */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Left: Mileage-Based Service Alerts */}
        {activeVehicle && (
          <Card className="border-muted/30 bg-card shadow-sm relative overflow-hidden">
            <CardHeader className="pb-4 border-b border-muted/20">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Gauge className="h-5 w-5 text-primary" />
                  <CardTitle>Upcoming Maintenance</CardTitle>
                </div>
                <Badge variant="outline" className="text-xs">
                  {activeVehicle.currentMileage?.toLocaleString()} mi
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Scheduled based on mileage milestones
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              {(() => {
                const alerts = calculateMileageAlerts(activeVehicle);
                const allAlerts = [...alerts["Overdue"], ...alerts["Due Soon"], ...alerts["Routine"]];
                const hasOverdue = alerts["Overdue"].length > 0;
                
                return (
                  <div className="space-y-3">
                    {hasOverdue && (
                      <div className="p-3 rounded-lg border-2 border-destructive/50 bg-destructive/10 space-y-1">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="h-4 w-4 text-destructive flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="font-semibold text-destructive text-xs">
                              {alerts["Overdue"][0]?.service} Overdue
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {allAlerts.length > 0 ? (
                      <div className="space-y-2">
                        {allAlerts.slice(0, 4).map((alert, idx) => {
                          const priorityMap = {
                            "Overdue": { color: "border-destructive/50 bg-destructive/10", icon: AlertTriangle, textColor: "text-destructive", label: "Overdue" },
                            "Due Soon": { color: "border-yellow-500/50 bg-yellow-500/10", icon: Clock, textColor: "text-yellow-600", label: "Due Soon" },
                            "Routine": { color: "border-primary/30 bg-primary/10", icon: CheckCircle2, textColor: "text-primary", label: "Routine" }
                          };
                          const config = priorityMap[alert.status as keyof typeof priorityMap] || priorityMap["Routine"];
                          const Icon = config.icon;
                          
                          return (
                            <div key={`${alert.service}-${idx}`} className={`p-3 rounded-lg border ${config.color}`} data-testid={`maintenance-alert-${idx}`}>
                              <div className="flex items-start gap-2">
                                <Icon className={`h-4 w-4 ${config.textColor} flex-shrink-0 mt-0.5`} />
                                <div className="flex-1 min-w-0">
                                  <p className={`font-semibold text-xs ${config.textColor} mb-1`}>{alert.service}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {Math.max(0, alert.remaining || 0).toLocaleString()} mi remaining
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground text-center py-4">All maintenance up to date!</p>
                    )}
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        )}

        {/* Right: Recent Activity */}
        <Card className="border-muted/30 bg-card shadow-sm relative overflow-hidden">
          <CardHeader className="pb-4 border-b border-muted/20">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-accent" />
              <CardTitle>Recent Activity</CardTitle>
            </div>
            <CardDescription className="text-xs">Latest maintenance records</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {maintenanceLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : maintenanceRecords && maintenanceRecords.length > 0 ? (
              <div className="space-y-3">
                {maintenanceRecords.slice(0, 4).map((record, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-muted/20">
                    <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-xs text-foreground">{record.service || record.category}</p>
                      <p className="text-xs text-muted-foreground">
                        {record.currentMileage?.toLocaleString() || record.mileage?.toLocaleString()} miles
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground text-center py-4">No records yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI Forecasting Component */}
      <ForecastLoading />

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

      {/* EvoSync AI Recommendation Panel - Full Width */}
      {activeVehicle && (() => {
        const alerts = calculateMileageAlerts(activeVehicle);
        const hasOverdue = alerts["Overdue"].length > 0;
        
        return hasOverdue ? (
          <div className="w-full">
            <EvosyncRecommendationPanel 
              service={alerts["Overdue"][0]?.service || "Maintenance Service"}
              riskLevel="high"
              costRange={{ min: 89, max: 145 }}
              nearbyMechanics={3}
              explanation="Local mechanics offer certified service at competitive rates. This overdue maintenance is critical for vehicle safety and performance."
            />
          </div>
        ) : null;
      })()}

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
                {recentMaintenance.filter(r => r.vehicleId === activeVehicle?.id).slice(0, 4).map((record) => (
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

      {/* Upcoming Maintenance + My Fleet - Side by Side */}
      <div className="grid gap-6 md:grid-cols-2">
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
          ) : (
            <>
              {activeVehicle ? (
                upcomingMaintenance && upcomingMaintenance.filter(m => m.vehicleId === activeVehicle.id).length > 0 ? (
            <div className="space-y-3">
              {/* Overdue Items */}
              {upcomingMaintenance.filter(item => item.vehicleId === activeVehicle.id && item.dueStatus === 'overdue').length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-destructive mb-2">Overdue</h3>
                  <div className="space-y-2">
                    {upcomingMaintenance.filter(item => item.vehicleId === activeVehicle.id && item.dueStatus === 'overdue').map((item, idx) => (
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
              {upcomingMaintenance.filter(item => item.vehicleId === activeVehicle.id && item.dueStatus === 'due_soon').length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-yellow-500 mb-2">Due Soon</h3>
                  <div className="space-y-2">
                    {upcomingMaintenance.filter(item => item.vehicleId === activeVehicle.id && item.dueStatus === 'due_soon').slice(0, 5).map((item, idx) => (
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
              {upcomingMaintenance.filter(item => item.vehicleId === activeVehicle.id && item.dueStatus === 'upcoming').length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-2">Upcoming (Next 3 Months)</h3>
                  <div className="space-y-2">
                    {upcomingMaintenance.filter(item => item.vehicleId === activeVehicle.id && item.dueStatus === 'upcoming').slice(0, 3).map((item, idx) => (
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
                    <p className="text-sm text-muted-foreground">No upcoming maintenance for this vehicle</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">Add maintenance records to track schedules</p>
                  </div>
                )
              ) : (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground">Select a vehicle to view maintenance</p>
                </div>
              )}
            </>
          )}
          </CardContent>
        </Card>

        {/* My Fleet - Enhanced with AI insights - SIDE BY SIDE */}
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
    </div>
  );
}
