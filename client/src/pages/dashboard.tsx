import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Car, Wrench, Calendar, TrendingUp, Plus, ArrowRight, Zap } from "lucide-react";
import { Link } from "wouter";
import type { Vehicle, MaintenanceRecord } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const { data: recentMaintenance, isLoading: maintenanceLoading } = useQuery<MaintenanceRecord[]>({
    queryKey: ["/api/maintenance/recent"],
  });

  const stats = {
    totalVehicles: vehicles?.length || 0,
    servicesThisMonth: 0,
    nextServiceDue: null,
    totalMileage: vehicles?.reduce((sum, v) => sum + v.currentMileage, 0) || 0,
  };

  const statCards = [
    { 
      title: "Total Vehicles", 
      value: stats.totalVehicles, 
      icon: Car, 
      color: "primary",
      gradient: "from-primary/20 to-primary/5",
      description: "Registered vehicles"
    },
    { 
      title: "Services This Month", 
      value: stats.servicesThisMonth, 
      icon: Wrench, 
      color: "accent",
      gradient: "from-accent/20 to-accent/5",
      description: "Completed services"
    },
    { 
      title: "Next Service Due", 
      value: "--", 
      icon: Calendar, 
      color: "chart-2",
      gradient: "from-chart-2/20 to-chart-2/5",
      description: "No upcoming services"
    },
    { 
      title: "Total Mileage", 
      value: stats.totalMileage.toLocaleString(), 
      icon: TrendingUp, 
      color: "secondary",
      gradient: "from-secondary/20 to-secondary/5",
      description: "Across all vehicles"
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header with futuristic accent */}
      <div className="relative">
        <div className="absolute -top-20 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-2">
            Command Center
          </h1>
          <p className="text-muted-foreground text-lg">
            Real-time overview of your fleet and maintenance operations
          </p>
        </div>
      </div>

      {/* Quick Stats - Enhanced */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => (
          <Card 
            key={index} 
            className={`hover-elevate backdrop-blur-sm relative overflow-hidden group ${
              stat.color === "primary" 
                ? "border-primary/10 bg-gradient-to-br from-primary/20 to-primary/5"
                : stat.color === "accent"
                ? "border-accent/10 bg-gradient-to-br from-accent/20 to-accent/5"
                : stat.color === "chart-2"
                ? "border-chart-2/10 bg-gradient-to-br from-chart-2/20 to-chart-2/5"
                : "border-secondary/10 bg-gradient-to-br from-secondary/20 to-secondary/5"
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${
                stat.color === "primary"
                  ? "bg-primary/10"
                  : stat.color === "accent"
                  ? "bg-accent/10"
                  : stat.color === "chart-2"
                  ? "bg-chart-2/10"
                  : "bg-secondary/10"
              }`}>
                <stat.icon className={`h-4 w-4 ${
                  stat.color === "primary"
                    ? "text-primary"
                    : stat.color === "accent"
                    ? "text-accent"
                    : stat.color === "chart-2"
                    ? "text-chart-2"
                    : "text-secondary"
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
                    className="text-3xl font-bold font-mono mb-1" 
                    data-testid={index === 0 ? "stat-total-vehicles" : index === 1 ? "stat-services-month" : index === 3 ? "stat-total-mileage" : undefined}
                  >
                    {stat.value}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {stat.description}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks to manage your vehicles
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild className="w-full justify-start" data-testid="button-add-vehicle">
              <Link href="/vehicles/new">
                <Plus className="h-4 w-4 mr-2" />
                Add New Vehicle
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start" data-testid="button-log-maintenance">
              <Link href="/maintenance/new">
                <Wrench className="h-4 w-4 mr-2" />
                Log Maintenance
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Latest maintenance records
            </CardDescription>
          </CardHeader>
          <CardContent>
            {maintenanceLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : recentMaintenance && recentMaintenance.length > 0 ? (
              <div className="space-y-3">
                {recentMaintenance.slice(0, 5).map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between p-3 rounded-lg border hover-elevate"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{record.partName}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(record.date), "MMM d, yyyy")} • {record.mileage.toLocaleString()} mi
                      </p>
                    </div>
                    <Badge variant="outline">{record.serviceType}</Badge>
                  </div>
                ))}
                <Button asChild variant="ghost" className="w-full" data-testid="button-view-all-history">
                  <Link href="/history">
                    View All History
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <Wrench className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">No maintenance records yet</p>
                <Button asChild variant="outline" className="mt-4" size="sm" data-testid="button-add-first-maintenance">
                  <Link href="/maintenance/new">
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Record
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* My Vehicles - Enhanced */}
      <Card className="border-primary/10 bg-card/50 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
        
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap relative z-10">
          <div>
            <CardTitle className="text-xl">My Fleet</CardTitle>
            <CardDescription>
              Manage your vehicle collection
            </CardDescription>
          </div>
          <Button asChild size="sm" className="glow-hover" data-testid="button-view-all-vehicles">
            <Link href="/vehicles">
              View All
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
                      ? "border-l-chart-2 bg-gradient-to-br from-chart-2/5 to-transparent" 
                      : "border-l-primary bg-gradient-to-br from-primary/5 to-transparent"
                  }`}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <CardHeader className="pb-3 relative z-10">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base truncate flex items-center gap-2">
                          {vehicle.nickname || `${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                          {vehicle.vehicleType === "electric" && <Zap className="h-3 w-3 text-chart-2" />}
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
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-mono font-bold">
                        {vehicle.currentMileage.toLocaleString()}
                      </span>
                      <span className="text-sm text-muted-foreground">miles</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-primary/20 blur-2xl" />
                <Car className="relative h-20 w-20 text-primary mx-auto mb-4" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No vehicles yet</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
                Start building your fleet by adding your first vehicle to AutoRAI
              </p>
              <Button asChild className="glow-primary" data-testid="button-add-first-vehicle">
                <Link href="/vehicles/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Vehicle
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
