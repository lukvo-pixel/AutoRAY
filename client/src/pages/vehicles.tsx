import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Car, Plus, Edit, Trash2, Fuel, Zap } from "lucide-react";
import { Link } from "wouter";
import type { Vehicle } from "@shared/schema";

export default function Vehicles() {
  const { data: vehicles, isLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-semibold mb-2">My Vehicles</h1>
          <p className="text-muted-foreground">
            Manage your vehicle fleet and track maintenance
          </p>
        </div>
        <Button asChild data-testid="button-add-vehicle">
          <Link href="/vehicles/new">
            <Plus className="h-4 w-4 mr-2" />
            Add Vehicle
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : vehicles && vehicles.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <Card key={vehicle.id} className="hover-elevate" data-testid={`card-vehicle-${vehicle.id}`}>
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-xl truncate">
                      {vehicle.nickname || `${vehicle.make} ${vehicle.model}`}
                    </CardTitle>
                    {vehicle.nickname && (
                      <CardDescription className="text-sm truncate mt-1">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </CardDescription>
                    )}
                  </div>
                  <Badge variant={vehicle.vehicleType === "electric" ? "default" : "secondary"}>
                    {vehicle.vehicleType === "electric" ? (
                      <Zap className="h-3 w-3 mr-1" />
                    ) : (
                      <Fuel className="h-3 w-3 mr-1" />
                    )}
                    {vehicle.vehicleType.toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground mb-1">Year</p>
                    <p className="font-medium font-mono">{vehicle.year}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Mileage</p>
                    <p className="font-medium font-mono">
                      {vehicle.currentMileage.toLocaleString()}
                    </p>
                  </div>
                  {vehicle.color && (
                    <div>
                      <p className="text-muted-foreground mb-1">Color</p>
                      <p className="font-medium">{vehicle.color}</p>
                    </div>
                  )}
                  {vehicle.licensePlate && (
                    <div>
                      <p className="text-muted-foreground mb-1">License Plate</p>
                      <p className="font-medium font-mono">{vehicle.licensePlate}</p>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2 pt-2">
                  <Button asChild variant="outline" size="sm" className="flex-1" data-testid={`button-edit-${vehicle.id}`}>
                    <Link href={`/vehicles/${vehicle.id}/edit`}>
                      <Edit className="h-3 w-3 mr-2" />
                      Edit
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm" className="flex-1" data-testid={`button-view-${vehicle.id}`}>
                    <Link href={`/vehicles/${vehicle.id}`}>
                      View Details
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-16">
            <Car className="h-20 w-20 text-muted-foreground mx-auto mb-6" />
            <h2 className="text-2xl font-semibold mb-3">No vehicles yet</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Start tracking your vehicle maintenance by adding your first vehicle.
              Whether it's gas or electric, we've got you covered.
            </p>
            <Button asChild size="lg" data-testid="button-add-first-vehicle">
              <Link href="/vehicles/new">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Vehicle
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
