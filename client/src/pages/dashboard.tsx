import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Car, Wrench, Calendar, TrendingUp, Plus, ArrowRight } from "lucide-react";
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
    servicesThisMonth: 0, // Will be calculated from maintenance records
    nextServiceDue: null,
    totalMileage: vehicles?.reduce((sum, v) => sum + v.currentMileage, 0) || 0,
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your vehicles and maintenance schedule
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Vehicles</CardTitle>
            <Car className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {vehiclesLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-2xl font-bold font-mono" data-testid="stat-total-vehicles">
                  {stats.totalVehicles}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Registered vehicles
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Services This Month</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {maintenanceLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-2xl font-bold font-mono" data-testid="stat-services-month">
                  {stats.servicesThisMonth}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Completed services
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Service Due</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">--</div>
            <p className="text-xs text-muted-foreground mt-1">
              No upcoming services
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Mileage</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {vehiclesLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold font-mono" data-testid="stat-total-mileage">
                  {stats.totalMileage.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Across all vehicles
                </p>
              </>
            )}
          </CardContent>
        </Card>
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

      {/* My Vehicles */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
          <div>
            <CardTitle>My Vehicles</CardTitle>
            <CardDescription>
              Manage your vehicle fleet
            </CardDescription>
          </div>
          <Button asChild size="sm" data-testid="button-view-all-vehicles">
            <Link href="/vehicles">
              View All
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {vehiclesLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
            </div>
          ) : vehicles && vehicles.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {vehicles.slice(0, 3).map((vehicle) => (
                <Card key={vehicle.id} className="hover-elevate">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base truncate">
                          {vehicle.nickname || `${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                        </CardTitle>
                        {vehicle.nickname && (
                          <CardDescription className="text-xs truncate">
                            {vehicle.year} {vehicle.make} {vehicle.model}
                          </CardDescription>
                        )}
                      </div>
                      <Badge variant={vehicle.vehicleType === "electric" ? "default" : "secondary"}>
                        {vehicle.vehicleType.toUpperCase()}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-muted-foreground">
                      <span className="font-mono font-medium">
                        {vehicle.currentMileage.toLocaleString()}
                      </span>{" "}
                      miles
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Car className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No vehicles yet</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Get started by adding your first vehicle
              </p>
              <Button asChild data-testid="button-add-first-vehicle">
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
