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
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Full Maintenance Plan</h1>
          <p className="text-muted-foreground mt-1">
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

  return (
    <Card className="border-primary/10 hover-elevate relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
      <CardHeader className="relative z-10">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Car className="h-5 w-5 text-primary" />
              <CardTitle>
                {vehicle.year} {vehicle.make} {vehicle.model}
              </CardTitle>
            </div>
            <CardDescription className="flex items-center gap-2 mt-1">
              <Gauge className="h-3 w-3" />
              {recommendations.currentMileage.toLocaleString()} miles
            </CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm" data-testid={`button-view-vehicle-${vehicle.id}`}>
            <Link href={`/vehicles/${vehicle.id}/edit`}>
              View Vehicle
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="relative z-10">
        {/* Critical Safety Alert */}
        {recommendations.hasCriticalAlert && (
          <div className="p-4 rounded-lg border-2 border-destructive/50 bg-destructive/10 backdrop-blur-sm mb-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-destructive text-sm mb-1">
                  {recommendations.criticalMessage}
                </p>
                <p className="text-xs text-muted-foreground">
                  Critical maintenance due. Do not ignore - schedule service immediately.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Recommendations List */}
        <div className="space-y-2">
          {recommendations.recommendations.map((rec, idx) => {
            const config = priorityConfig[rec.priority];
            const Icon = config.icon;

            return (
              <div
                key={idx}
                className={`flex items-center justify-between p-3 rounded-lg border ${config.border} ${config.bg}`}
                data-testid={`vehicle-${vehicle.id}-recommendation-${idx}`}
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
          })}
        </div>
      </CardContent>
    </Card>
  );
}
