import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Car, Wrench, Calendar, TrendingUp, Plus, ArrowRight, Zap, Bot, Sparkles, Activity, Gauge, DollarSign, BarChart3, Flame, ExternalLink, Eye, Palette, AlertTriangle, AlertCircle, CheckCircle2, Clock, Brain, TrendingDown, X, ChevronRight } from "lucide-react";
import { SiTiktok, SiInstagram, SiYoutube } from "react-icons/si";
import { Link, useLocation } from "wouter";
import { SYSTEM_MAP } from "@/data/systemMap";
import type { Vehicle, MaintenanceRecord } from "@shared/schema";
import { StatusBadge } from "@/components/status-badge";
import { format, subMonths, startOfMonth } from "date-fns";
import { CarHologramViewer } from "@/components/car-hologram-viewer";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { useTranslation } from "react-i18next";
import { SeasonBar } from "@/components/season-bar";
import { SeasonalWeather } from "@/components/seasonal-weather";
import { InsightTile } from "@/components/insight-tile";
import { InsightDetailDrawer } from "@/components/insight-detail-drawer";
import { PredictiveMaintenanceCard } from "@/components/predictive-maintenance-card";
import { ShieldAlert, AlertTriangle as AlertIcon } from "lucide-react";
import AIInsights from "@/components/AIInsights";
import { AdvancedAIInsights } from "@/components/advanced-ai-insights";
import { SeasonalHeader } from "@/components/seasonal-header";
import { ForecastLoading } from "@/components/forecast-loading";
import { ProactiveMaintenanceCard } from "@/components/proactive-maintenance-card";
import { EvosyncRecommendationPanel } from "@/components/evosync-recommendation-panel";
import { NextBookingTile } from "@/components/next-booking-tile";
import { SystemHealthTooltip } from "@/components/system-health-tooltip";
import { EvoSyncPredictiveMaintenance } from "@/components/evosync-predictive-maintenance";

// Performance Insights Component
function PerformanceInsightsCard({ vehicleId }: { vehicleId: string }) {
  const [specs, setSpecs] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!vehicleId) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    const timestamp = Date.now();
    fetch(`/api/vehicle-specs/${vehicleId}?_t=${timestamp}`, { 
      credentials: 'include',
      cache: 'no-store'
    })
      .then(res => res.json())
      .then(data => {
        console.log("[Performance] Got specs:", data);
        setSpecs(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("[Performance] Fetch error:", err);
        setLoading(false);
      });
  }, [vehicleId]);

  if (loading) {
    return (
      <Card style={{ background: 'var(--box-bg)', borderColor: 'var(--box-border)', boxShadow: 'var(--box-shadow)' }} className="border">
        <CardContent className="pt-6">
          <Skeleton className="h-32" />
        </CardContent>
      </Card>
    );
  }

  const hp = specs?.horsepower;
  const torque = specs?.torque;
  const weight = specs?.curbWeight || 3500;
  const engine = specs?.engine;
  const z60 = specs?.zero60Time;
  const ratio = specs?.powerToWeightRatio || 0;

  // Rating scale based on power-to-weight ratio
  let rating = "Poor";
  let ratingColor = "text-red-500";
  
  if (ratio > 0.13) {
    rating = "Track Level";
    ratingColor = "text-amber-500";
  } else if (ratio >= 0.10) {
    rating = "High Performance";
    ratingColor = "text-cyan-500";
  } else if (ratio >= 0.08) {
    rating = "Strong";
    ratingColor = "text-green-500";
  } else if (ratio >= 0.05) {
    rating = "Moderate";
    ratingColor = "text-yellow-500";
  }

  let summary = "Performance limited — focused on comfort and efficiency.";
  if (rating === "Track Level") summary = "Exceptional performance — capable of spirited track driving.";
  else if (rating === "High Performance") summary = "Strong acceleration and responsive handling.";
  else if (rating === "Strong") summary = "Good acceleration for everyday and weekend driving.";
  else if (rating === "Moderate") summary = "Balanced performance with everyday reliability.";

  // Determine if data is incomplete
  const dataIncomplete = !hp || !torque || !weight;

  return (
    <Card style={{ background: 'var(--box-bg)', borderColor: 'var(--box-border)', boxShadow: 'var(--box-shadow)' }} className="border relative overflow-hidden hover-elevate">
      <CardHeader className="pb-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Gauge className="h-5 w-5 text-cyan-400" />
          <CardTitle className="text-lg">Performance Insights</CardTitle>
        </div>
        {engine && <p className="text-xs text-cyan-300/80 mt-2">{engine}</p>}
      </CardHeader>
      <CardContent className="space-y-5 pt-5">
        {/* 4-Column Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {/* Horsepower */}
          <div className="space-y-1.5 p-3 rounded-lg" style={{ background: 'rgba(0, 255, 255, 0.05)', borderColor: 'rgba(0, 255, 255, 0.2)' }} className="border">
            <p className="text-xs text-muted-foreground/80">Horsepower</p>
            <p className="text-2xl font-bold text-cyan-400" data-testid="text-horsepower">
              {hp ? `${hp}` : "N/A"}
            </p>
            <p className="text-xs text-muted-foreground/60">hp</p>
          </div>

          {/* Torque */}
          <div className="space-y-1.5 p-3 rounded-lg" style={{ background: 'rgba(0, 255, 255, 0.05)', borderColor: 'rgba(0, 255, 255, 0.2)' }} className="border">
            <p className="text-xs text-muted-foreground/80">Torque</p>
            <p className="text-2xl font-bold text-cyan-400" data-testid="text-torque">
              {torque ? `${torque}` : "N/A"}
            </p>
            <p className="text-xs text-muted-foreground/60">lb-ft</p>
          </div>

          {/* Power-to-Weight */}
          <div className="space-y-1.5 p-3 rounded-lg" style={{ background: 'rgba(0, 255, 255, 0.05)', borderColor: 'rgba(0, 255, 255, 0.2)' }} className="border">
            <p className="text-xs text-muted-foreground/80">Power-to-Weight</p>
            <p className="text-2xl font-bold text-cyan-400" data-testid="text-power-to-weight">
              {ratio ? `${ratio.toFixed(4)}` : "N/A"}
            </p>
            <p className="text-xs text-muted-foreground/60">hp/lb</p>
          </div>

          {/* 0-60 Time */}
          <div className="space-y-1.5 p-3 rounded-lg" style={{ background: 'rgba(0, 255, 255, 0.05)', borderColor: 'rgba(0, 255, 255, 0.2)' }} className="border">
            <p className="text-xs text-muted-foreground/80">0–60 mph</p>
            <p className="text-2xl font-bold text-cyan-400" data-testid="text-zero-to-sixty">
              {z60 ? `${z60}` : "N/A"}
            </p>
            <p className="text-xs text-muted-foreground/60">seconds</p>
          </div>
        </div>

        {/* Performance Rating Section */}
        <div className="space-y-3 pt-2 border-t border-white/10">
          <p className="text-sm font-semibold text-foreground">Performance Rating</p>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              {/* Visual Rating Meter */}
              <div className="flex gap-1.5 h-2">
                <div className={`flex-1 rounded-full ${ratio > 0.13 ? 'bg-amber-500' : ratio > 0.10 ? 'bg-cyan-500' : 'bg-white/20'}`} />
                <div className={`flex-1 rounded-full ${ratio > 0.10 ? 'bg-cyan-500' : ratio > 0.08 ? 'bg-green-500' : 'bg-white/20'}`} />
                <div className={`flex-1 rounded-full ${ratio > 0.08 ? 'bg-green-500' : ratio > 0.05 ? 'bg-yellow-500' : 'bg-white/20'}`} />
                <div className={`flex-1 rounded-full ${ratio > 0.05 ? 'bg-yellow-500' : 'bg-red-500'}`} />
              </div>
            </div>
            <span className={`text-sm font-semibold whitespace-nowrap ${ratingColor}`} data-testid="text-performance-rating">
              {rating}
            </span>
          </div>
        </div>

        {/* Summary and Warnings */}
        <p className="text-sm text-muted-foreground/80 italic">{summary}</p>

        {/* Learn About Race Car Performance Tab */}
        <div 
          className="learn-performance-tab" 
          onClick={() => navigate('/vizo-knowledge-grid?tab=performance')}
          data-testid="button-learn-race-car-performance"
        >
          <span>Learn About Race Car Performance</span>
          <span className="arrow">→</span>
        </div>

        {dataIncomplete && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <AlertCircle className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-yellow-500/90">
              Vehicle data incomplete. Update engine specs to improve accuracy.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

type BackgroundTheme = "default" | "neon" | "cyberpunk" | "matrix" | "sunset";

export default function Dashboard() {
  const { t } = useTranslation();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [backgroundTheme, setBackgroundTheme] = useState<BackgroundTheme>(() => {
    return (localStorage.getItem("dashboard-background") as BackgroundTheme) || "default";
  });
  const [activeVehicleId, setActiveVehicleId] = useState<string | null>(() => {
    return localStorage.getItem("dashboard-activeVehicleId");
  });
  const [hologramModelPath, setHologramModelPath] = useState<string | null>(null);
  const [selectedInsight, setSelectedInsight] = useState<any>(null);
  const [showProactiveCard, setShowProactiveCard] = useState(true);
  const [previousHealth, setPreviousHealth] = useState<Record<string, number> | null>(null);
  const [highlightedSystems, setHighlightedSystems] = useState<Set<string>>(new Set());
  const [aiHealthAlert, setAiHealthAlert] = useState<{ system: string; score: number } | null>(null);
  const notificationShownRef = useRef<Set<string>>(new Set());
  const [lastMessageTime, setLastMessageTime] = useState<number>(Date.now());
  const [lastServiceTime, setLastServiceTime] = useState<number>(Date.now());

  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const { data: recentMaintenance, isLoading: maintenanceLoading } = useQuery<MaintenanceRecord[]>({
    queryKey: ["/api/maintenance/recent"],
  });

  // Fetch mechanic conversations to detect new messages
  const { data: mechanicConversations = [] } = useQuery<any[]>({
    queryKey: ["/messages/mechanics"],
    refetchInterval: 5000,
  });

  // Fetch service requests to detect new services
  const { data: serviceRequests = [] } = useQuery<any[]>({
    queryKey: ["/api/service-requests"],
    refetchInterval: 5000,
  });

  const { data: upcomingMaintenance, isLoading: upcomingLoading } = useQuery<any[]>({
    queryKey: ["/api/maintenance/upcoming"],
  });

  // Fetch calendar events (pending and confirmed appointments)
  // NO CACHING: Canceled appointments must disappear immediately
  const { data: calendarEvents, isLoading: calendarLoading } = useQuery<any[]>({
    queryKey: ["/api/user/bookings/calendar"],
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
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

  // Fetch health scores with fresh data - invalidated on maintenance create
  const { data: systemHealth, isLoading: systemHealthLoading, refetch: refetchHealth } = useQuery<any[]>({
    queryKey: ["/api/system-health", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
    staleTime: 0, // Always refetch on mount
    gcTime: 0, // Don't cache
  });

  // Listen for maintenance cache invalidation to refetch health
  useEffect(() => {
    const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
      if (event?.query?.queryKey?.[0] === "/api/maintenance" && activeVehicle?.id) {
        refetchHealth();
      }
    });
    return () => unsubscribe();
  }, [activeVehicle?.id, refetchHealth]);

  // Detect health score changes and show notification
  useEffect(() => {
    if (!systemHealth || !Array.isArray(systemHealth) || systemHealth.length === 0) return;

    // Create current health snapshot
    const currentHealth: Record<string, number> = {};
    systemHealth.forEach((system: any) => {
      currentHealth[system.systemName] = system.healthScore || 0;
    });

    if (!previousHealth) {
      // First load - just save the health snapshot
      setPreviousHealth(currentHealth);
      return;
    }

    // Find changes and build notification message
    const changes: Array<{ system: string; oldScore: number; newScore: number; change: number }> = [];

    Object.keys(currentHealth).forEach((systemName) => {
      const newScore = currentHealth[systemName];
      const oldScore = previousHealth[systemName] || 0;
      const change = newScore - oldScore;

      // Only notify if change is > 1 point (to avoid noise)
      if (Math.abs(change) > 1) {
        changes.push({ system: systemName, oldScore: Math.round(oldScore), newScore: Math.round(newScore), change });
      }
    });

    // Show notifications for significant changes
    if (changes.length > 0) {
      const notifKey = `${activeVehicle?.id}-${Date.now()}`;
      
      // Prevent duplicate notifications
      if (!notificationShownRef.current.has(notifKey)) {
        notificationShownRef.current.add(notifKey);

        // Group improvements and declines
        const improvements = changes.filter(c => c.change > 0);
        const declines = changes.filter(c => c.change < 0);

        // Highlight updated systems with animation
        const changedSystems = new Set(changes.map(c => c.system));
        setHighlightedSystems(changedSystems);
        
        // Remove highlight after 3 seconds
        setTimeout(() => {
          setHighlightedSystems(new Set());
        }, 3000);

        if (improvements.length > 0) {
          const improveMsg = improvements
            .map(c => `${c.system} increased from ${c.oldScore}% → ${c.newScore}%`)
            .join(", ");

          toast({
            title: "System Health Improved!",
            description: improveMsg,
            duration: 4000,
          });
        }

        if (declines.length > 0) {
          const declMsg = declines
            .map(c => `${c.system} decreased from ${c.oldScore}% → ${c.newScore}%`)
            .join(", ");

          toast({
            title: "System Health Changed",
            description: declMsg,
            variant: "default",
            duration: 4000,
          });
          
          // Trigger AI alert for components dropping below 50%
          const criticalDeclines = declines.filter(c => c.newScore < 50);
          if (criticalDeclines.length > 0) {
            const mostCritical = criticalDeclines.sort((a, b) => a.newScore - b.newScore)[0];
            setAiHealthAlert({ system: mostCritical.system, score: mostCritical.newScore });
          }
        }

        // Clean up ref after notification window
        setTimeout(() => {
          notificationShownRef.current.delete(notifKey);
        }, 5000);
      }
    }
    
    // Check for systems below 50% that need AI attention
    Object.entries(currentHealth).forEach(([system, score]) => {
      if (score < 50 && !aiHealthAlert) {
        // Only trigger if we don't already have an alert
        setAiHealthAlert({ system, score });
      }
    });

    // Update previous health for next comparison
    setPreviousHealth(currentHealth);
  }, [systemHealth, activeVehicle?.id, toast, previousHealth, aiHealthAlert]);

  // Notify on new messages
  useEffect(() => {
    if (!mechanicConversations || mechanicConversations.length === 0) return;

    const hasNewMessages = mechanicConversations.some((conv: any) => 
      new Date(conv.lastMessageAt).getTime() > lastMessageTime
    );

    if (hasNewMessages) {
      const newMsgs = mechanicConversations.filter((conv: any) =>
        new Date(conv.lastMessageAt).getTime() > lastMessageTime
      );

      newMsgs.forEach((conv: any) => {
        toast({
          title: "New Message",
          description: `Message from ${conv.mechanic?.businessName || "Mechanic"}`,
          duration: 4000,
        });
      });

      setLastMessageTime(Date.now());
    }
  }, [mechanicConversations, lastMessageTime, toast]);

  // Notify on new service requests
  useEffect(() => {
    if (!serviceRequests || serviceRequests.length === 0) return;

    const hasNewServices = serviceRequests.some((req: any) =>
      new Date(req.createdAt).getTime() > lastServiceTime
    );

    if (hasNewServices) {
      const newServices = serviceRequests.filter((req: any) =>
        new Date(req.createdAt).getTime() > lastServiceTime
      );

      newServices.forEach((req: any) => {
        toast({
          title: "New Service Request",
          description: req.serviceName || "A new service has been requested",
          duration: 4000,
        });
      });

      setLastServiceTime(Date.now());
    }
  }, [serviceRequests, lastServiceTime, toast]);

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
    const hasSystemHealth = systemHealth && !!systemHealth.id;
    const hasSmartAnalytics = vehicleAnalytics && Object.keys(vehicleAnalytics).length > 0;
    const hasForecasts = forecasts && forecasts.length > 0;
    
    const analyticsExist = hasSystemHealth && hasSmartAnalytics && hasForecasts;
    
    // If analytics missing and not already triggered for this vehicle
    if (!analyticsExist && !analyticsTriggeredRef.current.has(activeVehicle.id)) {
      analyticsTriggeredRef.current.add(activeVehicle.id);
      
      // Fire-and-forget API call
      apiRequest(`/api/deep-analysis/${activeVehicle.id}`, "POST").catch(() => {
        // Silently ignore failures - predictions will retry on next request
      });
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
    
    // Request the hologram model
    fetch("/api/hologram/request-model", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ query: vehicleQuery }),
    })
      .then(res => res.json())
      .then(data => {
        if (data?.status === "ready" && data?.slug) {
          const modelPath = `/models/${data.slug}.glb`;
          setHologramModelPath(modelPath);
        } else if (!data?.slug) {
          // Fallback: generate placeholder if no model available
          setHologramModelPath(`/models/default-${activeVehicle.vehicleType || 'sedan'}.glb`);
        }
      })
      .catch(() => {
        // Silently fail - hologram is optional
      });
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

  // GUARD 1: If loading, show loading state
  if (vehiclesLoading) {
    return (
      <div className={`min-h-screen space-y-6 p-4 md:p-6 lg:p-8 ${`relative overflow-hidden bg-gradient-to-br from-[#0A0F18] via-[#111826] to-[#0F0F19]`} transition-colors duration-1000 flex items-center justify-center`}>
        <div className="space-y-4">
          <Skeleton className="h-32 w-80" />
          <Skeleton className="h-32 w-80" />
          <Skeleton className="h-32 w-80" />
        </div>
      </div>
    );
  }

  // GUARD 2: If no vehicles exist, show add vehicle prompt
  if (!vehicles || vehicles.length === 0) {
    return (
      <div className={`min-h-screen space-y-6 p-4 md:p-6 lg:p-8 ${`relative overflow-hidden bg-gradient-to-br from-[#0A0F18] via-[#111826] to-[#0F0F19]`} transition-colors duration-1000 flex items-center justify-center`}>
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

  // GUARD 3: If no active vehicle selected, show selection prompt
  if (!activeVehicle) {
    return (
      <div className={`min-h-screen space-y-6 p-4 md:p-6 lg:p-8 ${`relative overflow-hidden bg-gradient-to-br from-[#0A0F18] via-[#111826] to-[#0F0F19]`} transition-colors duration-1000 flex items-center justify-center`}>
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

  // NOW SAFE: activeVehicle is guaranteed to exist and vehicles has items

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

  // Main dashboard return with all content
  return (
    <div className={`min-h-screen space-y-6 p-4 md:p-6 lg:p-8 ${getBackgroundClasses(backgroundTheme)} transition-colors duration-1000`} style={{
      background: "linear-gradient(145deg, #0A0F18 0%, #111826 60%, #0F0F19 100%)",
      backdropFilter: "blur(20px)",
    }}>

      {/* Header with EvoSync presence - Command Center */}
      <div className="command-bar relative overflow-hidden rounded-2xl p-6 premium-transition">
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

          {/* AI Health Alert - Auto-triggered when system drops below 50% */}
          {aiHealthAlert && (
            <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-red-500/20 via-orange-500/15 to-transparent border border-red-500/30 animate-pulse">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-red-500/20">
                    <AlertTriangle className="h-5 w-5 text-red-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-red-400">System Health Alert</p>
                    <p className="text-xs text-muted-foreground">
                      Your {aiHealthAlert.system} health dropped to {aiHealthAlert.score}%. Want help figuring out next steps?
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    asChild 
                    size="sm" 
                    className="bg-gradient-to-r from-red-500 to-orange-500 hover-elevate"
                    data-testid="button-ai-health-alert"
                  >
                    <Link href={`/ai-assistant?alert=${encodeURIComponent(`My ${aiHealthAlert.system} health is at ${aiHealthAlert.score}%. What should I do?`)}`}>
                      <Sparkles className="h-3 w-3 mr-1" />
                      Ask EvoSync
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAiHealthAlert(null)}
                    data-testid="button-dismiss-health-alert"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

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

          {/* Next Booking Tile - Compact square tile under Maintenance */}
          <div className="w-full border-t border-primary/10 pt-2.5">
            <div className="max-w-xs">
              <NextBookingTile />
            </div>
          </div>
          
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
      <Card className="hologram-container dashboard-card">
        <CardHeader className="pb-3 border-b border-primary/10">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-cyan-400" />
              <CardTitle className="text-base">3D Holographic Preview</CardTitle>
            </div>
            <Button asChild variant="outline" className="border-primary/20 glass-btn" size="sm">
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
          <div className="hologram-grid" />
          <div className="hologram-viewer-container group">
            <CarHologramViewer 
              className="w-full h-full"
              autoRotate={true}
              initialDistance={0.65}
              modelPath={hologramModelPath || undefined}
              style={{ height: "auto", minHeight: "200px", maxHeight: "400px" }}
            />
            {/* Circular Play/Pause Button on Hover */}
            <button 
              className="hologram-play-button"
              aria-label="Play/Pause hologram"
              data-testid="button-hologram-toggle"
            >
              <div className="h-5 w-5 flex items-center justify-center">
                <div className="h-2 w-2 bg-cyan-400 rounded-full" />
              </div>
            </button>
            
            {/* Bottom Info */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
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

      {/* Season Bar - New Redesigned Component */}
      <div className="w-full">
        <SeasonBar />
      </div>

      {/* EvoSync Predictive Maintenance Summary - Moved Above Analytics */}
      <div className="w-full">
        <EvoSyncPredictiveMaintenance systemHealth={systemHealth} />
      </div>

      {/* Advanced AI Insights Panel - Now Below Predictive Maintenance */}
      <div className="w-full">
        <AdvancedAIInsights 
          vehicle={activeVehicle}
          vehicleId={activeVehicle?.id}
          predictions={aiPredictions?.predictions || aiPredictions || comprehensivePredictions}
          analytics={aiAnalytics || vehicleAnalytics}
        />
      </div>

      {/* Vehicle System Health Grid - Three Column Responsive Layout */}
      <div id="vehicle-system-health">
      {systemHealthLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(12)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(() => {
            // Map system health array from backend to card display
            const systems = Array.isArray(systemHealth) ? systemHealth : [];
            const systemNames = ["Brakes", "Cooling", "Electrical", "Engine", "Exhaust", "Fuel", "Steering", "Suspension", "Tires", "Transmission", "Battery", "Air Filters"];
            
            return systemNames.map((name) => {
              // Find matching system from backend or show placeholder
              const system = systems.find((s: any) => s.systemName === name);
              const healthPercent = system?.healthScore !== undefined ? system.healthScore : 50;
              const confidence = system?.confidence ?? "medium";
              const topFactors = system?.topFactors ? (Array.isArray(system.topFactors) ? system.topFactors : [system.topFactors]) : [];
              
              let statusLabel = "Routine";
              let barColor = "bg-yellow-500";
              let badgeBg = "bg-[#FACC15] text-[#111827] border-0 font-semibold";
              let glowColor = "shadow-sm shadow-yellow-500/15";
              
              if (healthPercent >= 80) {
                statusLabel = "Good";
                barColor = "bg-green-500";
                badgeBg = "bg-[#10B981] text-white border-0 font-semibold";
                glowColor = "shadow-sm shadow-green-500/15";
              } else if (healthPercent < 60) {
                statusLabel = "Warning";
                barColor = "bg-orange-500";
                badgeBg = "bg-[#EF4444] text-white border-0 font-semibold";
                glowColor = "shadow-sm shadow-orange-500/15";
              }
              
              // System description from backend (data-driven, not random)
              const systemDescription = topFactors && topFactors.length > 0 
                ? topFactors[0] 
                : system?.description || "System monitoring active";
              
              // Check if this system was recently updated (highlight animation)
              const isHighlighted = highlightedSystems.has(name);
              const highlightClass = isHighlighted 
                ? "ring-2 ring-cyan-400 ring-opacity-75 animate-pulse shadow-lg shadow-cyan-400/30" 
                : "";
              
              return (
                <SystemHealthTooltip
                  key={name}
                  systemName={name}
                  healthPercent={Math.round(healthPercent)}
                  confidence={confidence}
                  topFactors={topFactors}
                >
                  <div className={`border border-white/5 bg-gradient-to-br from-white/4 to-white/[0.01] backdrop-blur-xl rounded-[20px] p-6 space-y-4 hover-elevate transition-all ${glowColor} ${highlightClass}`} data-testid={`card-system-health-${name}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-foreground">{name}</span>
                      <StatusBadge status={statusLabel.toLowerCase()} label={statusLabel} />
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-2.5 overflow-hidden border border-white/5">
                      <div 
                        className={`h-full ${barColor} transition-all duration-1000`}
                        style={{ width: `${healthPercent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground">{systemDescription}</p>
                      <p className="text-sm font-bold text-foreground">{Math.round(healthPercent)}%</p>
                    </div>
                  </div>
                </SystemHealthTooltip>
              );
            });
          })()}
        </div>
      )}
      </div>

      {/* Performance Insights Card - Real Data Fetching */}
      {activeVehicle && <PerformanceInsightsCard key={activeVehicle.id} vehicleId={activeVehicle.id} />}

      {/* Learn About Race Car Performance Button */}
      <Link href="/vizo" data-testid="button-learn-performance">
        <div
          className="w-full h-[45px] flex items-center justify-between px-[18px] rounded-[12px] cursor-pointer transition-all duration-300"
          style={{
            background: 'var(--box-bg)',
            border: '1px solid var(--box-border)',
            boxShadow: 'var(--box-shadow)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 0 12px var(--accent-glow)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = 'var(--box-shadow)';
          }}
        >
          <span className="text-sm font-semibold text-white">Learn About Race Car Performance</span>
          <ChevronRight className="h-4 w-4 text-white/70" />
        </div>
      </Link>

      {/* Stat Cards Section */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Stat Cards */}
        {[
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
        ].map((stat, idx) => {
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

    </div>
  );
}
