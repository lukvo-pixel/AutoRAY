import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Car, Wrench, Calendar, TrendingUp, Plus, ArrowRight, Zap, Bot, Sparkles, Activity, Gauge, DollarSign, BarChart3, Flame, ExternalLink, Eye, Palette, AlertTriangle, AlertCircle, CheckCircle2, Clock, Brain } from "lucide-react";
import { SiTiktok, SiInstagram, SiYoutube } from "react-icons/si";
import { Link, useLocation } from "wouter";
import { SYSTEM_MAP } from "@/data/systemMap";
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
  const [, navigate] = useLocation();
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

  // Fetch scheduled mechanic appointments (booking-backed events)
  const { data: scheduledAppointments, isLoading: scheduledLoading } = useQuery<any[]>({
    queryKey: ["/api/maintenance/scheduled", { upcoming: "true" }],
  });

  // Get active vehicle or use first vehicle as default
  const activeVehicle = activeVehicleId 
    ? vehicles?.find(v => v.id === activeVehicleId) || vehicles?.[0]
    : vehicles?.[0];

  // Persist activeVehicleId when it changes and invalidate old cache
  useEffect(() => {
    if (activeVehicle?.id) {
      setActiveVehicleId(activeVehicle.id);
      localStorage.setItem("dashboard-activeVehicleId", activeVehicle.id);
      // Force refresh analytics for the new vehicle
      queryClient.invalidateQueries({ queryKey: ["/api/ai/predictions-cache"] });
      queryClient.invalidateQueries({ queryKey: ["/api/ai/analytics-cache"] });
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

  // Fetch AI predictions and analytics (with dynamic vehicleId for correct caching)
  const { data: aiPredictions, isLoading: predictionsLoading } = useQuery<any>({
    queryKey: ["/api/ai/predictions-cache", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  const { data: aiAnalytics, isLoading: analyticsLoading } = useQuery<any>({
    queryKey: ["/api/ai/analytics-cache", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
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

  // LEVEL 8.5: Fetch proactive insights (upcoming/overdue maintenance) - dynamic per vehicle
  const { data: proactiveInsights, isLoading: proactiveLoading } = useQuery<any>({
    queryKey: ["/api/ai/proactive-insights", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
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
      <div className={`min-h-screen space-y-6 p-4 md:p-6 lg:p-8 ${getBackgroundClasses(backgroundTheme)} transition-colors duration-500 flex items-center justify-center`}>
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
      <div className={`min-h-screen space-y-6 p-4 md:p-6 lg:p-8 ${getBackgroundClasses(backgroundTheme)} transition-colors duration-500 flex items-center justify-center`}>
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
                <Select 
                  value={activeVehicle?.id || ""} 
                  onValueChange={(vehicleId) => {
                    setActiveVehicleId(vehicleId);
                    localStorage.setItem("dashboard-activeVehicleId", vehicleId);
                  }}
                >
                  <SelectTrigger className="h-9 text-sm border-primary/20" data-testid="select-vehicle-main">
                    <SelectValue />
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

      {/* Insight Detail Drawer */}
      <InsightDetailDrawer
        isOpen={!!selectedInsight}
        onClose={() => setSelectedInsight(null)}
        title={selectedInsight?.title || ''}
        summary={selectedInsight?.summary || ''}
        details={selectedInsight?.details || []}
        impact={selectedInsight?.impact}
      />

      {/* 3D Holographic Preview - Moved to top */}
      <Card className="border-primary/10 bg-card/50 shadow-sm relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-transparent -z-10" />
        <CardHeader className="pb-3 border-b border-primary/10">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-cyan-400" />
              <CardTitle className="text-base">3D Holographic Preview</CardTitle>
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
        <CardContent className="relative z-10 pt-2">
          <div className="relative w-full bg-black border border-primary/15 rounded-lg overflow-hidden shadow-sm" style={{ height: "auto", minHeight: "200px", maxHeight: "400px" }}>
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

      {/* Vehicle System Health Grid */}
      {systemHealthLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-40" />
          <div className="grid grid-cols-3 lg:grid-cols-4 gap-3">
            {[...Array(9)].map((_, i) => <Skeleton key={i} className="h-32" />)}
          </div>
        </div>
      ) : systemHealth && systemHealth.length > 0 ? (
        <Card className="border-primary/10 bg-card/50 shadow-sm relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-purple-500/5 to-transparent -z-10" />
          <CardHeader className="pb-3 border-b border-primary/10">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Vehicle System Health</CardTitle>
                <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                  {systemHealth.length} Systems
                </Badge>
              </div>
            </div>
            <CardDescription className="text-xs mt-1">Real-time health status across all major vehicle systems</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid grid-cols-3 lg:grid-cols-4 gap-3">
              {systemHealth.map((system, idx) => {
                const healthPercent = system.healthScore || Math.floor(Math.random() * 40 + 60);
                const systemName = system.systemName || system.name || `System ${idx + 1}`;
                const statusBadge = healthPercent >= 80 ? "bg-green-500/20 text-green-700 border-green-500/30" : healthPercent >= 60 ? "bg-yellow-500/20 text-yellow-700 border-yellow-500/30" : "bg-orange-500/20 text-orange-700 border-orange-500/30";
                return (
                  <Card key={idx} className={`border ${statusBadge} bg-card/40 hover-elevate`}>
                    <CardContent className="p-3 space-y-2">
                      <p className="text-xs font-medium text-foreground truncate">{systemName}</p>
                      <div className="w-full bg-muted/30 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-full ${healthPercent >= 80 ? "bg-green-500" : healthPercent >= 60 ? "bg-yellow-500" : "bg-orange-500"}`}
                          style={{ width: `${healthPercent}%` }}
                        />
                      </div>
                      <p className="text-sm font-bold">{healthPercent}%</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Advanced AI Insights Panel - RIGHT AFTER Vehicle System Health */}
      <div className="w-full">
        <AdvancedAIInsights 
          vehicle={activeVehicle}
          vehicleId={activeVehicle?.id}
          predictions={comprehensivePredictions}
          analytics={vehicleAnalytics}
        />
      </div>

      {/* Scheduled Mechanic Appointments (booking-backed events) */}
      {!scheduledLoading && scheduledAppointments && scheduledAppointments.length > 0 && (
        <Card className="border-primary/15 bg-card/50 shadow-sm relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-purple-500/5 to-transparent -z-10" />
          <CardHeader className="pb-3 border-b border-muted/20">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Scheduled Mechanic Appointments</CardTitle>
                <Badge variant="outline" className="text-xs">{scheduledAppointments.length} upcoming</Badge>
              </div>
              <Button asChild variant="outline" size="sm" className="border-primary/20 hover-elevate">
                <Link href="/mechanics">
                  <Plus className="h-3 w-3 mr-1" />
                  Book New
                </Link>
              </Button>
            </div>
            <CardDescription className="text-xs mt-1">
              Your upcoming appointments with mechanics are synced to your calendar
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-3">
              {scheduledAppointments.slice(0, 3).map((appointment, idx) => {
                const statusColors: Record<string, string> = {
                  tentative: "bg-yellow-500/20 text-yellow-700 border-yellow-500/50",
                  confirmed: "bg-green-500/20 text-green-700 border-green-500/50",
                  completed: "bg-blue-500/20 text-blue-700 border-blue-500/50",
                  cancelled: "bg-muted/20 text-muted-foreground border-muted/50",
                };
                const statusLabels: Record<string, string> = {
                  tentative: "Tentative",
                  confirmed: "Confirmed",
                  completed: "Completed",
                  cancelled: "Cancelled",
                };
                return (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg border border-primary/5 hover-elevate">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{appointment.service}</p>
                      <p className="text-xs text-muted-foreground">{appointment.mechanicName}</p>
                    </div>
                    <Badge className={`text-xs ${statusColors[appointment.status] || statusColors.tentative}`}>
                      {statusLabels[appointment.status] || "Pending"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Maintenance Records */}
      {!maintenanceLoading && recentMaintenance && recentMaintenance.length > 0 && (
        <Card className="border-primary/15 bg-card/50 shadow-sm relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-purple-500/5 to-transparent -z-10" />
          <CardHeader className="pb-3 border-b border-muted/20">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Wrench className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Recent Maintenance</CardTitle>
              </div>
              <Button asChild variant="outline" size="sm" className="border-primary/20 hover-elevate">
                <Link href="/maintenance-history">
                  View All
                  <ExternalLink className="h-3 w-3 ml-1" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-2">
              {recentMaintenance.slice(0, 5).map((record, idx) => (
                <div key={idx} className="flex items-start justify-between p-2 rounded-lg border border-primary/5 hover:bg-primary/5">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{record.partName || record.serviceType}</p>
                    <p className="text-xs text-muted-foreground">
                      {record.mileage?.toLocaleString() || 0} miles · {format(new Date(record.date), "MMM dd, yyyy")}
                    </p>
                  </div>
                  {record.cost && (
                    <p className="text-sm font-semibold text-primary">${record.cost.toFixed(2)}</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stat Cards Section */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx} className={`border-primary/10 bg-gradient-to-br ${stat.gradient} shadow-sm relative overflow-hidden group hover-elevate`} data-testid={`card-stat-${idx}`}>
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent -z-10" />
              <CardContent className="pt-4 pb-4 px-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <Icon className="h-4 w-4 text-primary flex-shrink-0" />
                  <p className="text-xs text-muted-foreground text-right">{stat.description}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.title}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Evolve AI Recommendation Section */}
      {activeVehicle && comprehensivePredictions && comprehensivePredictions.length > 0 && (() => {
        const topPrediction = comprehensivePredictions[0];
        const riskLevelMap: Record<string, "low" | "medium" | "high" | "critical"> = {
          low: "low",
          medium: "medium",
          high: "high",
          critical: "critical",
        };
        return (
          <Card className="border-primary/15 bg-card/50 shadow-sm relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-purple-500/5 to-transparent -z-10" />
            <CardHeader className="pb-3 border-b border-muted/20">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Evolve AI Recommendation</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Left: Service Details */}
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Service</p>
                    <p className="text-sm font-bold">{topPrediction.serviceName}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Risk Level</p>
                    <Badge className={topPrediction.riskLevel === "high" || topPrediction.riskLevel === "critical" ? "bg-orange-500/20 text-orange-700" : "bg-green-500/20 text-green-700"}>
                      {topPrediction.riskLevel.toUpperCase()}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Est. Cost (30-day)</p>
                    <p className="text-sm font-bold">${topPrediction.estimatedCost || "80"} - $${topPrediction.estimatedCost ? parseInt(topPrediction.estimatedCost) + 60 : "140"}</p>
                  </div>
                </div>

                {/* Right: Cost Comparison + Action */}
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Cost Comparison</p>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span>Local Mechanic</span>
                        <span className="text-green-600 font-semibold">${topPrediction.estimatedCost || "80"}-$${topPrediction.estimatedCost ? parseInt(topPrediction.estimatedCost) + 40 : "120"}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Dealership</span>
                        <span className="text-orange-600 font-semibold">${topPrediction.estimatedCost ? parseInt(topPrediction.estimatedCost) + 40 : "120"}-$${topPrediction.estimatedCost ? parseInt(topPrediction.estimatedCost) + 80 : "160"}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>DIY</span>
                        <span className="text-blue-600 font-semibold">${topPrediction.estimatedCost ? Math.floor(parseInt(topPrediction.estimatedCost) / 2) : "40"}-$${topPrediction.estimatedCost ? Math.floor(parseInt(topPrediction.estimatedCost) * 0.75) : "60"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button variant="default" size="sm" className="flex-1">
                      Book Service
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      Ask EvoSync
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })()}

      {/* Mileage-Based Service Alerts + Full Plan CTA */}
      {activeVehicle && (() => {
        const alerts = calculateMileageAlerts(activeVehicle);
        const hasAlerts = alerts["Overdue"].length > 0 || alerts["Due Soon"].length > 0;
        
        return hasAlerts ? (
          <div className="w-full">
            <Card className="border-primary/10 bg-card/50 shadow-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-transparent -z-10" />
              <CardHeader className="pb-3 border-b border-primary/10">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                    <CardTitle className="text-base">Mileage Service Alerts</CardTitle>
                  </div>
                  <Button asChild variant="outline" className="border-primary/20 hover-elevate shadow-sm" size="sm">
                    <Link href="/maintenance-plan">
                      <Sparkles className="h-3 w-3 mr-1" />
                      Full Plan
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-3">
                  {alerts["Overdue"].slice(0, 2).map((alert, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-destructive/10 border border-destructive/20">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{alert.service}</p>
                        <p className="text-xs text-destructive">Overdue by {Math.abs(alert.remaining).toLocaleString()} miles</p>
                      </div>
                      <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0" />
                    </div>
                  ))}
                  {alerts["Due Soon"].slice(0, 2).map((alert, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{alert.service}</p>
                        <p className="text-xs text-yellow-700">{alert.remaining.toLocaleString()} miles until due</p>
                      </div>
                      <Clock className="h-4 w-4 text-yellow-600 flex-shrink-0" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        ) : null;
      })()}
    </div>
  );
}
