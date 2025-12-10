import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Calendar, Car, CheckCircle2, Clock, Gauge, Plus, Wrench, MapPin, Star, Phone, ExternalLink, ChevronDown, TrendingDown } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import type { Vehicle, WarningLight } from "@shared/schema";
import MaintenanceCostComparison from "@/components/maintenance-cost-comparison";
import { useVehicleHealth } from "@/hooks/useVehicleHealth";
import { useNHTSASync } from "@/hooks/useNHTSASync";
import { WarningLightsChipSelector } from "@/components/warning-lights-chip-selector";

type MaintenanceRecommendation = {
  task: string;
  priority: "routine" | "due_soon" | "critical";
  mileageThreshold: number;
  mileageRange?: string;
};

type NHTSARecommendation = {
  action: string;
  priority: 'routine' | 'soon' | 'urgent' | 'immediate';
  reason: string;
  system: string;
  estimatedCost: number;
};

type VehicleRecommendations = {
  vehicleId: string;
  make: string;
  model: string;
  year: number;
  currentMileage: number;
  recommendations: MaintenanceRecommendation[];
  hasCriticalAlert: boolean;
  criticalMessage?: string;
  nhtsaIntelligence?: {
    severityScore: number | null;
    recommendations: NHTSARecommendation[];
    recallCount: number;
  };
};

export default function Maintenance() {
  useNHTSASync();

  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const { data: upcomingMaintenance, isLoading: upcomingLoading } = useQuery<any[]>({
    queryKey: ["/api/maintenance/upcoming"],
  });

  // Fetch scheduled mechanic appointments (booking-backed events)
  const { data: scheduledAppointments, isLoading: scheduledLoading } = useQuery<any[]>({
    queryKey: ["/api/maintenance/scheduled"],
  });

  if (vehiclesLoading || upcomingLoading || scheduledLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!vehicles || vehicles.length === 0) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Full Maintenance Plan</h1>
            <p className="text-muted-foreground mt-1">
              Comprehensive maintenance overview for all your vehicles
            </p>
          </div>
        </div>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Car className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Vehicles Added</h3>
            <p className="text-sm text-muted-foreground mb-6 text-center max-w-md">
              Add your first vehicle to start tracking maintenance and get personalized recommendations
            </p>
            <Button asChild data-testid="button-add-first-vehicle">
              <Link href="/vehicles/new">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Vehicle
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full h-full bg-gradient-to-br from-background via-background to-background/95" style={{ backgroundSize: 'cover' }}>
      {/* Background gradient layer for full viewport coverage */}
      <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
      
      <div className="relative max-w-7xl mx-auto px-6 py-4 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight" data-testid="text-page-title">Full Maintenance Plan</h1>
            <p className="text-muted-foreground/90 mt-2 text-base">
              Comprehensive maintenance overview for all your vehicles
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline" data-testid="button-add-maintenance">
              <Link href="/maintenance/new">
                <Plus className="h-4 w-4 mr-2" />
                Add Maintenance
              </Link>
            </Button>
            <Button asChild data-testid="button-view-history">
              <Link href="/history">
                <Wrench className="h-4 w-4 mr-2" />
                View History
              </Link>
            </Button>
          </div>
        </div>

      {/* Scheduled Mechanic Appointments (booking-backed events) */}
      {scheduledAppointments && scheduledAppointments.length > 0 && (
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 via-transparent to-purple-500/5 hover-elevate">
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Wrench className="h-5 w-5 text-primary" />
                <CardTitle>Scheduled Mechanic Appointments</CardTitle>
                <Badge variant="outline" className="text-xs">{scheduledAppointments.length} upcoming</Badge>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/mechanics">
                  <Plus className="h-3 w-3 mr-1" />
                  Book New
                </Link>
              </Button>
            </div>
            <CardDescription>
              Your upcoming appointments with mechanics are synced to your calendar with reminders
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {scheduledAppointments.map((appointment, idx) => {
                const statusColors: Record<string, string> = {
                  tentative: "bg-[#FACC15] text-[#111827] border-0 font-semibold",
                  confirmed: "bg-[#3B82F6] text-white border-0 font-semibold",
                  completed: "bg-[#10B981] text-white border-0 font-semibold",
                  cancelled: "bg-[#EF4444] text-white border-0 font-semibold",
                };
                const statusLabels: Record<string, string> = {
                  tentative: "Pending Confirmation",
                  confirmed: "Confirmed",
                  completed: "Completed",
                  cancelled: "Cancelled",
                };
                const statusBorderColors: Record<string, string> = {
                  tentative: "border-yellow-500/30",
                  confirmed: "border-green-500/30",
                  completed: "border-blue-500/30",
                  cancelled: "border-muted/30",
                };

                return (
                  <div
                    key={appointment.id}
                    className={`flex items-center justify-between p-4 rounded-lg border ${statusBorderColors[appointment.status] || "border-primary/10"} bg-background/50`}
                    data-testid={`scheduled-appointment-${idx}`}
                  >
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className="flex-shrink-0 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <Wrench className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-semibold">{appointment.serviceTitle}</p>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span>{appointment.mechanicShopName || "Mechanic Shop"}</span>
                          {appointment.shopAddress && (
                            <>
                              <span>•</span>
                              <span className="truncate">{appointment.shopAddress}</span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>
                              {appointment.scheduledStartTime 
                                ? new Date(appointment.scheduledStartTime).toLocaleDateString('en-US', {
                                    weekday: 'short',
                                    month: 'short', 
                                    day: 'numeric',
                                    year: 'numeric'
                                  })
                                : "Date TBD"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>
                              {appointment.scheduledStartTime 
                                ? new Date(appointment.scheduledStartTime).toLocaleTimeString('en-US', {
                                    hour: 'numeric',
                                    minute: '2-digit',
                                    hour12: true
                                  })
                                : "Time TBD"}
                            </span>
                          </div>
                          {appointment.vehicle && (
                            <div className="flex items-center gap-1">
                              <Car className="h-3 w-3" />
                              <span>{`${appointment.vehicle.year} ${appointment.vehicle.make} ${appointment.vehicle.model}`}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 ml-4">
                      <StatusBadge status={appointment.status} label={statusLabels[appointment.status]} />
                      {appointment.bookingId && (
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/bookings/${appointment.bookingId}`} data-testid={`button-view-booking-${appointment.bookingId}`}>
                            <ExternalLink className="h-3 w-3 mr-1" />
                            View Booking
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

        {/* Mileage-Based Recommendations for Each Vehicle */}
        <div className="space-y-6">
          {vehicles.map((vehicle) => (
            <VehicleMaintenancePlan key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      </div>
    </div>
  );
}

function VehicleMaintenancePlan({ vehicle }: { vehicle: Vehicle }) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [showWhyModal, setShowWhyModal] = useState(false);
  const [whyDetails, setWhyDetails] = useState<any>(null);

  const { data: recommendations, isLoading } = useQuery<VehicleRecommendations>({
    queryKey: ["/api/maintenance/recommendations", vehicle.id],
  });

  const { data: mechanics, isLoading: mechanicsLoading } = useQuery<any[]>({
    queryKey: ["/api/mechanics"],
  });

  // Use shared vehicle health hook for syncing with dashboard
  // Note: Cache invalidation for maintenance queries is handled by usePredictionSSE on SSE events
  // This hook provides shared health data that can be used for enhanced UI display
  const { systemHealth, predictions, proactiveInsights, isLoading: healthLoading } = useVehicleHealth(vehicle.id);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!recommendations || !recommendations.recommendations || recommendations.recommendations.length === 0) {
    return null;
  }

  const priorityConfig = {
    critical: {
      icon: AlertTriangle,
      color: "text-red-500",
      colorHex: "#FF4D4D",
      iconBg: "bg-red-500/10",
      border: "border-red-500/50",
      badgeBg: "bg-red-500/10",
      badgeText: "text-red-500",
      badgeBorder: "border-red-500/50",
      label: "CRITICAL",
      lightBg: "bg-red-500/5"
    },
    due_soon: {
      icon: Clock,
      color: "text-yellow-500",
      colorHex: "#FFCC33",
      iconBg: "bg-yellow-500/10",
      border: "border-yellow-500/50",
      badgeBg: "bg-yellow-500/10",
      badgeText: "text-yellow-500",
      badgeBorder: "border-yellow-500/50",
      label: "DUE SOON",
      lightBg: "bg-yellow-500/5"
    },
    routine: {
      icon: CheckCircle2,
      color: "text-green-500",
      colorHex: "#3CB371",
      iconBg: "bg-green-500/10",
      border: "border-green-500/50",
      badgeBg: "bg-green-500/10",
      badgeText: "text-green-500",
      badgeBorder: "border-green-500/50",
      label: "ROUTINE",
      lightBg: "bg-green-500/5"
    }
  };

  return (
    <Card className="border-muted/30 relative overflow-hidden bg-card shadow-sm">
      <CardHeader className="relative z-10 border-b border-muted/20 pb-5 pt-6 px-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-muted/50 border border-muted/40">
                <Car className="h-6 w-6 text-foreground" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold tracking-tight mb-1">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </CardTitle>
                <CardDescription className="flex items-center gap-2 text-sm">
                  <Gauge className="h-4 w-4" />
                  <span className="font-medium">{recommendations.currentMileage.toLocaleString()} miles</span>
                </CardDescription>
              </div>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="border-muted/40 self-start" data-testid={`button-view-vehicle-${vehicle.id}`}>
            <Link href="/vehicles">
              View Vehicle
            </Link>
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="relative z-10 pt-4 px-6 pb-6">
        {/* Active Warning Lights */}
        {vehicle.warningLights && (vehicle.warningLights as WarningLight[]).length > 0 && (
          <div className="mb-6 p-4 rounded-lg border border-amber-500/30 bg-amber-500/5 backdrop-blur">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <h4 className="text-sm font-semibold text-amber-400">Active Dashboard Warnings</h4>
            </div>
            <WarningLightsChipSelector 
              value={(vehicle.warningLights as WarningLight[]) || []}
              readOnly={true}
              className="gap-2"
            />
          </div>
        )}

        {/* EvoSync AI Summary - Premium Glassmorphic Design */}
        {(() => {
          const overdueCount = recommendations.recommendations.filter(r => r.priority === 'critical').length;
          const criticalCount = recommendations.recommendations.filter(r => r.priority === 'critical').length;
          const costMin = overdueCount > 0 ? overdueCount * 150 : 0;
          const costMax = overdueCount > 0 ? overdueCount * 400 : 0;
          const riskLevel = criticalCount > 0 ? 'High' : 'Moderate';
          const topRec = recommendations.recommendations.find(r => r.priority === 'critical') || recommendations.recommendations[0];

          const handleWhyClick = () => {
            setWhyDetails({
              overdueCount,
              costMin,
              costMax,
              riskLevel,
              topRec,
              recommendations: recommendations.recommendations
            });
            setShowWhyModal(true);
          };

          return (
            <>
              <div className="mb-6 p-5 rounded-xl border border-blue-500/30 overflow-hidden relative" style={{
                background: 'linear-gradient(135deg, rgba(74, 107, 255, 0.1), rgba(0, 212, 255, 0.05))',
                backdropFilter: 'blur(12px)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)'
              }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">🧠</span>
                      <h3 className="text-lg font-semibold text-foreground">EvoSync Summary</h3>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">•</span>
                        <span className="text-sm text-foreground">{overdueCount} overdue service{overdueCount !== 1 ? 's' : ''}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">•</span>
                        <span className="text-sm text-foreground">Estimated cost: ${costMin.toLocaleString()}–${costMax.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">•</span>
                        <span className={`text-sm font-semibold ${riskLevel === 'High' ? 'text-red-400' : 'text-yellow-400'}`}>
                          Risk level: {riskLevel}
                        </span>
                      </div>
                    </div>
                    {topRec && (
                      <div className="mt-4 pt-3 border-t border-blue-500/20">
                        <p className="text-xs text-muted-foreground mb-1">Recommendation:</p>
                        <p className="text-sm font-medium text-foreground">{topRec.task} within 7 days</p>
                      </div>
                    )}
                    {recommendations.nhtsaIntelligence && (recommendations.nhtsaIntelligence.recallCount > 0 || recommendations.nhtsaIntelligence.recommendations.length > 0) && (
                      <div className="mt-4 pt-3 border-t border-red-500/20">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="h-4 w-4 text-red-400" />
                          <span className="text-xs font-medium text-red-400 uppercase tracking-wide">NHTSA Safety Alerts</span>
                        </div>
                        {recommendations.nhtsaIntelligence.recallCount > 0 && (
                          <div className="flex items-center gap-2 mb-2 p-2 rounded bg-red-500/10 border border-red-500/20">
                            <span className="text-sm text-red-300 font-medium">{recommendations.nhtsaIntelligence.recallCount} active recall{recommendations.nhtsaIntelligence.recallCount !== 1 ? 's' : ''}</span>
                          </div>
                        )}
                        {recommendations.nhtsaIntelligence.recommendations.slice(0, 2).map((rec: NHTSARecommendation, idx: number) => (
                          <div key={idx} className="flex items-start gap-2 text-xs text-white/70 mb-1">
                            <span className="text-cyan-400 mt-0.5">-</span>
                            <span>{rec.action.slice(0, 80)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="h-9 text-xs border-blue-500/40 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300"
                      onClick={handleWhyClick}
                      data-testid={`button-why-${vehicle.id}`}
                    >
                      Why?
                    </Button>
                    <Button 
                      size="sm" 
                      className="h-9 text-xs" 
                      data-testid={`button-book-service-${vehicle.id}`}
                    >
                      Book Service
                    </Button>
                  </div>
                </div>
              </div>

              {/* Why Modal */}
              {showWhyModal && whyDetails && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-end">
                  <div className="bg-card w-full max-w-md p-6 rounded-t-2xl border border-blue-500/30 space-y-4 animate-in slide-in-from-bottom max-h-[80vh] overflow-y-auto"
                    style={{
                      background: 'linear-gradient(135deg, rgba(74, 107, 255, 0.1), rgba(0, 212, 255, 0.05))',
                      backdropFilter: 'blur(12px)'
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold">Service Details</h2>
                      <button onClick={() => setShowWhyModal(false)} className="text-muted-foreground hover:text-foreground">✕</button>
                    </div>
                    
                    <div className="space-y-4 text-sm">
                      <div>
                        <p className="text-muted-foreground mb-1">Overdue Services</p>
                        <p className="text-base font-semibold">{whyDetails.overdueCount}</p>
                      </div>
                      
                      <div>
                        <p className="text-muted-foreground mb-1">Estimated Cost Range</p>
                        <p className="text-base font-semibold">${whyDetails.costMin.toLocaleString()}-${whyDetails.costMax.toLocaleString()}</p>
                      </div>
                      
                      <div>
                        <p className="text-muted-foreground mb-1">Risk Level</p>
                        <Badge className={whyDetails.riskLevel === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}>
                          {whyDetails.riskLevel}
                        </Badge>
                      </div>
                      
                      <div>
                        <p className="text-muted-foreground mb-2">Services Due</p>
                        <div className="space-y-2">
                          {whyDetails.recommendations.slice(0, 5).map((rec: MaintenanceRecommendation, i: number) => (
                            <div key={i} className="p-2 rounded bg-muted/20 border border-muted/30">
                              <p className="text-xs font-medium">{rec.task}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <Button onClick={() => setShowWhyModal(false)} className="w-full">
                        Close
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </>
          );
        })()}

        {/* Critical Safety Alert - Clean design */}
        {recommendations.hasCriticalAlert && (
          <div className="relative px-5 py-4 rounded-lg border border-red-500/50 bg-red-500/10 mb-5 shadow-sm overflow-hidden">
            {/* Left red accent bar */}
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-red-500" />
            
            <div className="flex items-start gap-4 ml-2">
              <div className="p-2 rounded-lg bg-red-500/20 border border-red-500/40 flex-shrink-0">
                <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-red-500 text-base mb-1">
                  {recommendations.criticalMessage}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Critical maintenance items require immediate attention. Schedule service as soon as possible.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Explore Mechanics Near You Section */}
        {mechanics && mechanics.length > 0 ? (
          <div className="mb-8">
            {/* Section Header */}
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-muted/50 border border-muted/40">
                  <Wrench className="h-5 w-5 text-foreground" />
                </div>
                <h3 className="text-lg font-semibold">Explore Mechanics Near You</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                EvoSync recommends servicing with a certified mechanic near you based on your maintenance needs.
              </p>
            </div>
            
            {/* Mechanics Cards - Horizontal Scroll */}
            <div className="flex gap-4 overflow-x-auto pb-4 scroll-smooth">
              {mechanics.slice(0, 5).map((mechanic, idx) => {
                // Calculate AI recommendation tag
                const sortedByRating = [...mechanics].sort((a, b) => (parseFloat(b.rating || '4') - parseFloat(a.rating || '4')));
                const topRated = sortedByRating[0]?.id === mechanic.id;
                const isFirstCard = idx === 0;
                let recommendationTag = null;
                if (topRated && isFirstCard) recommendationTag = "Top Rated";
                else if (idx === 1) recommendationTag = "Best Match";
                else if (idx === 2) recommendationTag = "Closest";
                
                return (
                  <div
                    key={mechanic.id}
                    className="flex-shrink-0 w-72 rounded-xl border backdrop-blur-md overflow-hidden hover-elevate transition-all duration-300 relative"
                    style={{
                      background: 'rgba(8, 15, 32, 0.7)',
                      backdropFilter: 'blur(20px)',
                      borderColor: 'rgba(0, 212, 255, 0.3)',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1), 0 0 20px rgba(0, 212, 255, 0.15)'
                    }}
                    data-testid={`mechanic-card-${idx}`}
                  >
                    {/* AI Recommendation Tag */}
                    {recommendationTag && (
                      <div className="absolute top-3 right-3 z-20">
                        <Badge className="bg-gradient-to-r from-cyan-500/40 to-blue-500/40 text-cyan-300 border-cyan-500/50 text-xs font-semibold">
                          {recommendationTag}
                        </Badge>
                      </div>
                    )}

                    <div className="p-4 space-y-3">
                      {/* Header with name and rating */}
                      <div className="flex items-start justify-between gap-2 pr-12">
                        <div className="flex-1">
                          <h4 className="font-bold text-foreground mb-1.5 line-clamp-2">
                            {mechanic.businessName}
                          </h4>
                          <div className="flex items-center gap-2">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3 w-3 ${
                                    i < Math.floor(parseFloat(mechanic.rating || '4'))
                                      ? "fill-yellow-400 text-yellow-400"
                                      : "text-muted-foreground/30"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {mechanic.rating} ({mechanic.reviewCount} reviews)
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Address and Phone */}
                      <div className="space-y-1.5 text-xs">
                        {mechanic.address && (
                          <div className="flex items-start gap-2 text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5 text-cyan-400/60 flex-shrink-0 mt-0.5" />
                            <span className="line-clamp-2">{mechanic.address}</span>
                          </div>
                        )}
                        {mechanic.phone && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Phone className="h-3.5 w-3.5 text-cyan-400/60 flex-shrink-0" />
                            <span>{mechanic.phone}</span>
                          </div>
                        )}
                      </div>

                      {/* Services */}
                      {mechanic.services && mechanic.services.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {mechanic.services.slice(0, 2).map((service: string, i: number) => (
                            <Badge key={i} variant="secondary" className="text-xs bg-primary/20 text-primary border-primary/40">
                              {service}
                            </Badge>
                          ))}
                          {mechanic.services.length > 2 && (
                            <Badge variant="secondary" className="text-xs">
                              +{mechanic.services.length - 2}
                            </Badge>
                          )}
                        </div>
                      )}

                      {/* Years in Business */}
                      {mechanic.yearsInBusiness && (
                        <div className="text-xs text-cyan-400/80 font-semibold">
                          {mechanic.yearsInBusiness} years of experience
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2 border-t border-white/10">
                        <Button
                          asChild
                          size="sm"
                          className="flex-1 h-8 text-xs bg-cyan-500/20 text-cyan-400 border-cyan-500/40"
                          variant="outline"
                          data-testid={`button-view-mechanic-${idx}`}
                        >
                          <Link href={`/explore/mechanics/${mechanic.id}`}>
                            View Shop
                          </Link>
                        </Button>
                        <Button
                          asChild
                          size="sm"
                          className="flex-1 h-8 text-xs"
                          data-testid={`button-book-mechanic-${idx}`}
                        >
                          <Link href={`/explore/mechanics/${mechanic.id}`}>
                            Book Now
                          </Link>
                        </Button>
                      </div>

                      {/* Get Directions Button */}
                      {mechanic.address && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="w-full h-7 text-xs text-muted-foreground hover:text-foreground"
                          onClick={() => {
                            const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(
                              mechanic.address
                            )}`;
                            window.open(mapsUrl, "_blank");
                          }}
                          data-testid={`button-directions-${idx}`}
                        >
                          <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                          Get Directions
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* See More Mechanics Button */}
            <div className="flex justify-center mt-4">
              <Button
                asChild
                variant="outline"
                className="border-primary/40 hover:border-primary/60"
                data-testid="button-see-more-mechanics"
              >
                <Link href="/explore/mechanics">
                  See More Mechanics
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-lg border border-muted/40 bg-muted/10 text-center mb-6">
            <p className="text-sm text-muted-foreground mb-3">
              EvoSync could not find mechanics near you.
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <Button asChild variant="outline" size="sm" data-testid="button-search-wider-area">
                <Link href="/explore/mechanics">
                  Search Wider Area
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" data-testid="button-show-dealership">
                <Link href="/explore/mechanics">
                  Show Dealership Pricing
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" data-testid="button-show-diy">
                <Link href="/explore/mechanics">
                  Show DIY Guide
                </Link>
              </Button>
            </div>
          </div>
        )}

        {/* Recommendations Grid - Clean collapsible design */}
        <div className="space-y-3">
          {recommendations.recommendations.map((rec, idx) => {
            const config = priorityConfig[rec.priority];
            const Icon = config.icon;
            const isExpanded = expandedIndex === idx;

            return (
              <div key={idx} data-testid={`vehicle-${vehicle.id}-recommendation-${idx}`} className="border rounded-lg overflow-hidden shadow-sm" style={{ borderColor: config.colorHex + '50' }}>
                {/* Header - Collapsible Button */}
                <button
                  onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                  className={`w-full px-5 py-4 flex items-center justify-between hover-elevate transition-colors text-left`}
                  style={{ backgroundColor: config.lightBg }}
                  data-testid={`button-toggle-maintenance-${idx}`}
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    {/* Icon */}
                    <div className={`p-2.5 rounded-lg ${config.iconBg} border ${config.border} flex-shrink-0`}>
                      <Icon className={`h-5 w-5 ${config.color}`} />
                    </div>
                    
                    {/* Task info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground" style={{ fontSize: '16px' }}>
                        {rec.task}
                      </p>
                      <p className={`text-sm ${config.color}`}>
                        {rec.mileageRange || `Due at ${rec.mileageThreshold.toLocaleString()} miles`}
                      </p>
                    </div>
                  </div>
                  
                  {/* Badge and Toggle */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <StatusBadge status={rec.priority} label={config.label} />
                    <ChevronDown className={`h-5 w-5 ${config.color} transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>
                </button>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="border-t px-6 py-6" style={{ borderColor: config.colorHex + '30', backgroundColor: config.lightBg }}>
                    {/* Cost Comparison Section */}
                    <MaintenanceCostComparison 
                      serviceType={rec.task}
                      vehicle={vehicle}
                      mileage={recommendations.currentMileage}
                      priority={rec.priority}
                    />
                    
                    {/* AI Recommendation Section */}
                    <div className="mt-6 pt-6 border-t" style={{ borderColor: config.colorHex + '30' }}>
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-lg ${config.iconBg} border ${config.border} flex-shrink-0`}>
                          <TrendingDown className={`h-5 w-5 ${config.color}`} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-base mb-2">EvoSync Recommendation</h4>
                          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                            Based on your {vehicle.year} {vehicle.make} {vehicle.model}'s current mileage and maintenance history, we recommend scheduling this service at a local certified mechanic for optimal cost-effectiveness and quality service.
                          </p>
                          <Button asChild size="sm" data-testid={`button-view-mechanics-${idx}`}>
                            <Link href="/explore/mechanics">
                              View Mechanics
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
