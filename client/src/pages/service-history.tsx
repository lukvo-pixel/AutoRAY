import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { History, Plus, Filter, Wrench } from "lucide-react";
import { Link } from "wouter";
import type { MaintenanceRecord, Vehicle } from "@shared/schema";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function ServiceHistory() {
  const [filterVehicle, setFilterVehicle] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");

  const { data: maintenanceRecords, isLoading: recordsLoading } = useQuery<MaintenanceRecord[]>({
    queryKey: ["/api/maintenance"],
  });

  const { data: vehicles } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  // Filter records
  const filteredRecords = maintenanceRecords?.filter((record) => {
    if (filterVehicle !== "all" && record.vehicleId !== filterVehicle) return false;
    if (filterCategory !== "all" && record.category !== filterCategory) return false;
    return true;
  });

  // Get unique categories
  const categories = [...new Set(maintenanceRecords?.map(r => r.category) || [])];

  // Get vehicle name by ID
  const getVehicleName = (vehicleId: string) => {
    const vehicle = vehicles?.find(v => v.id === vehicleId);
    if (!vehicle) return "Unknown Vehicle";
    return vehicle.nickname || `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Service History</h1>
          <p className="text-muted-foreground">
            Complete maintenance records for all your vehicles
          </p>
        </div>
        <Button asChild data-testid="button-add-maintenance">
          <Link href="/maintenance/new">
            <Plus className="h-4 w-4 mr-2" />
            Log Maintenance
          </Link>
        </Button>
      </div>

      {/* Filters */}
      {maintenanceRecords && maintenanceRecords.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium mb-2 block">Vehicle</label>
                <Select value={filterVehicle} onValueChange={setFilterVehicle}>
                  <SelectTrigger data-testid="filter-vehicle">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Vehicles</SelectItem>
                    {vehicles?.map((vehicle) => (
                      <SelectItem key={vehicle.id} value={vehicle.id}>
                        {vehicle.nickname || `${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Category</label>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger data-testid="filter-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Table View (Desktop) */}
      <Card className="hidden md:block">
        <CardHeader>
          <CardTitle>Maintenance Records</CardTitle>
          <CardDescription>
            {filteredRecords?.length || 0} records found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recordsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredRecords && filteredRecords.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Part</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Service Type</TableHead>
                  <TableHead>Mileage</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => (
                  <TableRow key={record.id} data-testid={`row-maintenance-${record.id}`}>
                    <TableCell className="font-mono text-sm">
                      {format(new Date(record.date), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="font-medium">
                      {getVehicleName(record.vehicleId)}
                    </TableCell>
                    <TableCell>{record.partName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{record.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge>{record.serviceType}</Badge>
                    </TableCell>
                    <TableCell className="font-mono">
                      {record.mileage.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {record.cost ? `$${(record.cost / 100).toFixed(2)}` : "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <History className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No records found</h3>
              <p className="text-sm text-muted-foreground mb-6">
                {filterVehicle !== "all" || filterCategory !== "all"
                  ? "Try adjusting your filters"
                  : "Start tracking by logging your first maintenance record"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Card View (Mobile) */}
      <div className="md:hidden space-y-4">
        {recordsLoading ? (
          <>
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-24 w-full" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : filteredRecords && filteredRecords.length > 0 ? (
          filteredRecords.map((record) => (
            <Card key={record.id} data-testid={`card-maintenance-${record.id}`}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{record.partName}</h3>
                    <p className="text-sm text-muted-foreground truncate">
                      {getVehicleName(record.vehicleId)}
                    </p>
                  </div>
                  <Badge>{record.serviceType}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Date:</span>{" "}
                    <span className="font-mono">{format(new Date(record.date), "MMM d, yyyy")}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Mileage:</span>{" "}
                    <span className="font-mono">{record.mileage.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Category:</span>{" "}
                    {record.category}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Cost:</span>{" "}
                    <span className="font-mono">
                      {record.cost ? `$${(record.cost / 100).toFixed(2)}` : "-"}
                    </span>
                  </div>
                </div>
                {record.notes && (
                  <p className="text-sm text-muted-foreground pt-2 border-t">
                    {record.notes}
                  </p>
                )}
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <Wrench className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No records found</h3>
              <p className="text-sm text-muted-foreground mb-6">
                {filterVehicle !== "all" || filterCategory !== "all"
                  ? "Try adjusting your filters"
                  : "Start tracking by logging your first maintenance record"}
              </p>
              <Button asChild data-testid="button-add-first-maintenance">
                <Link href="/maintenance/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Log First Record
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
