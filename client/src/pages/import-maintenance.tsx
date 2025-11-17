import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Upload, MessageSquare, FileText, Camera, Loader2, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import type { Vehicle } from "@shared/schema";

export default function ImportMaintenancePage() {
  const { toast } = useToast();
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [textDescription, setTextDescription] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  // Fetch user's vehicles
  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  // Photo import mutation
  const photoImportMutation = useMutation({
    mutationFn: async ({ files, vehicleId }: { files: File[]; vehicleId?: string }) => {
      const formData = new FormData();
      files.forEach(file => formData.append('images', file));
      if (vehicleId) formData.append('vehicleId', vehicleId);

      const res = await fetch("/api/maintenance/import/photo", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to import from photo");
      }

      return await res.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Import successful!",
        description: data.message || `Imported ${data.count} maintenance record(s)`,
      });
      setSelectedFiles([]);
      setPreviewUrls([]);
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
    onError: (error: any) => {
      toast({
        title: "Import failed",
        description: error.message || "Failed to import maintenance history from photos",
        variant: "destructive",
      });
    },
  });

  // Text import mutation
  const textImportMutation = useMutation({
    mutationFn: async ({ text, vehicleId }: { text: string; vehicleId?: string }) => {
      const res = await apiRequest("POST", "/api/maintenance/import/text", { text, vehicleId });
      return await res.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Import successful!",
        description: data.message || `Imported ${data.count} maintenance record(s)`,
      });
      setTextDescription("");
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
    onError: (error: any) => {
      toast({
        title: "Import failed",
        description: error.message || "Failed to import maintenance history from description",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setSelectedFiles(files);

    // Create preview URLs
    const urls = files.map(file => URL.createObjectURL(file));
    setPreviewUrls(urls);
  };

  const handlePhotoImport = () => {
    if (selectedFiles.length === 0) {
      toast({
        title: "No files selected",
        description: "Please select at least one receipt photo",
        variant: "destructive",
      });
      return;
    }

    photoImportMutation.mutate({
      files: selectedFiles,
      vehicleId: selectedVehicleId || undefined,
    });
  };

  const handleTextImport = () => {
    if (!textDescription.trim()) {
      toast({
        title: "No description provided",
        description: "Please describe your maintenance history",
        variant: "destructive",
      });
      return;
    }

    textImportMutation.mutate({
      text: textDescription,
      vehicleId: selectedVehicleId || undefined,
    });
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-4xl mx-auto"
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Import Maintenance History</h1>
          <p className="text-muted-foreground">
            Import your past service records using photos, text descriptions, or manual entry
          </p>
        </div>

        {/* Vehicle selector */}
        {vehicles.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Select Vehicle (Optional)</CardTitle>
              <CardDescription>
                Choose which vehicle these records belong to
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
                <SelectTrigger data-testid="select-vehicle">
                  <SelectValue placeholder="All vehicles / Not specified" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All vehicles / Not specified</SelectItem>
                  {vehicles.map(vehicle => (
                    <SelectItem key={vehicle.id} value={vehicle.id}>
                      {vehicle.year} {vehicle.make} {vehicle.model}
                      {vehicle.nickname && ` "${vehicle.nickname}"`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="photo" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="photo" data-testid="tab-photo">
              <Camera className="w-4 h-4 mr-2" />
              Photo
            </TabsTrigger>
            <TabsTrigger value="text" data-testid="tab-text">
              <MessageSquare className="w-4 h-4 mr-2" />
              Text
            </TabsTrigger>
            <TabsTrigger value="manual" data-testid="tab-manual">
              <FileText className="w-4 h-4 mr-2" />
              Manual
            </TabsTrigger>
          </TabsList>

          {/* Photo Import */}
          <TabsContent value="photo">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5 text-primary" />
                  Upload Receipt Photos
                </CardTitle>
                <CardDescription>
                  Upload photos of your service receipts and we'll automatically extract the details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-8 text-center hover-elevate">
                  <input
                    type="file"
                    id="file-upload"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    data-testid="input-file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    <Camera className="w-12 h-12 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground">
                      JPG, PNG, or HEIC (max 10 files)
                    </p>
                  </label>
                </div>

                {/* Preview selected files */}
                {previewUrls.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {previewUrls.map((url, index) => (
                      <div key={index} className="relative rounded-lg overflow-hidden border">
                        <img
                          src={url}
                          alt={`Receipt ${index + 1}`}
                          className="w-full h-32 object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <Button
                  onClick={handlePhotoImport}
                  disabled={selectedFiles.length === 0 || photoImportMutation.isPending}
                  className="w-full"
                  data-testid="button-import-photo"
                >
                  {photoImportMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analyzing photos...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Import {selectedFiles.length} {selectedFiles.length === 1 ? 'Photo' : 'Photos'}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Text Import */}
          <TabsContent value="text">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  Describe Your Service History
                </CardTitle>
                <CardDescription>
                  Tell us about your maintenance in plain English and we'll create the records
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="text-description">Maintenance Description</Label>
                  <Textarea
                    id="text-description"
                    placeholder="Example: I changed my oil on January 15th at 45,000 miles and it cost $50. I also rotated my tires last month at the Honda dealership for $35."
                    value={textDescription}
                    onChange={(e) => setTextDescription(e.target.value)}
                    rows={8}
                    className="resize-none"
                    data-testid="textarea-description"
                  />
                  <p className="text-xs text-muted-foreground">
                    Include details like: service type, date, mileage, and cost
                  </p>
                </div>

                <Button
                  onClick={handleTextImport}
                  disabled={!textDescription.trim() || textImportMutation.isPending}
                  className="w-full"
                  data-testid="button-import-text"
                >
                  {textImportMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analyzing description...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Import from Description
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Manual Entry */}
          <TabsContent value="manual">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  Manual Entry
                </CardTitle>
                <CardDescription>
                  Use the regular form to add records one at a time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    Navigate to the Maintenance page to add records manually
                  </p>
                  <Button asChild data-testid="link-maintenance">
                    <a href="/maintenance">Go to Maintenance</a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Tips card */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Tips for Best Results</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <span>Take clear, well-lit photos of your receipts with all text visible</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <span>Include service date, mileage, cost, and service type in your descriptions</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <span>You can upload multiple receipts at once for batch processing</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <span>Imported records will automatically appear in your dashboard analytics</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
