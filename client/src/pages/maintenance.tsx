import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Calendar, Car, CheckCircle2, Clock, Gauge, Plus, Wrench } from "lucide-react";
import { Link } from "wouter";
import type { Vehicle } from "@shared/schema";

type MaintenanceRecommendation = {
  task: string;
  priority: "routine" | "due_soon" | "critical";
  mileageThreshold: number;
  mileageRange?: string;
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
};

export default function Maintenance() {
  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const { data: upcomingMaintenance, isLoading: upcomingLoading } = useQuery<any[]>({
    queryKey: ["/api/maintenance/upcoming"],
  });

  if (vehiclesLoading || upcomingLoading) {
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

      {/* Upcoming Scheduled Maintenance */}
      {upcomingMaintenance && upcomingMaintenance.length > 0 && (
        <Card className="border-primary/10 hover-elevate">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <CardTitle>Upcoming Scheduled Maintenance</CardTitle>
            </div>
            <CardDescription>
              Maintenance items approaching their due dates
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingMaintenance.slice(0, 5).map((item, idx) => {
                const isOverdue = item.dueStatus === 'overdue';
                const isDueSoon = item.dueStatus === 'due_soon';
                
                return (
                  <div
                    key={idx}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      isOverdue
                        ? "border-destructive/30 bg-destructive/10"
                        : isDueSoon
                        ? "border-yellow-500/30 bg-yellow-500/10"
                        : "border-green-500/30 bg-green-500/10"
                    }`}
                    data-testid={`upcoming-maintenance-${idx}`}
                  >
                    <div className="flex items-start gap-3 flex-1">
                      {isOverdue ? (
                        <AlertTriangle className="h-4 w-4 text-destructive flex-shrink-0 mt-0.5" />
                      ) : isDueSoon ? (
                        <Clock className="h-4 w-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{item.partName}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {item.vehicleName}
                          {item.nextDueMileage && ` • Due at ${item.nextDueMileage.toLocaleString()} mi`}
                        </p>
                      </div>
                    </div>
                    <Badge
                      className={`ml-2 ${
                        isOverdue
                          ? "bg-destructive text-white"
                          : isDueSoon
                          ? "bg-yellow-500 text-white"
                          : "bg-green-500 text-white"
                      }`}
                    >
                      {isOverdue ? "Overdue" : isDueSoon ? "Due Soon" : "Upcoming"}
                    </Badge>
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
  const { data: recommendations, isLoading } = useQuery<VehicleRecommendations>({
    queryKey: ["/api/maintenance/recommendations", vehicle.id],
  });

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
      iconBg: "bg-red-500/15",
      cardBg: "bg-gradient-to-br from-red-500/5 via-background to-background",
      border: "border-red-500/30",
      shadow: "shadow-[0_0_15px_rgba(239,68,68,0.15)]",
      badgeBg: "bg-red-500/20",
      badgeText: "text-red-400",
      badgeBorder: "border-red-500/40",
      badgeGlow: "shadow-[0_0_10px_rgba(239,68,68,0.3)]"
    },
    due_soon: {
      icon: Clock,
      color: "text-yellow-500",
      iconBg: "bg-yellow-500/15",
      cardBg: "bg-gradient-to-br from-yellow-500/5 via-background to-background",
      border: "border-yellow-500/30",
      shadow: "shadow-[0_0_15px_rgba(234,179,8,0.15)]",
      badgeBg: "bg-yellow-500/20",
      badgeText: "text-yellow-400",
      badgeBorder: "border-yellow-500/40",
      badgeGlow: "shadow-[0_0_10px_rgba(234,179,8,0.3)]"
    },
    routine: {
      icon: CheckCircle2,
      color: "text-primary",
      iconBg: "bg-primary/15",
      cardBg: "bg-gradient-to-br from-primary/5 via-background to-background",
      border: "border-primary/30",
      shadow: "shadow-[0_0_15px_rgba(0,212,255,0.15)]",
      badgeBg: "bg-primary/20",
      badgeText: "text-primary",
      badgeBorder: "border-primary/40",
      badgeGlow: "shadow-[0_0_10px_rgba(0,212,255,0.3)]"
    }
  };

  return (
    <Card className="border-primary/20 hover-elevate relative overflow-hidden backdrop-blur-md bg-gradient-to-br from-card/80 via-card to-card/60">
      {/* Cyberpunk gradient background layers */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
      <div className="absolute inset-0 opacity-30 pointer-events-none" style={{
        backgroundImage: `radial-gradient(circle at 20% 30%, rgba(0, 212, 255, 0.08) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.08) 0%, transparent 50%)`
      }} />
      
      <CardHeader className="relative z-10 border-b border-primary/20 pb-4 pt-5">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/20 backdrop-blur-sm border border-primary/30 shadow-[0_0_15px_rgba(0,212,255,0.2)]">
                <Car className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold tracking-tight mb-1.5">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </CardTitle>
                <CardDescription className="flex items-center gap-2 text-sm" style={{ opacity: 0.7 }}>
                  <Gauge className="h-4 w-4" />
                  <span className="font-semibold">{recommendations.currentMileage.toLocaleString()} miles</span>
                </CardDescription>
              </div>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="border-primary/40 hover:border-primary/60 self-start" data-testid={`button-view-vehicle-${vehicle.id}`}>
            <Link href={`/vehicles/${vehicle.id}/edit`}>
              View Vehicle
            </Link>
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="relative z-10 pt-6">
        {/* Critical Safety Alert - Polished with reduced padding and soft shadow */}
        {recommendations.hasCriticalAlert && (
          <div className="relative px-5 py-4 rounded-xl border-2 border-red-500/50 bg-gradient-to-br from-red-500/12 via-red-500/8 to-background/80 backdrop-blur-md mb-6 shadow-[0_4px_20px_rgba(239,68,68,0.25)] overflow-hidden">
            {/* Left red accent bar */}
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-red-500 via-red-400 to-red-500" />
            
            <div className="flex items-start gap-4 ml-3">
              <div className="p-2.5 rounded-lg bg-red-500/20 border border-red-500/35 shadow-[0_0_12px_rgba(239,68,68,0.25)]">
                <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-red-300 text-base mb-1.5">
                  {recommendations.criticalMessage}
                </p>
                <p className="text-sm text-muted-foreground/80 leading-relaxed">
                  Critical maintenance items require immediate attention. Schedule service as soon as possible.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Recommendations Grid - Premium floating card design */}
        <div className="grid gap-1.5">
          {recommendations.recommendations.map((rec, idx) => {
            const config = priorityConfig[rec.priority];
            const Icon = config.icon;
            
            // Determine left accent bar color
            const accentColor = rec.priority === 'critical' 
              ? 'bg-gradient-to-b from-red-500 via-red-400 to-red-500'
              : rec.priority === 'due_soon'
              ? 'bg-gradient-to-b from-yellow-500 via-yellow-400 to-yellow-500'
              : 'bg-gradient-to-b from-cyan-400 via-cyan-300 to-cyan-400';

            return (
              <div
                key={idx}
                className="group relative rounded-[14px] border overflow-hidden hover-elevate transition-all duration-300 shadow-[0_2px_12px_rgba(0,0,0,0.3)]"
                style={{
                  background: 'rgba(8, 15, 32, 0.6)',
                  backdropFilter: 'blur(18px)',
                  borderColor: 'rgba(255,255,255,0.05)'
                }}
                data-testid={`vehicle-${vehicle.id}-recommendation-${idx}`}
              >
                {/* Left accent bar (teal for routine, red for critical) */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${accentColor}`} />
                
                {/* Subtle neon edge glow on hover */}
                <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${config.shadow} pointer-events-none`} />
                
                <div className="relative z-10 p-5 ml-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      {/* Icon with neon background */}
                      <div className={`p-2.5 rounded-lg ${config.iconBg} border ${config.border} flex-shrink-0 shadow-md`}>
                        <Icon className={`h-5 w-5 ${config.color}`} />
                      </div>
                      
                      {/* Task info with improved hierarchy */}
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-foreground mb-1.5 leading-tight" style={{ fontSize: '15px' }}>
                          {rec.task}
                        </p>
                        <p className={`text-xs font-medium ${config.color}`} style={{ opacity: 0.68 }}>
                          {rec.mileageRange || `${rec.mileageThreshold.toLocaleString()} miles`}
                        </p>
                      </div>
                    </div>
                    
                    {/* Neon-themed badge with softer glow */}
                    <div className={`px-4 py-2 rounded-full ${config.badgeBg} border ${config.badgeBorder} backdrop-blur-sm flex-shrink-0`} style={{ boxShadow: rec.priority === 'critical' ? '0 0 8px rgba(239,68,68,0.25)' : rec.priority === 'due_soon' ? '0 0 8px rgba(234,179,8,0.25)' : '0 0 8px rgba(0,212,255,0.25)' }}>
                      <span className={`text-xs font-extrabold tracking-wider ${config.badgeText} uppercase`}>
                        {rec.priority.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
