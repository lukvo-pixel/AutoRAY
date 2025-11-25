import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Car, Wrench, Calendar, TrendingUp, Plus, ArrowRight, Zap, Bot, Sparkles, Activity, Gauge, DollarSign, BarChart3, Flame, ExternalLink, Eye, Palette, AlertTriangle, AlertCircle, CheckCircle2, Clock, Brain, Send, MapPin } from "lucide-react";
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

  // Fetch mileage-based recommendations for active vehicle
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
    queryKey: ["/api/maintenance/recommendations", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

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

  return (
    <div className={`min-h-screen ${getBackgroundClasses(backgroundTheme)} transition-colors duration-500 flex flex-col`}>
      {/* Header with Theme Selector */}
      <div className="border-b border-primary/10 bg-background/50 backdrop-blur-sm px-4 py-3">
        <div className="flex items-center justify-between flex-wrap gap-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-sm">Theme</h3>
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

      {/* Main Content: 28% Left Sidebar + 72% Center Chat */}

      {/* Main Content: 28% Left Sidebar + 72% Center Chat */}
      <div className="flex-1 flex overflow-hidden gap-4 p-4">
        {/* LEFT SIDEBAR (28%) */}
        <div className="w-[28%] flex-shrink-0 overflow-y-auto space-y-4 pr-2 hidden lg:block">
          {/* Vehicle Status Card */}
          <Card className="border-primary/10 bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Wrench className="h-4 w-4 text-accent" />
                Vehicle Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {activeVehicle ? (
                <>
                  <div>
                    <p className="text-muted-foreground">Vehicle</p>
                    <p className="font-semibold">{activeVehicle.year} {activeVehicle.make} {activeVehicle.model}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 rounded bg-background/40">
                      <p className="text-muted-foreground">Mileage</p>
                      <p className="font-semibold">{activeVehicle.currentMileage?.toLocaleString() || '--'} mi</p>
                    </div>
                    <div className="p-2 rounded bg-background/40">
                      <p className="text-muted-foreground">Status</p>
                      <p className="font-semibold text-chart-2">✓ Active</p>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-muted-foreground text-center py-4">No vehicle selected</p>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border-primary/10 bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button asChild size="sm" className="w-full justify-start text-xs hover-elevate">
                <Link href="/vehicles/new"><Plus className="h-3 w-3 mr-2" />Add Vehicle</Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="w-full justify-start text-xs hover-elevate">
                <Link href="/maintenance/new"><Wrench className="h-3 w-3 mr-2" />Log Maintenance</Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="w-full justify-start text-xs hover-elevate">
                <Link href="/ai-assistant"><Bot className="h-3 w-3 mr-2 text-purple-500" />Ask EvoSync</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Service Timeline */}
          <Card className="border-primary/10 bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Clock className="h-4 w-4 text-accent" />
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="p-2 rounded bg-accent/10 border border-accent/20">
                <p className="text-muted-foreground">Last Service</p>
                <p className="font-semibold">2 weeks ago</p>
              </div>
              <div className="p-2 rounded bg-primary/10 border border-primary/20">
                <p className="text-muted-foreground">Next Service</p>
                <p className="font-semibold">2,300 miles</p>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card className="border-primary/10 bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Wrench className="h-4 w-4 text-primary" />
                Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button asChild variant="outline" size="sm" className="w-full justify-start text-xs hover-elevate">
                <Link href="/maintenance/new"><Plus className="h-3 w-3 mr-2" />Add to Log</Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="w-full justify-start text-xs hover-elevate">
                <Link href="/maintenance"><Clock className="h-3 w-3 mr-2" />Schedule</Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="w-full justify-start text-xs hover-elevate">
                <Link href="/mechanics"><MapPin className="h-3 w-3 mr-2" />Find Mechanic</Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="w-full justify-start text-xs hover-elevate">
                <Link href="/history"><Activity className="h-3 w-3 mr-2" />History</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* CENTER COLUMN (72%) - AI Chat */}
        <div className="flex-1 flex flex-col overflow-hidden lg:w-[72%]">
          <div className="flex-1 overflow-y-auto rounded-lg border border-primary/10 bg-gradient-to-br from-background/40 to-background/20 backdrop-blur-sm mb-4 p-6 flex flex-col justify-center text-center">
            <Bot className="h-20 w-20 text-purple-500 mx-auto mb-4 opacity-60" />
            <h2 className="text-2xl font-bold mb-2">Welcome to EvoSync</h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">Your AI-powered vehicle maintenance assistant. Start chatting to get insights about your vehicle.</p>
            <Button asChild className="bg-gradient-to-r from-purple-500 to-primary hover-elevate mx-auto">
              <Link href="/ai-assistant"><Sparkles className="h-4 w-4 mr-2" />Open Chat</Link>
            </Button>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="flex gap-2">
            <Input
              disabled
              placeholder="Ask about maintenance, costs, or vehicle health..."
              className="flex-1 bg-gradient-to-r from-background/50 to-background/30 border-primary/20 text-sm"
            />
            <Button disabled className="px-4 bg-gradient-to-r from-accent to-primary">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
