import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { ChevronLeft, ChevronRight, Trash2, Plus } from "lucide-react";
import type { Vehicle } from "@shared/schema";

interface VizoUploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ClipModInput {
  type: string;
  brand: string;
  name: string;
  link?: string;
}

const MOD_TYPES = [
  "Wheels",
  "Exhaust",
  "Tune",
  "Wrap",
  "Suspension",
  "Intake",
  "Brakes",
  "Lowering Kit",
  "Body Kit",
  "Engine",
  "Transmission",
  "Other",
];

export function VizoUploadModal({ open, onOpenChange }: VizoUploadModalProps) {
  const [step, setStep] = useState(1);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string>("");
  const [mediaType, setMediaType] = useState<"photo" | "video">("video");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");

  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [mods, setMods] = useState<ClipModInput[]>([]);
  const [newMod, setNewMod] = useState<ClipModInput>({
    type: "",
    brand: "",
    name: "",
    link: "",
  });

  const [listingEnabled, setListingEnabled] = useState(false);
  const [listingPrice, setListingPrice] = useState("");
  const [listingNegotiable, setListingNegotiable] = useState(false);
  const [listingCondition, setListingCondition] = useState<"excellent" | "good" | "fair">("good");
  const [listingMileage, setListingMileage] = useState("");
  const [listingVin, setListingVin] = useState("");
  const [listingDescription, setListingDescription] = useState("");
  const [listingCity, setListingCity] = useState("");
  const [listingState, setListingState] = useState("");
  const [listingPhotos, setListingPhotos] = useState<File[]>([]);

  const [hashtagsInput, setHashtagsInput] = useState("");

  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user's vehicles
  const { data: vehicles = [], isLoading: isLoadingVehicles, error: vehiclesError } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });


  // Create vizo mutation
  const createVizoMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/vizos", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vizos"] });
      toast({
        title: "Success!",
        description: "Your Vizo clip has been published.",
      });
      resetForm();
      onOpenChange(false);
    },
    onError: (error: any) => {
      console.log("[Vizo Mutation Error Object]", error);
      console.log("[Vizo Mutation Error Data]", error?.data);
      console.log("[Vizo Mutation Error Message]", error?.message);
      const errorMsg = error?.data?.message || error?.message || "Failed to publish Vizo clip.";
      console.error("[Vizo Mutation Error Final]", errorMsg);
      toast({
        title: "Error",
        description: errorMsg,
        variant: "destructive",
      });
    },
  });

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setMediaFile(file);
    const reader = new FileReader();
    reader.onload = (event) => {
      setMediaPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAddMod = () => {
    if (newMod.type && newMod.brand && newMod.name) {
      setMods([...mods, newMod]);
      setNewMod({ type: "", brand: "", name: "", link: "" });
    }
  };

  const handleRemoveMod = (index: number) => {
    setMods(mods.filter((_, i) => i !== index));
  };

  const handlePublish = async () => {
    // Validate required fields FIRST
    if (!mediaFile) {
      toast({
        title: "Error",
        description: "Please select media to upload.",
        variant: "destructive",
      });
      return;
    }

    if (!title.trim()) {
      toast({
        title: "Error",
        description: "Title is required",
        variant: "destructive",
      });
      return;
    }

    if (!selectedVehicleId) {
      toast({
        title: "Error",
        description: "Please select a vehicle for your clip.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    try {
      // Step 1: Upload file to server via /api/upload (server handles GCS upload)
      console.log("[Vizo Upload] Uploading via /api/upload...");
      console.log("[Vizo Upload] File size:", mediaFile.size, "bytes");
      console.log("[Vizo Upload] File type:", mediaFile.type);
      
      const formData = new FormData();
      formData.append("file", mediaFile);
      
      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json().catch(() => ({}));
        throw new Error(errorData.error || `Upload failed with status ${uploadResponse.status}`);
      }

      const { url: mediaUrl } = await uploadResponse.json();
      
      if (!mediaUrl) {
        throw new Error("No media URL returned from upload");
      }
      
      console.log("[Vizo Upload] Upload successful, mediaUrl:", mediaUrl);

      // Step 2: Create vizo record in database
      const vizoPayload: any = {
        mediaUrl,
        mediaType,
        title: title.trim(),
        vehicleId: selectedVehicleId,
      };
      
      // Add optional fields only if they have values
      if (description.trim()) vizoPayload.description = description.trim();
      if (location.trim()) vizoPayload.location = location.trim();
      if (mods && mods.length > 0) vizoPayload.clipMods = mods;
      if (listingEnabled) {
        vizoPayload.carListing = {
          price: listingPrice ? parseFloat(listingPrice) : undefined,
          negotiable: listingNegotiable,
          photos: [],
          condition: listingCondition,
          mileage: listingMileage ? parseInt(listingMileage) : undefined,
          vin: listingVin || undefined,
          description: listingDescription.trim() || undefined,
          city: listingCity.trim() || undefined,
          state: listingState.trim() || undefined,
        };
      }
      
      // Parse hashtags
      if (hashtagsInput.trim()) {
        const hashtags = hashtagsInput
          .split(/[\s,]+/)
          .map(tag => tag.trim().toLowerCase())
          .filter(tag => tag.length > 0);
        if (hashtags.length > 0) {
          vizoPayload.hashtags = hashtags;
        }
      }
      
      console.log("[Vizo Publish] Payload:", JSON.stringify(vizoPayload, null, 2));
      console.log("[Vizo Publish] Making mutateAsync call...");
      
      await createVizoMutation.mutateAsync(vizoPayload);
      console.log("[Vizo Publish] Success!");
    } catch (err: any) {
      console.error("[Vizo Upload] Catch block error:", err);
      console.error("[Vizo Upload] Error message:", err?.message);
      console.error("[Vizo Upload] Error data:", err?.data);
      console.error("[Vizo Upload] Error status:", err?.status);
      
      // Extract error message from server response
      let errorMessage = "Failed to publish clip. Please try again.";
      if (err?.data?.message) {
        errorMessage = err.data.message;
      } else if (err?.message) {
        // Parse out just the message if it's in format "400: {json}"
        try {
          const match = err.message.match(/^\d+:\s*(.+)$/);
          if (match) {
            const jsonStr = match[1];
            const parsed = JSON.parse(jsonStr);
            errorMessage = parsed.message || err.message;
          } else {
            errorMessage = err.message;
          }
        } catch {
          errorMessage = err.message;
        }
      }
      
      toast({
        title: "Publishing Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setMediaFile(null);
    setMediaPreview("");
    setTitle("");
    setDescription("");
    setLocation("");
    setHashtagsInput("");
    setSelectedVehicleId("");
    setMods([]);
    setNewMod({ type: "", brand: "", name: "", link: "" });
    setListingEnabled(false);
    setListingPrice("");
    setListingNegotiable(false);
    setListingCondition("good");
    setListingMileage("");
    setListingVin("");
    setListingDescription("");
    setListingCity("");
    setListingState("");
    setListingPhotos([]);
  };

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-6">
        <DialogHeader className="mb-4">
          <DialogTitle>Create Vizo Clip</DialogTitle>
          <DialogDescription>
            Step {step} of 4 • {step === 1 ? "Upload Media" : step === 2 ? "Select Vehicle" : step === 3 ? "Add Mods & Car Listing" : "Publish"}
          </DialogDescription>
        </DialogHeader>

        {/* STEP 1: Upload Media */}
          {step === 1 && (
            <div className="space-y-4 max-h-[calc(90vh-160px)] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="media-type" className="text-sm font-medium">
                  Media Type
                </Label>
                <Select value={mediaType} onValueChange={(v: any) => setMediaType(v)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="z-[100]">
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="photo">Photo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="media-file" className="text-sm font-medium">
                  Upload {mediaType}
                </Label>
                <Button
                  variant="outline"
                  className="w-full mt-1"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Choose File
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={mediaType === "video" ? "video/*" : "image/*"}
                  onChange={handleMediaSelect}
                  className="hidden"
                  data-testid="input-media-file"
                />
              </div>
            </div>

            {mediaPreview && (
              <div className="rounded-lg overflow-hidden bg-transparent border-none">
                {mediaType === "video" ? (
                  <video src={mediaPreview} className="w-full max-h-48 object-cover" playsInline muted />
                ) : (
                  <img src={mediaPreview} alt="Preview" className="w-full max-h-48 object-cover" />
                )}
              </div>
            )}

            <div>
              <Label htmlFor="title" className="text-sm font-medium">
                Title <span className="text-muted-foreground">(Optional)</span>
              </Label>
              <Input
                id="title"
                placeholder="e.g., 'New Exhaust Setup'"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1"
                data-testid="input-vizo-title"
              />
            </div>

            <div>
              <Label htmlFor="description" className="text-sm font-medium">
                Description (Optional)
              </Label>
              <Textarea
                id="description"
                placeholder="Tell viewers about this clip..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 min-h-24"
                data-testid="input-vizo-description"
              />
            </div>

            <div>
              <Label htmlFor="location" className="text-sm font-medium">
                Location (Optional)
              </Label>
              <Input
                id="location"
                placeholder="e.g., 'Downtown LA' or 'Highway 101'"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1"
                data-testid="input-vizo-location"
              />
            </div>

            <div>
              <Label htmlFor="hashtags" className="text-sm font-medium">
                Hashtags (Optional)
              </Label>
              <Input
                id="hashtags"
                placeholder="e.g., 'turbo drift racing' or 'turbo,drift,racing'"
                value={hashtagsInput}
                onChange={(e) => setHashtagsInput(e.target.value)}
                className="mt-1"
                data-testid="input-vizo-hashtags"
              />
              <p className="text-xs text-muted-foreground mt-1">Separate with spaces or commas</p>
            </div>
          </div>
        )}

        {/* STEP 2: Select Vehicle */}
        {step === 2 && (
          <div className="space-y-4">
            {vehiclesError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-md text-sm text-red-400">
                Error loading vehicles: {vehiclesError?.message || "Unknown error"}
              </div>
            )}
            
            <div>
              <Label htmlFor="vehicle-select" className="text-sm font-medium">
                Select Your Vehicle
              </Label>
              
              {vehicles.length === 0 && !isLoadingVehicles && !vehiclesError ? (
                <div className="mt-2 p-4 bg-blue-500/10 border border-blue-500/30 rounded-md text-sm text-blue-400">
                  <p className="mb-2">No vehicles found. Please add a vehicle first in your profile to create a Vizo clip.</p>
                </div>
              ) : (
                <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId} disabled={vehicles.length === 0 || isLoadingVehicles}>
                  <SelectTrigger id="vehicle-select" className="mt-1" data-testid="select-vehicle">
                    <SelectValue placeholder={isLoadingVehicles ? "Loading vehicles..." : vehicles.length === 0 ? "No vehicles available" : "Choose a vehicle..."} />
                  </SelectTrigger>
                  <SelectContent className="z-[9999]">
                    {isLoadingVehicles && (
                      <div className="p-2 text-sm text-muted-foreground">Loading vehicles...</div>
                    )}
                    {!isLoadingVehicles && vehicles.length > 0 && vehicles.map((v) => (
                      <SelectItem key={v.id} value={v.id} data-testid={`option-vehicle-${v.id}`}>
                        {v.year} {v.make} {v.model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {selectedVehicle && (
              <Card className="bg-white/5 border-cyan-400/20">
                <CardContent className="pt-6">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Vehicle:</span>
                      <span className="font-semibold">
                        {selectedVehicle.year} {selectedVehicle.make} {selectedVehicle.model}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Fuel Type:</span>
                      <Badge variant="outline" className="capitalize">
                        {selectedVehicle.vehicleType}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mileage:</span>
                      <span className="font-semibold">
                        {selectedVehicle.currentMileage.toLocaleString()} mi
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* STEP 3: Add Mods */}
        {step === 3 && (
          <div className="space-y-4 max-h-[calc(90vh-160px)] overflow-y-auto">
            <div className="bg-white/5 border border-cyan-400/20 rounded-lg p-4">
              <h4 className="font-semibold text-sm mb-3">Add Mods to Your Build</h4>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="mod-type" className="text-xs font-medium">
                      Mod Type
                    </Label>
                    <Select value={newMod.type} onValueChange={(v) => setNewMod({ ...newMod, type: v })}>
                      <SelectTrigger id="mod-type" className="mt-1 h-9 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent position="popper" sideOffset={4} className="z-[100]">
                        {MOD_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="mod-brand" className="text-xs font-medium">
                      Brand
                    </Label>
                    <Input
                      id="mod-brand"
                      placeholder="e.g., HRE, Armytrix"
                      value={newMod.brand}
                      onChange={(e) => setNewMod({ ...newMod, brand: e.target.value })}
                      className="mt-1 h-9 text-sm"
                      data-testid="input-mod-brand"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="mod-name" className="text-xs font-medium">
                    Product Name
                  </Label>
                  <Input
                    id="mod-name"
                    placeholder="e.g., FF04 Wheels, Valvetronic Exhaust"
                    value={newMod.name}
                    onChange={(e) => setNewMod({ ...newMod, name: e.target.value })}
                    className="mt-1 h-9 text-sm"
                    data-testid="input-mod-name"
                  />
                </div>

                <div>
                  <Label htmlFor="mod-link" className="text-xs font-medium">
                    Link (Optional)
                  </Label>
                  <Input
                    id="mod-link"
                    placeholder="https://..."
                    value={newMod.link || ""}
                    onChange={(e) => setNewMod({ ...newMod, link: e.target.value })}
                    className="mt-1 h-9 text-sm"
                    data-testid="input-mod-link"
                  />
                </div>

                <Button
                  onClick={handleAddMod}
                  disabled={!newMod.type || !newMod.brand || !newMod.name}
                  className="w-full h-9 text-sm"
                  data-testid="button-add-mod"
                >
                  <Plus className="h-4 w-4 mr-2" /> Add Mod
                </Button>
              </div>
            </div>

            {mods.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Added Mods ({mods.length})</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {mods.map((mod, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-white/5 border border-white/10 rounded p-3 text-sm"
                      data-testid={`mod-item-${idx}`}
                    >
                      <div className="flex-1">
                        <div className="font-semibold">{mod.brand} {mod.name}</div>
                        <div className="text-xs text-muted-foreground">{mod.type}</div>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleRemoveMod(idx)}
                        className="h-8 w-8"
                        data-testid={`button-remove-mod-${idx}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CAR LISTING SECTION */}
            <div className="space-y-4 mt-6 pt-6 border-t border-white/10">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="listing-toggle"
                  checked={listingEnabled}
                  onChange={(e) => setListingEnabled(e.target.checked)}
                  className="h-4 w-4"
                  data-testid="toggle-listing-enabled"
                />
                <Label htmlFor="listing-toggle" className="text-sm font-medium cursor-pointer">
                  List this car for sale
                </Label>
              </div>

              {listingEnabled && (
                <div className="space-y-3 bg-white/5 border border-white/10 rounded-lg p-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="listing-price" className="text-xs font-medium">Price ($)</Label>
                      <Input
                        id="listing-price"
                        type="number"
                        placeholder="0"
                        value={listingPrice}
                        onChange={(e) => setListingPrice(e.target.value)}
                        className="mt-1 h-9 text-sm"
                        data-testid="input-listing-price"
                      />
                    </div>
                    <div>
                      <Label htmlFor="listing-condition" className="text-xs font-medium">Condition</Label>
                      <Select value={listingCondition} onValueChange={(v: any) => setListingCondition(v)}>
                        <SelectTrigger id="listing-condition" className="mt-1 h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="z-[100]">
                          <SelectItem value="excellent">Excellent</SelectItem>
                          <SelectItem value="good">Good</SelectItem>
                          <SelectItem value="fair">Fair</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="listing-mileage" className="text-xs font-medium">Mileage</Label>
                    <Input
                      id="listing-mileage"
                      type="number"
                      placeholder="0"
                      value={listingMileage}
                      onChange={(e) => setListingMileage(e.target.value)}
                      className="mt-1 h-9 text-sm"
                      data-testid="input-listing-mileage"
                    />
                  </div>

                  <div>
                    <Label htmlFor="listing-vin" className="text-xs font-medium">VIN (Optional)</Label>
                    <Input
                      id="listing-vin"
                      placeholder="17-character VIN"
                      value={listingVin}
                      onChange={(e) => setListingVin(e.target.value)}
                      className="mt-1 h-9 text-sm"
                      data-testid="input-listing-vin"
                    />
                  </div>

                  <div>
                    <Label htmlFor="listing-description" className="text-xs font-medium">Description</Label>
                    <Textarea
                      id="listing-description"
                      placeholder="Tell buyers about your car..."
                      value={listingDescription}
                      onChange={(e) => setListingDescription(e.target.value)}
                      className="mt-1 min-h-20 text-sm"
                      data-testid="input-listing-description"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="listing-city" className="text-xs font-medium">City</Label>
                      <Input
                        id="listing-city"
                        placeholder="City"
                        value={listingCity}
                        onChange={(e) => setListingCity(e.target.value)}
                        className="mt-1 h-9 text-sm"
                        data-testid="input-listing-city"
                      />
                    </div>
                    <div>
                      <Label htmlFor="listing-state" className="text-xs font-medium">State</Label>
                      <Input
                        id="listing-state"
                        placeholder="State"
                        value={listingState}
                        onChange={(e) => setListingState(e.target.value)}
                        className="mt-1 h-9 text-sm"
                        data-testid="input-listing-state"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="listing-negotiable"
                      checked={listingNegotiable}
                      onChange={(e) => setListingNegotiable(e.target.checked)}
                      className="h-4 w-4"
                      data-testid="toggle-listing-negotiable"
                    />
                    <Label htmlFor="listing-negotiable" className="text-xs font-medium cursor-pointer">Price negotiable</Label>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: Publish */}
        {step === 4 && (
          <div className="space-y-4">
            <Card className="bg-gradient-to-br from-cyan-400/10 to-purple-500/10 border-cyan-400/20">
              <CardHeader>
                <CardTitle className="text-lg">Ready to Publish</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-muted-foreground text-xs mb-1">Media Type</div>
                    <Badge variant="outline" className="capitalize">
                      {mediaType}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs mb-1">Vehicle</div>
                    <Badge variant="outline">
                      {selectedVehicle?.year} {selectedVehicle?.make}
                    </Badge>
                  </div>
                </div>

                <div>
                  <div className="text-muted-foreground text-xs mb-1">Title</div>
                  <div className="font-semibold">{title}</div>
                </div>

                {mods.length > 0 && (
                  <div>
                    <div className="text-muted-foreground text-xs mb-2">Mods ({mods.length})</div>
                    <div className="space-y-1">
                      {mods.slice(0, 3).map((mod, idx) => (
                        <div key={idx} className="text-xs">
                          • {mod.brand} {mod.name}
                        </div>
                      ))}
                      {mods.length > 3 && (
                        <div className="text-xs text-cyan-400">+{mods.length - 3} more</div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        <DialogFooter className="flex gap-2 mt-4 pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => setStep(Math.max(1, step - 1))}
            disabled={step === 1}
            data-testid="button-previous-step"
          >
            <ChevronLeft className="h-4 w-4 mr-2" /> Previous
          </Button>

          {step < 4 ? (
            <Button
              onClick={() => {
                if (step === 1 && !title.trim()) {
                  toast({
                    title: "Error",
                    description: "Title is required",
                    variant: "destructive",
                  });
                  return;
                }
                setStep(step + 1);
              }}
              disabled={
                (step === 1 && (!mediaFile || !title.trim())) ||
                (step === 2 && !selectedVehicleId && vehicles.length > 0) ||
                (step === 3 && false)
              }
              data-testid="button-next-step"
            >
              Next <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handlePublish}
              disabled={isUploading}
              className="bg-cyan-500 hover:bg-cyan-600"
              data-testid="button-publish-vizo"
            >
              {isUploading ? "Publishing..." : "Publish Clip"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
