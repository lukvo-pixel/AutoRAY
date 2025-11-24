import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Car, Plus, Edit, Trash2, Fuel, Zap, Gauge, Layers, FileText, Image, Download, X, ChevronDown, ChevronUp } from "lucide-react";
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

export default function Vehicles() {
  const { data: vehicles, isLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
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
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance/recommendations", variables.vehicleId] });
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance/upcoming"] });
      toast({
        title: "Success",
        description: "Vehicle mileage updated successfully",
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
    mutationFn: async ({ vehicleId, docId }: { vehicleId: string; docId: string }) => {
      return await apiRequest("DELETE", `/api/vehicles/${vehicleId}/documents/${docId}`);
    },
    onSuccess: (_data, variables) => {
      setVehicleDocuments(prev => ({
        ...prev,
        [variables.vehicleId]: prev[variables.vehicleId]?.filter(doc => doc.id !== variables.docId) || [],
      }));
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
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <Card key={vehicle.id} className="glass hover-elevate" data-testid={`card-vehicle-${vehicle.id}`}>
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
                {/* 3D Hologram Preview */}
                <Link href={`/car-hologram?car=${encodeURIComponent(`${vehicle.year} ${vehicle.make} ${vehicle.model}`)}`}>
                  <div className="relative rounded-lg overflow-hidden bg-black/40 border border-primary/20 hover-elevate cursor-pointer group" data-testid={`hologram-preview-${vehicle.id}`}>
                    <div className="h-48 relative">
                      <CarHologramViewer 
                        modelPath={getVehicleModelPath(vehicle)}
                        autoRotate={true}
                        initialDistance={1.0}
                        className="w-full h-full"
                      />
                      <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-md flex items-center gap-1.5 text-xs text-primary border border-primary/30">
                        <Layers className="h-3 w-3" />
                        <span>View 3D</span>
                      </div>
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
                            className="flex items-center justify-between gap-2 bg-muted/50 p-2 rounded text-xs border border-muted"
                            data-testid={`item-document-${doc.id}`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {['jpg', 'jpeg', 'png', 'heic'].includes(doc.fileType?.toLowerCase()) ? (
                                <Image className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                              ) : (
                                <FileText className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                              )}
                              <div className="min-w-0">
                                <p className="truncate">{doc.fileName}</p>
                                <p className="text-muted-foreground text-xs">
                                  {(doc.fileSize / 1024 / 1024).toFixed(2)} MB
                                </p>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteDocumentMutation.mutate({ vehicleId: vehicle.id, docId: doc.id })}
                              disabled={deleteDocumentMutation.isPending}
                              data-testid={`button-delete-doc-${doc.id}`}
                              className="flex-shrink-0 h-6 w-6 p-0"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                
                <div className="flex gap-2 pt-2 flex-wrap">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 min-w-[100px]"
                    onClick={() => {
                      setSelectedVehicle(vehicle);
                      setNewMileage(vehicle.currentMileage.toString());
                      setMileageDialogOpen(true);
                    }}
                    data-testid={`button-update-mileage-${vehicle.id}`}
                  >
                    <Gauge className="h-3 w-3 mr-2" />
                    Update Mileage
                  </Button>
                  <Button asChild variant="outline" size="sm" className="flex-1 min-w-[80px]" data-testid={`button-edit-${vehicle.id}`}>
                    <Link href={`/vehicles/${vehicle.id}/edit`}>
                      <Edit className="h-3 w-3 mr-2" />
                      Edit
                    </Link>
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setVehicleToDelete(vehicle);
                      setDeleteDialogOpen(true);
                    }}
                    data-testid={`button-delete-${vehicle.id}`}
                  >
                    <Trash2 className="h-3 w-3" />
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

      {/* Mileage Update Dialog */}
      <Dialog open={mileageDialogOpen} onOpenChange={(open) => {
        setMileageDialogOpen(open);
        if (!open) {
          // Clear state when dialog closes
          setNewMileage("");
          setSelectedVehicle(null);
          setMileageHistory([]);
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-update-mileage">
          <DialogHeader>
            <DialogTitle>Update Vehicle Mileage</DialogTitle>
            <DialogDescription>
              Update the current mileage for {selectedVehicle?.nickname || `${selectedVehicle?.year} ${selectedVehicle?.make} ${selectedVehicle?.model}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="current-mileage">Current Mileage</Label>
                <Input
                  id="current-mileage"
                  value={selectedVehicle?.currentMileage.toLocaleString() || ""}
                  disabled
                  className="font-mono"
                />
              </div>
              <div>
                <Label htmlFor="new-mileage">New Mileage</Label>
                <Input
                  id="new-mileage"
                  type="number"
                  placeholder="Enter new mileage"
                  value={newMileage}
                  onChange={(e) => setNewMileage(e.target.value)}
                  data-testid="input-new-mileage"
                  className="font-mono"
                />
              </div>
            </div>

            {/* Mileage History */}
            {loadingHistory ? (
              <div className="border-t pt-4">
                <h4 className="text-sm font-medium mb-3">Recent Mileage History</h4>
                <p className="text-sm text-muted-foreground">Loading history...</p>
              </div>
            ) : mileageHistory.length > 0 ? (
              <div className="border-t pt-4" data-testid="section-mileage-history">
                <h4 className="text-sm font-medium mb-3">Recent Mileage History</h4>
                <div className="space-y-2 max-h-[200px] overflow-y-auto">
                  {mileageHistory.map((log, index) => (
                    <div
                      key={log.id}
                      data-testid={`mileage-log-${index}`}
                      className="flex justify-between items-center text-sm p-2 rounded bg-muted/50"
                    >
                      <span className="font-mono font-medium" data-testid={`mileage-value-${index}`}>
                        {log.mileage.toLocaleString()} miles
                      </span>
                      <span className="text-muted-foreground" data-testid={`mileage-date-${index}`}>
                        {log.recordedAt ? format(new Date(log.recordedAt), "MMM d, yyyy 'at' h:mm a") : "Unknown date"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
          <div className="flex gap-3 justify-end">
            <Button 
              variant="outline" 
              onClick={() => {
                setMileageDialogOpen(false);
                setNewMileage("");
                setSelectedVehicle(null);
              }}
              data-testid="button-cancel-mileage"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateMileage}
              disabled={updateMileageMutation.isPending}
              data-testid="button-save-mileage"
            >
              {updateMileageMutation.isPending ? "Updating..." : "Update Mileage"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent data-testid="dialog-delete-vehicle">
          <DialogHeader>
            <DialogTitle>Delete Vehicle</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {vehicleToDelete?.nickname || `${vehicleToDelete?.year} ${vehicleToDelete?.make} ${vehicleToDelete?.model}`}? This will also delete all associated maintenance records and cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end pt-4">
            <Button 
              variant="outline" 
              onClick={() => {
                setDeleteDialogOpen(false);
                setVehicleToDelete(null);
              }}
              data-testid="button-cancel-delete"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={() => {
                if (vehicleToDelete) {
                  deleteMutation.mutate(vehicleToDelete.id);
                }
              }}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete Vehicle"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
