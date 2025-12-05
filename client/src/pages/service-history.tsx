import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { History, Plus, Filter, Wrench, Search, Download, Trash2, ArrowUpDown, DollarSign, TrendingUp, Calendar } from "lucide-react";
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
import { useState, useMemo } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type SortField = 'date' | 'cost' | 'mileage';
type SortDirection = 'asc' | 'desc';

export default function ServiceHistory() {
  const { toast } = useToast();
  const [filterVehicle, setFilterVehicle] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<string | null>(null);

  const { data: maintenanceRecords, isLoading: recordsLoading } = useQuery<MaintenanceRecord[]>({
    queryKey: ["/api/maintenance"],
  });

  const { data: vehicles } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/maintenance/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance/recent"] });
      toast({
        title: "Success",
        description: "Maintenance record deleted successfully",
      });
      setDeleteDialogOpen(false);
      setRecordToDelete(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete maintenance record",
        variant: "destructive",
      });
    },
  });

  const handleDeleteClick = (id: string) => {
    setRecordToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (recordToDelete) {
      deleteMutation.mutate(recordToDelete);
    }
  };

  // Get vehicle name by ID
  const getVehicleName = (vehicleId: string) => {
    const vehicle = vehicles?.find(v => v.id === vehicleId);
    if (!vehicle) return "Unknown Vehicle";
    return vehicle.nickname || `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  };

  // Filter, search, and sort records
  const processedRecords = useMemo(() => {
    let records = maintenanceRecords || [];

    // Filter by vehicle
    if (filterVehicle !== "all") {
      records = records.filter(r => r.vehicleId === filterVehicle);
    }

    // Filter by category
    if (filterCategory !== "all") {
      records = records.filter(r => r.category === filterCategory);
    }

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      records = records.filter(r =>
        r.partName.toLowerCase().includes(query) ||
        r.category.toLowerCase().includes(query) ||
        r.serviceType.toLowerCase().includes(query) ||
        (r.notes && r.notes.toLowerCase().includes(query)) ||
        getVehicleName(r.vehicleId).toLowerCase().includes(query)
      );
    }

    // Sort
    records = [...records].sort((a, b) => {
      let comparison = 0;
      
      if (sortField === 'date') {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortField === 'cost') {
        comparison = (a.cost || 0) - (b.cost || 0);
      } else if (sortField === 'mileage') {
        comparison = a.mileage - b.mileage;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return records;
  }, [maintenanceRecords, filterVehicle, filterCategory, searchQuery, sortField, sortDirection, vehicles]);

  // Analytics
  const analytics = useMemo(() => {
    if (!maintenanceRecords || maintenanceRecords.length === 0) {
      return {
        totalSpent: 0,
        averageCost: 0,
        recordCount: 0,
        mostCommonService: "N/A",
      };
    }

    const totalSpent = maintenanceRecords.reduce((sum, r) => sum + (r.cost || 0), 0) / 100;
    const recordCount = maintenanceRecords.length;
    const averageCost = totalSpent / recordCount;

    // Find most common service type
    const serviceCounts: Record<string, number> = {};
    maintenanceRecords.forEach(r => {
      serviceCounts[r.serviceType] = (serviceCounts[r.serviceType] || 0) + 1;
    });
    const mostCommonService = Object.entries(serviceCounts)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || "N/A";

    return { totalSpent, averageCost, recordCount, mostCommonService };
  }, [maintenanceRecords]);

  // Get unique categories (filter out empty/falsy values)
  const categories = Array.from(new Set(
    maintenanceRecords?.map(r => r.category).filter(c => c && c.trim()) || []
  ));

  // Export to CSV
  const exportToCSV = () => {
    if (!processedRecords || processedRecords.length === 0) {
      toast({
        title: "No data",
        description: "No records to export",
        variant: "destructive",
      });
      return;
    }

    const headers = ["Date", "Vehicle", "Part", "Category", "Service Type", "Mileage", "Cost", "Notes"];
    const rows = processedRecords.map(r => [
      format(new Date(r.date), "yyyy-MM-dd"),
      getVehicleName(r.vehicleId),
      r.partName,
      r.category,
      r.serviceType,
      r.mileage.toString(),
      r.cost ? `$${(r.cost / 100).toFixed(2)}` : "",
      r.notes || "",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `maintenance-history-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Success",
      description: "Maintenance history exported successfully",
    });
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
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
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={exportToCSV}
            disabled={!processedRecords || processedRecords.length === 0}
            data-testid="button-export-csv"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button asChild data-testid="button-add-maintenance">
            <Link href="/maintenance/new">
              <Plus className="h-4 w-4 mr-2" />
              Log Maintenance
            </Link>
          </Button>
        </div>
      </div>

      {/* Analytics Summary */}
      {maintenanceRecords && maintenanceRecords.length > 0 && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="service-history-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">Total Records</CardTitle>
              <History className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.recordCount}</div>
            </CardContent>
          </Card>
          
          <Card className="service-history-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${analytics.totalSpent.toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card className="service-history-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">Avg. Cost</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${analytics.averageCost.toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card className="service-history-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">Common Service</CardTitle>
              <Wrench className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold truncate">{analytics.mostCommonService}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search Bar */}
      {maintenanceRecords && maintenanceRecords.length > 0 && (
        <Card className="service-history-card">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by part, category, service type, notes, or vehicle..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      {maintenanceRecords && maintenanceRecords.length > 0 && (
        <Card className="service-history-card">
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
                    <SelectValue placeholder="All Vehicles" />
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
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.length > 0 && categories.map((category) => (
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
      <Card className="service-history-card hidden md:block">
        <CardHeader>
          <CardTitle>Maintenance Records</CardTitle>
          <CardDescription>
            {processedRecords?.length || 0} records found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recordsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : processedRecords && processedRecords.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleSort('date')}
                      className="hover-elevate -ml-3"
                      data-testid="sort-date"
                    >
                      Date
                      <ArrowUpDown className="ml-2 h-3 w-3" />
                    </Button>
                  </TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Part</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Service Type</TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleSort('mileage')}
                      className="hover-elevate -ml-3"
                      data-testid="sort-mileage"
                    >
                      Mileage
                      <ArrowUpDown className="ml-2 h-3 w-3" />
                    </Button>
                  </TableHead>
                  <TableHead className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleSort('cost')}
                      className="hover-elevate -mr-3"
                      data-testid="sort-cost"
                    >
                      Cost
                      <ArrowUpDown className="ml-2 h-3 w-3" />
                    </Button>
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {processedRecords.map((record) => (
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
                      <Badge variant="outline">{record.serviceType}</Badge>
                    </TableCell>
                    <TableCell className="font-mono">
                      {record.mileage.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {record.cost ? `$${(record.cost / 100).toFixed(2)}` : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteClick(record.id)}
                        className="h-8 w-8"
                        data-testid={`button-delete-${record.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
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
              <Card key={i} className="service-history-card">
                <CardContent className="p-4">
                  <Skeleton className="h-24 w-full" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : processedRecords && processedRecords.length > 0 ? (
          processedRecords.map((record) => (
            <Card key={record.id} className="service-history-card" data-testid={`card-maintenance-${record.id}`}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{record.partName}</h3>
                    <p className="text-sm text-muted-foreground truncate">
                      {getVehicleName(record.vehicleId)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="outline">{record.serviceType}</Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteClick(record.id)}
                      className="h-8 w-8"
                      data-testid={`button-delete-mobile-${record.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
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
          <Card className="service-history-card">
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Maintenance Record?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this maintenance record from your service history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
