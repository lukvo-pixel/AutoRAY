import { useState, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Upload, X, Check, Loader2 } from "lucide-react";

const BODY_TYPES = ["Sedan", "Coupe", "SUV", "Truck", "EV", "Other"];
const CONDITIONS = ["excellent", "good", "fair", "needs-work"];
const TRANSMISSIONS = ["Auto", "Manual"];
const DRIVETRAINS = ["FWD", "RWD", "AWD"];
const FUEL_TYPES = ["Gas", "Hybrid", "EV", "Diesel"];
const TITLE_STATUSES = ["Clean", "Salvage", "Rebuilt", "Missing"];

const YEARS = Array.from({ length: 36 }, (_, i) => new Date().getFullYear() - i);
const MAKES = ["Toyota", "Honda", "Ford", "Chevrolet", "BMW", "Mercedes", "Tesla", "Nissan", "Hyundai", "Kia"];

export default function ListCarForm() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    year: new Date().getFullYear(),
    make: "",
    model: "",
    trim: "",
    bodyType: "Sedan",
    mileage: "",
    condition: "good",
    price: "",
    negotiable: true,
    transmission: "Auto",
    drivetrain: "FWD",
    fuelType: "Gas",
    color: "",
    titleStatus: "Clean",
    vin: "",
    city: "",
    state: "",
    description: "",
  });

  const { data: user } = useQuery({ queryKey: ["/api/auth/user"] });

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (photos.length + files.length > 10) {
      toast({ title: "Max 10 photos", description: "You can upload up to 10 photos" });
      return;
    }

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreviews((p) => [...p, event.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });

    setPhotos((p) => [...p, ...files]);
  };

  const removePhoto = (index: number) => {
    setPhotos((p) => p.filter((_, i) => i !== index));
    setPreviews((p) => p.filter((_, i) => i !== index));
  };

  const createListingMutation = useMutation({
    mutationFn: async () => {
      if (!formData.make || !formData.model || !formData.price || !formData.city || !formData.state) {
        throw new Error("Fill in all required fields");
      }

      const formDataMultipart = new FormData();
      photos.forEach((photo) => formDataMultipart.append("photos", photo));
      formDataMultipart.append("data", JSON.stringify({
        year: Number(formData.year),
        make: formData.make,
        model: formData.model,
        trim: formData.trim,
        bodyType: formData.bodyType,
        mileage: Number(formData.mileage),
        condition: formData.condition,
        price: Math.round(Number(formData.price) * 100),
        negotiable: formData.negotiable,
        transmission: formData.transmission,
        drivetrain: formData.drivetrain,
        fuelType: formData.fuelType,
        color: formData.color,
        titleStatus: formData.titleStatus,
        vin: formData.vin,
        city: formData.city,
        state: formData.state,
        description: formData.description,
      }));

      const response = await fetch("/api/listings/create", {
        method: "POST",
        body: formDataMultipart,
      });

      if (!response.ok) throw new Error("Failed to create listing");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Listing published!", description: "Your car is now live" });
      queryClient.invalidateQueries({ queryKey: ["/api/listings"] });
      setLocation("/marketplace/used");
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">List Your Car</h1>
          <p className="text-slate-400">Sell your vehicle to our community</p>
        </div>

        <div className="space-y-6">
          {/* Photos Section */}
          <Card className="bg-slate-700/30 border-slate-600 p-6">
            <h2 className="text-xl font-bold text-white mb-4">Photos (max 10)</h2>
            <div
              className="border-2 border-dashed border-cyan-500/30 rounded-lg p-8 text-center cursor-pointer hover:border-cyan-500/50 transition"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-8 w-8 text-cyan-400 mx-auto mb-2" />
              <p className="text-white">Drag & drop or click to upload</p>
              <p className="text-sm text-slate-400">PNG, JPG, GIF up to 5MB</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />

            {previews.length > 0 && (
              <div className="grid grid-cols-3 gap-3 mt-4">
                {previews.map((preview, i) => (
                  <div key={i} className="relative group">
                    <img src={preview} alt={`preview-${i}`} className="w-full h-24 object-cover rounded" />
                    <button
                      onClick={() => removePhoto(i)}
                      className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Basic Info */}
          <Card className="bg-slate-700/30 border-slate-600 p-6">
            <h2 className="text-xl font-bold text-white mb-4">Vehicle Info</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-white">Year</Label>
                <Select value={String(formData.year)} onValueChange={(v) => setFormData({ ...formData, year: Number(v) })}>
                  <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {YEARS.map((y) => (
                      <SelectItem key={y} value={String(y)}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-white">Make</Label>
                <Select value={formData.make} onValueChange={(v) => setFormData({ ...formData, make: v })}>
                  <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
                    <SelectValue placeholder="Select make" />
                  </SelectTrigger>
                  <SelectContent>
                    {MAKES.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-white">Model</Label>
                <Input
                  placeholder="Model"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  className="bg-slate-600 border-slate-500 text-white"
                />
              </div>
              <div>
                <Label className="text-white">Trim (optional)</Label>
                <Input
                  placeholder="Trim"
                  value={formData.trim}
                  onChange={(e) => setFormData({ ...formData, trim: e.target.value })}
                  className="bg-slate-600 border-slate-500 text-white"
                />
              </div>
              <div>
                <Label className="text-white">Body Type</Label>
                <Select value={formData.bodyType} onValueChange={(v) => setFormData({ ...formData, bodyType: v })}>
                  <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BODY_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-white">Condition</Label>
                <Select value={formData.condition} onValueChange={(v) => setFormData({ ...formData, condition: v })}>
                  <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CONDITIONS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          {/* Pricing */}
          <Card className="bg-slate-700/30 border-slate-600 p-6">
            <h2 className="text-xl font-bold text-white mb-4">Pricing</h2>
            <div className="space-y-3">
              <Input
                type="number"
                placeholder="Price ($)"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="bg-slate-600 border-slate-500 text-white"
              />
              <label className="flex items-center gap-2 text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.negotiable}
                  onChange={(e) => setFormData({ ...formData, negotiable: e.target.checked })}
                />
                Negotiable
              </label>
            </div>
          </Card>

          {/* Details */}
          <Card className="bg-slate-700/30 border-slate-600 p-6">
            <h2 className="text-xl font-bold text-white mb-4">Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-white">Transmission</Label>
                <Select value={formData.transmission} onValueChange={(v) => setFormData({ ...formData, transmission: v })}>
                  <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TRANSMISSIONS.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-white">Drivetrain</Label>
                <Select value={formData.drivetrain} onValueChange={(v) => setFormData({ ...formData, drivetrain: v })}>
                  <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DRIVETRAINS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-white">Fuel Type</Label>
                <Select value={formData.fuelType} onValueChange={(v) => setFormData({ ...formData, fuelType: v })}>
                  <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FUEL_TYPES.map((f) => (
                      <SelectItem key={f} value={f}>
                        {f}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-white">Color</Label>
                <Input
                  placeholder="Color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="bg-slate-600 border-slate-500 text-white"
                />
              </div>
              <div>
                <Label className="text-white">Title Status</Label>
                <Select value={formData.titleStatus} onValueChange={(v) => setFormData({ ...formData, titleStatus: v })}>
                  <SelectTrigger className="bg-slate-600 border-slate-500 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TITLE_STATUSES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-white">VIN (optional)</Label>
                <Input
                  placeholder="VIN"
                  value={formData.vin}
                  onChange={(e) => setFormData({ ...formData, vin: e.target.value })}
                  className="bg-slate-600 border-slate-500 text-white"
                />
              </div>
              <div>
                <Label className="text-white">Mileage</Label>
                <Input
                  type="number"
                  placeholder="Mileage"
                  value={formData.mileage}
                  onChange={(e) => setFormData({ ...formData, mileage: e.target.value })}
                  className="bg-slate-600 border-slate-500 text-white"
                />
              </div>
            </div>
          </Card>

          {/* Location & Description */}
          <Card className="bg-slate-700/30 border-slate-600 p-6">
            <h2 className="text-xl font-bold text-white mb-4">Location & Description</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  placeholder="City"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="bg-slate-600 border-slate-500 text-white"
                />
                <Input
                  placeholder="State"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="bg-slate-600 border-slate-500 text-white"
                />
              </div>
              <Textarea
                placeholder="Description (max 2000 chars)"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                maxLength={2000}
                className="bg-slate-600 border-slate-500 text-white min-h-24"
              />
              <p className="text-xs text-slate-400">{formData.description.length}/2000</p>
            </div>
          </Card>

          {/* Submit */}
          <div className="flex gap-3">
            <Button
              onClick={() => setLocation("/marketplace/used")}
              variant="outline"
              className="flex-1"
              data-testid="button-cancel-listing"
            >
              Cancel
            </Button>
            <Button
              onClick={() => createListingMutation.mutate()}
              disabled={createListingMutation.isPending}
              className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500"
              data-testid="button-publish-listing"
            >
              {createListingMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Publish Listing
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
