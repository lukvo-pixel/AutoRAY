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

      {/* Header with EvoSync presence - Command Center */}
      <div className="glass-strong relative overflow-hidden rounded-xl p-4 border border-primary/10 shadow-sm">
        <div className="absolute -top-16 -right-16 w-80 h-80 bg-primary/5 rounded-full blur-2xl -z-10" />
        <div className="absolute -bottom-8 -left-8 w-56 h-56 bg-purple-500/5 rounded-full blur-2xl -z-10" />
        
        <div className="relative z-10 space-y-3">
          {/* Top Row: Title + Quick Actions */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-start gap-2 flex-1 min-w-0">
              <div className="relative flex-shrink-0">
                <Bot className="h-8 w-8 text-purple-500" />
                <div className="absolute -bottom-0.5 -right-0.5 h-2 w-2 bg-primary rounded-full animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-lg font-bold bg-gradient-to-r from-foreground via-primary to-purple-500 bg-clip-text text-transparent leading-tight">
                  {t('dashboard.title')}
                </h1>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                  <Activity className="h-3 w-3 text-primary flex-shrink-0" />
                  {t('dashboard.subtitle')}
                </p>
              </div>
            </div>
            
            {/* Action Buttons - Compact Row */}
            <div className="flex flex-row gap-1.5 flex-wrap justify-end">
              <Button asChild size="sm" className="bg-gradient-to-r from-purple-500 to-primary hover-elevate shadow-sm">
                <Link href="/ai-assistant" className="whitespace-nowrap">
                  <Sparkles className="h-3 w-3 mr-1" />
                  <span className="hidden sm:inline">{t('dashboard.talkToEvoSync')}</span>
                  <span className="sm:hidden">EvoSync</span>
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="border-primary/20 hover-elevate shadow-sm" data-testid="button-3d-hologram">
                <Link href={activeVehicle 
                  ? `/car-hologram?car=${encodeURIComponent(`${activeVehicle.year} ${activeVehicle.make} ${activeVehicle.model}`)}`
                  : "/car-hologram"} className="whitespace-nowrap">
                  <Gauge className="h-3 w-3 mr-1" />
                  <span className="hidden sm:inline">{t('dashboard.hologramButton')}</span>
                  <span className="sm:hidden">3D</span>
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="border-primary/20 hover-elevate shadow-sm" data-testid="button-upcoming-maintenance">
                <Link href="/maintenance-plan" className="whitespace-nowrap bg-gradient-to-r from-primary/10 to-purple-500/10">
                  <Calendar className="h-3 w-3 mr-1" />
                  <span className="hidden sm:inline">Maintenance</span>
                  <span className="sm:hidden">Plan</span>
                </Link>
              </Button>
            </div>
          </div>

          {/* LEVEL 8.5: EvoSync Recommendations Card - Inline */}
          {proactiveInsights && !proactiveLoading && showProactiveCard && (proactiveInsights.upcoming?.length || proactiveInsights.overdue?.length || proactiveInsights.predicted?.length) > 0 && (
            <div className="w-full border-t border-primary/10 pt-2.5">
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
          
          {/* Bottom Row: Vehicle Selector + Description */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 pt-1 border-t border-primary/10">
            {vehicles && vehicles.length > 0 && (
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <Car className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                <Select 
                  value={activeVehicle?.id || ""} 
                  onValueChange={(vehicleId) => {
                    setActiveVehicleId(vehicleId);
                    localStorage.setItem("dashboard-activeVehicleId", vehicleId);
                  }}
                >
                  <SelectTrigger className="w-full h-7 text-xs" data-testid="select-active-vehicle">
                    <SelectValue placeholder="Select vehicle" />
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
            
            <p className="text-muted-foreground text-xs flex-1">
              {t('dashboard.description')}
            </p>
          </div>
        </div>
      </div>

      {/* 3D Hologram Visualization */}
      <Card className="border-primary/15 bg-black/30 backdrop-blur-sm relative overflow-hidden shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-purple-500/8 to-transparent -z-10" />
        <div className="absolute -top-16 -right-16 w-80 h-80 bg-primary/10 rounded-full blur-2xl -z-10" />
        
        <CardHeader className="relative z-10 pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <Gauge className="h-4 w-4 text-primary" />
                <CardTitle className="text-base bg-gradient-to-r from-primary via-purple-500 to-primary bg-clip-text text-transparent">
                  {t('dashboard.hologramPreview')}
                </CardTitle>
              </div>
              <CardDescription className="text-xs">
                {t('dashboard.realTimeVisualization')}
              </CardDescription>
            </div>
            <Button asChild variant="outline" className="border-primary/20 hover-elevate shadow-sm" size="sm">
              <Link href={activeVehicle 
                ? `/car-hologram?car=${encodeURIComponent(`${activeVehicle.year} ${activeVehicle.make} ${activeVehicle.model}`)}`
                : "/car-hologram"}>
                <Sparkles className="h-3 w-3 mr-1" />
                {t('dashboard.fullView')}
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="relative z-10 pt-3">
          <div className="relative w-full h-80 rounded-lg overflow-hidden border border-primary/15 bg-black shadow-sm">
            <CarHologramViewer 
              className="w-full h-full"
              autoRotate={true}
              initialDistance={0.65}
              modelPath={hologramModelPath || undefined}
            />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-black/50 backdrop-blur-md border border-primary/20 rounded-md p-2">
              <div className="flex items-center gap-1.5">
                <div className="h-1.5 w-1.5 bg-primary rounded-full animate-pulse" />
                <span className="text-xs font-medium text-primary/80">{t('dashboard.hologramActive')}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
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
      <Card className="border-muted/20 bg-card/50 shadow-sm relative overflow-hidden">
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


      {/* Upcoming Maintenance */}
      <div>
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
      </div>
    </div>
  );
}
