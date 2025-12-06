import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Car, Plus, Edit, Trash2, Fuel, Zap, Gauge, Layers, FileText, Image, Download, X, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { Link } from "wouter";
import type { Vehicle, VehicleMileageLog, VehicleDocument } from "@shared/schema";
import { useState, useEffect } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { format } from "date-fns";
import { CarHologramViewer } from "@/components/car-hologram-viewer";

// Helper function to get hologram model path based on vehicle
function getVehicleModelPath(vehicle: Vehicle): string {
  const query = `${vehicle.year || ""} ${vehicle.make || ""} ${vehicle.model || ""}`.trim().toLowerCase();
  
  // Map specific vehicles to models
  if (query.includes("acura") && query.includes("tlx")) return "/models/acura_tlx.glb";
  if (query.includes("acura") && query.includes("rlx")) return "/models/acura_rlx.glb";
  if (query.includes("acura") && query.includes("ilx")) return "/models/acura_ilx.glb";
  if (query.includes("infiniti") || query.includes("g37")) return "/models/2012_infiniti_g37_sedan.glb";
  if (query.includes("corolla")) return "/models/2021_toyota_corolla.glb";
  if (query.includes("prius")) return "/models/toyota_prius.glb";
  if (query.includes("ferrari")) return "/models/buggy_sports_car.glb";
  
  // Default
  return "/models/sedan_generic.glb";
}

// Separate component for vehicle card to properly use hooks
function VehicleCard({ 
  vehicle, 
  vehicleDocuments,
  expandedDocuments,
  toggleDocumentsExpanded,
  deleteDocumentMutation,
  setSelectedVehicle,
  setMileageDialogOpen,
  setVehicleToDelete,
  setDeleteDialogOpen,
}: {
  vehicle: Vehicle;
  vehicleDocuments: Record<string, VehicleDocument[]>;
  expandedDocuments: Set<string>;
  toggleDocumentsExpanded: (id: string) => void;
  deleteDocumentMutation: any;
  setSelectedVehicle: (v: Vehicle) => void;
  setMileageDialogOpen: (v: boolean) => void;
  setVehicleToDelete: (v: Vehicle) => void;
  setDeleteDialogOpen: (v: boolean) => void;
}) {
  const { data: specs } = useQuery<any>({
    queryKey: ["/api/vehicle-specs", vehicle.id],
  });

  return (
    <Card className="glass hover-elevate" data-testid={`card-vehicle-${vehicle.id}`}>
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
            {specs?.engine && (
              <p className="text-xs text-muted-foreground mt-1">{specs.engine}</p>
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
        {/* 3D Hologram Preview */}
        <Link href={`/car-hologram?car=${encodeURIComponent(`${vehicle.year} ${vehicle.make} ${vehicle.model}`)}`}>
          <div className="hologram-container h-48 relative cursor-pointer group" data-testid={`hologram-preview-${vehicle.id}`}>
            <CarHologramViewer 
              modelPath={getVehicleModelPath(vehicle)}
              autoRotate={true}
              initialDistance={1.0}
              className="w-full h-full hologram-car"
            />
            <div className="hologram-grid" />
            <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-md flex items-center gap-1.5 text-xs text-primary border border-primary/30">
              <Layers className="h-3 w-3" />
              <span>View 3D</span>
            </div>
          </div>
        </Link>
        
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
        
        {/* Documents Section */}
        {(vehicleDocuments[vehicle.id]?.length ?? 0) > 0 && (
          <div className="border-t pt-4 space-y-2">
            <button
              onClick={() => toggleDocumentsExpanded(vehicle.id)}
              className="flex items-center justify-between w-full text-sm font-medium hover:text-primary transition-colors"
              data-testid={`button-toggle-docs-${vehicle.id}`}
            >
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary opacity-70" />
                <span>Documents ({vehicleDocuments[vehicle.id]?.length || 0})</span>
              </div>
              {expandedDocuments.has(vehicle.id) ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
            {expandedDocuments.has(vehicle.id) && (
              <div className="space-y-2 mt-2">
                {vehicleDocuments[vehicle.id]?.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-2 p-2 bg-white/5 rounded-md border border-white/10"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <Image className="h-4 w-4 flex-shrink-0 text-primary/70" />
                      <span className="text-xs truncate">{doc.fileName}</span>
                    </div>
                    <button
                      onClick={() => deleteDocumentMutation.mutate(doc.id)}
                      disabled={deleteDocumentMutation.isPending}
                      className="text-red-500 hover:text-red-600 disabled:opacity-50"
                      data-testid={`button-delete-doc-${doc.id}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="border-t pt-4 flex gap-2">
          <Button
            onClick={() => {
              setSelectedVehicle(vehicle);
              setMileageDialogOpen(true);
            }}
            variant="outline"
            size="sm"
            className="flex-1"
            data-testid={`button-update-mileage-${vehicle.id}`}
          >
            <Gauge className="h-3 w-3 mr-1" />
            Update Mileage
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="flex-1"
            data-testid={`button-edit-vehicle-${vehicle.id}`}
          >
            <Link href={`/vehicles/${vehicle.id}/edit`}>
              <Edit className="h-3 w-3 mr-1" />
              Edit
            </Link>
          </Button>
          <Button
            onClick={() => {
              setVehicleToDelete(vehicle);
              setDeleteDialogOpen(true);
            }}
            variant="destructive"
            size="sm"
            data-testid={`button-delete-vehicle-${vehicle.id}`}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Vehicles() {
  const { data: vehicles, isLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });
  const { data: recommendations, isLoading: recommendationsLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles/recommendations"],
    enabled: !!vehicles && vehicles.length > 0,
  });
  const { toast } = useToast();
  const [mileageDialogOpen, setMileageDialogOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [newMileage, setNewMileage] = useState("");
  const [mileageHistory, setMileageHistory] = useState<VehicleMileageLog[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null);
  const [vehicleDocuments, setVehicleDocuments] = useState<Record<string, VehicleDocument[]>>({});
  const [expandedDocuments, setExpandedDocuments] = useState<Set<string>>(new Set());
  const [loadingDocs, setLoadingDocs] = useState<Set<string>>(new Set());

  // Set active vehicle to first vehicle when page loads
  useEffect(() => {
    if (vehicles && vehicles.length > 0) {
      const firstVehicleId = vehicles[0].id;
      localStorage.setItem("dashboard-activeVehicleId", firstVehicleId);
      // Fetch documents for all vehicles on initial load
      vehicles.forEach(vehicle => fetchDocumentsForVehicle(vehicle.id));
    }
  }, [vehicles]);

  const fetchDocumentsForVehicle = async (vehicleId: string) => {
    try {
      setLoadingDocs(prev => new Set([...prev, vehicleId]));
      const response = await fetch(`/api/vehicles/${vehicleId}/documents`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setVehicleDocuments(prev => ({ ...prev, [vehicleId]: data }));
      }
    } catch (error) {
      console.error("Failed to fetch documents:", error);
    } finally {
      setLoadingDocs(prev => {
        const updated = new Set(prev);
        updated.delete(vehicleId);
        return updated;
      });
    }
  };

  const toggleDocumentsExpanded = (vehicleId: string) => {
    setExpandedDocuments(prev => {
      const updated = new Set(prev);
      if (updated.has(vehicleId)) {
        updated.delete(vehicleId);
      } else {
        updated.add(vehicleId);
      }
      return updated;
    });
  };

  // Fetch mileage history when a vehicle is selected
  useEffect(() => {
    const fetchMileageHistory = async () => {
      if (!selectedVehicle) {
        setMileageHistory([]);
        return;
      }
      
      setLoadingHistory(true);
      try {
        const response = await fetch(`/api/vehicles/${selectedVehicle.id}/mileage-history`, {
          credentials: 'include',
        });
        if (response.ok) {
          const data = await response.json();
          setMileageHistory(data);
        }
      } catch (error) {
        console.error("Failed to fetch mileage history:", error);
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchMileageHistory();
  }, [selectedVehicle, mileageDialogOpen]);

  const updateMileageMutation = useMutation({
    mutationFn: async ({ vehicleId, mileage }: { vehicleId: string; mileage: number }) => {
      return await apiRequest("PATCH", `/api/vehicles/${vehicleId}/mileage`, { mileage });
    },
    onSuccess: (_data, variables) => {
      // Ensure active vehicle is set to the updated vehicle
      localStorage.setItem("dashboard-activeVehicleId", variables.vehicleId);
      
      // TARGETED CACHE INVALIDATION: Only refresh queries that exist and are affected by mileage change
      // Vehicle data (critical - mileage is on the vehicle object)
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicle-specs", variables.vehicleId] });
      
      // Maintenance data (affected by mileage thresholds)
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance/recommendations", variables.vehicleId] });
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance/upcoming"] });
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance/recent"] });
      
      // AI & Analytics data (scoped by vehicle ID)
      queryClient.invalidateQueries({ queryKey: ["/api/predictions", variables.vehicleId] });
      queryClient.invalidateQueries({ queryKey: ["/api/system-health", variables.vehicleId] });
      queryClient.invalidateQueries({ queryKey: ["/api/forecasts", variables.vehicleId] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics", variables.vehicleId] });
      queryClient.invalidateQueries({ queryKey: ["/api/ai/predictions-cache", variables.vehicleId] });
      queryClient.invalidateQueries({ queryKey: ["/api/ai/analytics-cache", variables.vehicleId] });
      
      // Smart analytics uses mileage in query key, so invalidate with partial match
      queryClient.invalidateQueries({ 
        predicate: (query) => 
          Array.isArray(query.queryKey) && 
          query.queryKey[0] === "smart-analytics" && 
          query.queryKey[1] === variables.vehicleId
      });
      
      toast({
        title: "Dashboard Updated",
        description: "All vehicle health metrics have been recalculated",
      });
      setMileageDialogOpen(false);
      setNewMileage("");
      setSelectedVehicle(null);
      setMileageHistory([]);
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to update mileage",
        variant: "destructive",
      });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: async (docId: string) => {
      return await apiRequest("DELETE", `/api/vehicles/documents/${docId}`);
    },
    onSuccess: () => {
      if (selectedVehicle) {
        fetchDocumentsForVehicle(selectedVehicle.id);
      }
      toast({
        title: "Success",
        description: "Document deleted successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete document",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (vehicleId: string) => {
      return await apiRequest("DELETE", `/api/vehicles/${vehicleId}`);
    },
    onSuccess: () => {
      // Reset active vehicle if the deleted one was active
      const activeId = localStorage.getItem("dashboard-activeVehicleId");
      if (activeId === vehicleToDelete?.id) {
        localStorage.removeItem("dashboard-activeVehicleId");
      }
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance/recent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance/upcoming"] });
      toast({
        title: "Success",
        description: "Vehicle deleted successfully",
      });
      setDeleteDialogOpen(false);
      setVehicleToDelete(null);
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to delete vehicle",
        variant: "destructive",
      });
    },
  });

  const handleUpdateMileage = () => {
    if (!selectedVehicle || !newMileage) return;
    
    const mileage = parseInt(newMileage);
    if (isNaN(mileage) || mileage < 0) {
      toast({
        title: "Invalid Mileage",
        description: "Please enter a valid mileage value",
        variant: "destructive",
      });
      return;
    }

    if (mileage < selectedVehicle.currentMileage) {
      toast({
        title: "Invalid Mileage",
        description: "New mileage cannot be less than current mileage",
        variant: "destructive",
      });
      return;
    }

    updateMileageMutation.mutate({
      vehicleId: selectedVehicle.id,
      mileage,
    });
  };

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
        <>
          {/* Recommendations Section */}
          {recommendations && recommendations.length > 0 && (
            <div className="space-y-4 mb-8">
              <div>
                <h2 className="text-2xl font-semibold mb-2">Recommended for You</h2>
                <p className="text-muted-foreground">Vehicles similar to ones you've viewed</p>
              </div>
              {recommendationsLoading ? (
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
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {recommendations.map((vehicle) => (
                    <Card key={vehicle.id} className="glass hover-elevate opacity-75" data-testid={`card-recommended-${vehicle.id}`}>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg truncate">
                          {vehicle.nickname || `${vehicle.make} ${vehicle.model}`}
                        </CardTitle>
                        <CardDescription className="text-xs truncate">
                          {vehicle.year} • {vehicle.vehicleType.toUpperCase()}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Year</span>
                          <span className="font-medium">{vehicle.year}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Mileage</span>
                          <span className="font-medium">{vehicle.currentMileage.toLocaleString()}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* User Vehicles Section */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">My Vehicles</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              vehicleDocuments={vehicleDocuments}
              expandedDocuments={expandedDocuments}
              toggleDocumentsExpanded={toggleDocumentsExpanded}
              deleteDocumentMutation={deleteDocumentMutation}
              setSelectedVehicle={setSelectedVehicle}
              setMileageDialogOpen={setMileageDialogOpen}
              setVehicleToDelete={setVehicleToDelete}
              setDeleteDialogOpen={setDeleteDialogOpen}
            />
          ))}
            </div>
          </div>
        </>
      ) : (
        <Card className="glass">
          <CardHeader>
            <CardTitle>No Vehicles</CardTitle>
            <CardDescription>
              You haven't added any vehicles yet. Add one to get started!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/vehicles/new">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Vehicle
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Mileage Dialog */}
      <Dialog open={mileageDialogOpen} onOpenChange={(open) => !updateMileageMutation.isPending && setMileageDialogOpen(open)}>
        <DialogContent className="relative">
          {/* Loading Overlay */}
          {updateMileageMutation.isPending && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-lg">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
              <p className="text-sm font-medium">Recalculating Dashboard...</p>
              <p className="text-xs text-muted-foreground mt-1">Updating all vehicle health metrics</p>
            </div>
          )}
          <DialogHeader>
            <DialogTitle>Update Mileage</DialogTitle>
            <DialogDescription>
              Enter the new mileage for {selectedVehicle?.nickname || `${selectedVehicle?.year} ${selectedVehicle?.make}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="mileage">New Mileage (miles)</Label>
              <Input
                id="mileage"
                type="number"
                placeholder="Enter new mileage"
                value={newMileage}
                onChange={(e) => setNewMileage(e.target.value)}
                disabled={updateMileageMutation.isPending}
                data-testid="input-new-mileage"
              />
              {loadingHistory && <p className="text-xs text-muted-foreground mt-2">Loading history...</p>}
              {mileageHistory.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-medium">Recent updates:</p>
                  {mileageHistory.map((log, idx) => (
                    <div key={idx} className="text-xs text-muted-foreground">
                      {format(new Date(log.date), "MMM d, yyyy")} - {log.mileage.toLocaleString()} miles
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setMileageDialogOpen(false)} disabled={updateMileageMutation.isPending}>
                Cancel
              </Button>
              <Button
                onClick={handleUpdateMileage}
                disabled={updateMileageMutation.isPending || !newMileage}
                data-testid="button-confirm-mileage"
              >
                {updateMileageMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : "Update"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Vehicle</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {vehicleToDelete?.nickname || `${vehicleToDelete?.year} ${vehicleToDelete?.make} ${vehicleToDelete?.model}`}?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => vehicleToDelete && deleteMutation.mutate(vehicleToDelete.id)}
              disabled={deleteMutation.isPending}
              variant="destructive"
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
