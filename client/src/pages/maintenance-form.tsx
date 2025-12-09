import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertMaintenanceRecordSchema, type Vehicle, type InsertMaintenanceRecord, MAINTENANCE_CATEGORIES } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Wrench, Loader2, Upload, Camera, MessageSquare, FileText, CheckCircle2, AlertCircle, Calendar, Gauge, Zap, DollarSign, Sparkles, Lightbulb, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Category to maintenance items mapping (system health aligned)
const CATEGORY_ITEMS_MAP: Record<string, string[]> = {
  "Brakes": ["Brake Pads", "Rotors", "Brake Fluid"],
  "Engine": ["Oil Change", "Spark Plugs", "Timing Belt", "General Engine Service"],
  "Tires": ["Tire Rotation", "Tire Replacement", "Wheel Alignment"],
  "Battery": ["Battery Replacement", "Battery Test"],
  "Air Filters": ["Cabin Filter", "Engine Air Filter"],
  "Transmission": ["Transmission Flush", "Transmission Service"],
  "Cooling": ["Coolant Flush", "Radiator Service", "Water Pump"],
  "Electrical": ["Electrical Diagnostic", "Alternator", "Starter"],
  "Exhaust": ["Muffler Replacement", "Exhaust Inspection"],
  "Suspension": ["Shocks", "Struts", "Suspension Diagnostic"],
  "Fuel": ["Fuel Pump", "Fuel Filter", "Fuel System Cleaning"],
  "Steering": ["Steering Inspection", "Steering Fluid", "Steering Rack Service"],
};

const SERVICE_TYPES = [
  "Oil Change",
  "Tire Rotation", 
  "Tire Replacement",
  "Brake Service",
  "Battery Service",
  "Battery Replacement",
  "Transmission Service",
  "Engine Inspection",
  "General Inspection",
  "Fluid Change",
  "Filter Replacement",
  "Air Filter",
  "Cabin Filter",
  "Spark Plugs",
  "Alignment",
  "Suspension",
  "Cooling System",
  "Electrical",
  "Other"
];

// AI Suggestions Database
const AI_SUGGESTIONS: Record<string, { items: string[]; costRange: string; interval: string }> = {
  "oil change": { items: ["Full Synthetic", "Synthetic Blend", "Conventional"], costRange: "$45–$85", interval: "5,000–7,500 miles" },
  "tire rotation": { items: ["All-Season", "Performance", "Winter"], costRange: "$20–$50", interval: "5,000–8,000 miles" },
  "brake service": { items: ["Brake Pads", "Rotors", "Fluid"], costRange: "$150–$400", interval: "30,000–70,000 miles" },
  "battery service": { items: ["Battery Replacement", "Battery Test"], costRange: "$150–$300", interval: "3–5 years" },
  "tire replacement": { items: ["Performance", "All-Season", "Winter"], costRange: "$500–$1,200", interval: "3–5 years" },
};

export default function MaintenanceForm() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  
  // Import states
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [textDescription, setTextDescription] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const { data: maintenanceRecords } = useQuery<any[]>({
    queryKey: ["/api/maintenance"],
  });

  const form = useForm<InsertMaintenanceRecord>({
    resolver: zodResolver(insertMaintenanceRecordSchema),
    defaultValues: {
      vehicleId: "",
      date: new Date().toISOString(),
      mileage: 0,
      category: "",
      partName: "",
      serviceType: "General Inspection",
      cost: 0,
      notes: "",
    },
  });

  // Auto-fill mileage from last record
  useEffect(() => {
    if (maintenanceRecords && maintenanceRecords.length > 0) {
      const lastRecord = maintenanceRecords[maintenanceRecords.length - 1];
      if (lastRecord.mileage) {
        form.setValue("mileage", lastRecord.mileage + 1000);
      }
    }
  }, [maintenanceRecords, form]);

  // Manual entry mutation
  const mutation = useMutation({
    mutationFn: async (data: InsertMaintenanceRecord) => {
      return await apiRequest("POST", "/api/maintenance", data);
    },
    onSuccess: async (response: any) => {
      setShowSuccessOverlay(true);
      await queryClient.invalidateQueries({ queryKey: ["/api/maintenance"], refetchType: 'all' });
      await queryClient.invalidateQueries({ queryKey: ["/api/maintenance/recent"], refetchType: 'all' });
      await queryClient.invalidateQueries({ queryKey: ["/api/maintenance/upcoming"], refetchType: 'all' });
      // Invalidate system health to trigger dashboard refetch + notification
      await queryClient.invalidateQueries({ queryKey: ["/api/system-health"], refetchType: 'all' });
      
      // Show enhanced notification with health update info
      const healthUpdate = response?.healthUpdate;
      if (healthUpdate && healthUpdate.change > 0) {
        toast({
          title: "System Health Updated!",
          description: `${healthUpdate.category} health improved: ${healthUpdate.previousHealth}% → ${healthUpdate.newHealth}% (+${healthUpdate.change}%)`,
        });
      } else {
        toast({
          title: "Maintenance added!",
          description: "Your service record has been saved successfully.",
        });
      }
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
        description: error.message || "Failed to add maintenance record",
        variant: "destructive",
      });
    },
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
      return await apiRequest("POST", "/api/maintenance/import/text", { text, vehicleId });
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

  const requiredFields = ["vehicleId", "date", "mileage", "category", "serviceType"];

  const getInvalidFields = () => {
    return requiredFields.filter(field => {
      const error = form.formState.errors[field as keyof typeof form.formState.errors];
      return !!error;
    });
  };

  const onSubmit = (data: InsertMaintenanceRecord) => {
    const invalidFields = getInvalidFields();
    
    if (invalidFields.length > 0) {
      const button = document.querySelector("[data-testid='button-submit']") as HTMLElement;
      if (button) {
        button.classList.add("button-shake");
        setTimeout(() => button.classList.remove("button-shake"), 400);
      }
      
      const newTouched = new Set(invalidFields);
      setTouchedFields(newTouched);
      
      const firstInvalidElement = document.querySelector(
        `[data-field="${invalidFields[0]}"]`
      ) as HTMLElement;
      if (firstInvalidElement) {
        firstInvalidElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      
      toast({
        title: "Missing Information",
        description: "EvoSync needs this info to generate accurate predictions.",
        variant: "destructive",
      });
      return;
    }
    
    mutation.mutate(data);
  };

  const handleFieldBlur = (fieldName: string) => {
    setTouchedFields(prev => new Set(Array.from(prev).concat(fieldName)));
  };

  if (vehiclesLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!vehicles || vehicles.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-16">
          <Wrench className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
          <h2 className="text-2xl font-semibold mb-3">No vehicles found</h2>
          <p className="text-muted-foreground mb-8">
            You need to add a vehicle before logging maintenance.
          </p>
          <Button asChild data-testid="button-add-vehicle">
            <Link href="/vehicles/new">Add Vehicle</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Get all maintenance items from selected category
  const availableItems: Array<{ name: string; intervalMiles: number | null; intervalMonths: number | null }> = [];
  if (selectedCategory && CATEGORY_ITEMS_MAP[selectedCategory]) {
    availableItems.push(...CATEGORY_ITEMS_MAP[selectedCategory].map(name => ({ name, intervalMiles: null, intervalMonths: null })));
  }
  
  // Helper function to format interval
  const formatInterval = (miles: number | null, months: number | null): string => {
    const parts = [];
    if (miles) parts.push(`${miles.toLocaleString()} mi`);
    if (months) parts.push(`${months} mo`);
    return parts.length > 0 ? `(${parts.join(" / ")})` : "(as needed)";
  };

  const aiSuggestion = selectedCategory ? AI_SUGGESTIONS[selectedCategory.toLowerCase()] : null;

  return (
    <>
      <div className="max-w-3xl mx-auto pb-32 overflow-visible pt-2">
        <Button asChild variant="ghost" size="sm" data-testid="button-back">
          <Link href="/history">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to History
          </Link>
        </Button>

        <Card className="mt-4 overflow-visible">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Wrench className="h-8 w-8 text-primary" />
              <div>
                <CardTitle className="text-2xl">Add Maintenance</CardTitle>
                <CardDescription>
                  Log maintenance manually, import from photos, or describe in text
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="overflow-visible">
            <Tabs defaultValue="manual" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-4 h-9">
                <TabsTrigger value="manual" data-testid="tab-manual">
                  <FileText className="w-4 h-4 mr-2" />
                  Manual
                </TabsTrigger>
                <TabsTrigger value="photo" data-testid="tab-photo">
                  <Camera className="w-4 h-4 mr-2" />
                  Photo
                </TabsTrigger>
                <TabsTrigger value="text" data-testid="tab-text">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Text
                </TabsTrigger>
              </TabsList>

              {/* Manual Entry */}
              <TabsContent value="manual">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2 relative pb-20">
                    {/* AI Estimate Card */}
                    {aiSuggestion && (
                      <Alert className="border-accent/50 bg-accent/5">
                        <Sparkles className="h-4 w-4 text-accent" />
                        <AlertDescription className="ml-2">
                          <div className="space-y-1">
                            <p className="font-semibold text-sm">AI Estimate:</p>
                            <p className="text-xs">Expected again in ~{aiSuggestion.interval}</p>
                            <p className="text-xs">Estimated cost: {aiSuggestion.costRange}</p>
                          </div>
                        </AlertDescription>
                      </Alert>
                    )}

                    {/* SECTION 1: Service Information */}
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-white/70 flex items-center gap-2 mb-2">
                        <Gauge className="h-4 w-4 text-cyan-300/50" />
                        Service Information
                      </h3>
                      <div className="space-y-3 p-4 rounded-2xl backdrop-blur-md bg-white/5 border border-white/10 border-l-2 border-l-cyan-300/40 shadow-[0_0_20px_rgba(0,200,255,0.08)]">
                        
                        <FormField
                          control={form.control}
                          name="vehicleId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center gap-2 text-xs">
                                <Gauge className="h-3 w-3 text-primary" />
                                Vehicle *
                              </FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger data-testid="select-vehicle" className="text-sm rounded-xl bg-white/5 border border-white/10 focus:ring-2 ring-cyan-300/40 text-white/80 placeholder-white/40">
                                    <SelectValue placeholder="Select a vehicle" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {vehicles.map((vehicle) => (
                                    <SelectItem key={vehicle.id} value={vehicle.id}>
                                      {vehicle.nickname || `${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="grid gap-3 md:grid-cols-2">
                          <FormField
                            control={form.control}
                            name="date"
                            render={({ field }) => {
                              const isInvalid = !!touchedFields.has("date") && !!form.formState.errors.date;
                              return (
                              <FormItem data-field="date">
                                <FormLabel className="flex items-center gap-2 text-xs">
                                  <Calendar className="h-3 w-3 text-accent" />
                                  Service Date *
                                </FormLabel>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <FormControl>
                                      <Button
                                        variant="outline"
                                        className={cn(
                                          "w-full pl-3 text-left font-normal text-sm rounded-xl bg-white/5 border border-white/10 text-white/80",
                                          !field.value && "text-white/40",
                                          isInvalid && "validation-invalid"
                                        )}
                                        data-testid="button-date-picker"
                                        onBlur={() => handleFieldBlur("date")}
                                      >
                                        {field.value ? (
                                          format(new Date(field.value), "PPP")
                                        ) : (
                                          <span>Pick a date</span>
                                        )}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                      </Button>
                                    </FormControl>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-auto p-0" align="start">
                                    <CalendarComponent
                                      mode="single"
                                      selected={field.value ? new Date(field.value) : undefined}
                                      onSelect={(date) => field.onChange(date?.toISOString())}
                                      disabled={(date) => date > new Date()}
                                      initialFocus
                                    />
                                  </PopoverContent>
                                </Popover>
                                {isInvalid && (
                                  <div className="validation-error-message">
                                    <AlertCircle className="h-4 w-4 validation-invalid-icon" />
                                    EvoSync needs this information
                                  </div>
                                )}
                                <FormMessage />
                              </FormItem>
                              );
                            }}
                          />

                          <FormField
                            control={form.control}
                            name="mileage"
                            render={({ field }) => {
                              const isInvalid = !!touchedFields.has("mileage") && !!form.formState.errors.mileage;
                              return (
                              <FormItem data-field="mileage">
                                <FormLabel className="flex items-center gap-2 text-xs">
                                  <Gauge className="h-3 w-3 text-primary" />
                                  Mileage at Service *
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    placeholder="0"
                                    data-testid="input-mileage"
                                    className={cn("text-sm rounded-xl bg-white/5 border border-white/10 focus:ring-2 ring-cyan-300/40 text-white/80 placeholder-white/40", isInvalid && "validation-invalid")}
                                    {...field}
                                    onChange={(e) => field.onChange(parseInt(e.target.value))}
                                  />
                                </FormControl>
                                {isInvalid && (
                                  <div className="validation-error-message">
                                    <AlertCircle className="h-4 w-4 validation-invalid-icon" />
                                    EvoSync needs this information
                                  </div>
                                )}
                                <FormMessage />
                              </FormItem>
                            );
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* SECTION 2: Service Type */}
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-white/70 flex items-center gap-2 mb-2">
                        <Zap className="h-4 w-4 text-cyan-300/50" />
                        Service Type
                      </h3>
                      <div className="space-y-3 p-4 rounded-2xl backdrop-blur-md bg-white/5 border border-white/10 border-l-2 border-l-cyan-300/40 shadow-[0_0_20px_rgba(0,200,255,0.08)]">

                        <FormField
                          control={form.control}
                          name="category"
                          render={({ field }) => {
                            const isInvalid = !!touchedFields.has("category") && !!form.formState.errors.category;
                            return (
                            <FormItem data-field="category">
                              <FormLabel className="flex items-center gap-2 text-xs">
                                <Lightbulb className="h-3 w-3 text-accent" />
                                Maintenance Category *
                              </FormLabel>
                              <Select
                                onValueChange={(value) => {
                                  field.onChange(value);
                                  setSelectedCategory(value);
                                  form.setValue("partName", "");
                                }}
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger 
                                    data-testid="select-category"
                                    className={cn("text-sm rounded-xl bg-white/5 border border-white/10 focus:ring-2 ring-cyan-300/40 text-white/80", isInvalid && "validation-invalid")}
                                    onBlur={() => handleFieldBlur("category")}
                                  >
                                    <SelectValue placeholder="Select a category" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="max-h-[300px] z-50" side="bottom" sideOffset={4}>
                                  {MAINTENANCE_CATEGORIES && MAINTENANCE_CATEGORIES.map((category) => (
                                    <SelectItem key={category} value={category}>
                                      {category}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {isInvalid && (
                                <div className="validation-error-message text-xs">
                                  <AlertCircle className="h-3 w-3 validation-invalid-icon" />
                                  Category required
                                </div>
                              )}
                              <FormMessage />
                            </FormItem>
                            );
                          }}
                        />

                        <FormField
                          control={form.control}
                          name="partName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center gap-2 text-xs">
                                <Wrench className="h-3 w-3 text-primary" />
                                Maintenance Item *
                              </FormLabel>
                              {selectedCategory && availableItems.length > 0 ? (
                                <Select
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                >
                                  <FormControl>
                                    <SelectTrigger data-testid="select-part" className="text-sm rounded-xl bg-white/5 border border-white/10 focus:ring-2 ring-cyan-300/40 text-white/80">
                                      <SelectValue placeholder="Select an item" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent className="max-h-[300px] z-50" side="bottom" sideOffset={4}>
                                    {availableItems.map((item) => (
                                      <SelectItem key={item.name} value={item.name}>
                                        {item.name} {formatInterval(item.intervalMiles, item.intervalMonths)}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              ) : (
                                <FormControl>
                                  <Input
                                    placeholder="Enter item name or select a category first"
                                    data-testid="input-part-name"
                                    className="text-sm rounded-xl bg-white/5 border border-white/10 focus:ring-2 ring-cyan-300/40 text-white/80 placeholder-white/40"
                                    {...field}
                                  />
                                </FormControl>
                              )}
                              <FormDescription className="text-xs">
                                {selectedCategory ? "Select from recommended items" : "Select a category first"}
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="serviceType"
                          render={({ field }) => {
                            const isInvalid = !!touchedFields.has("serviceType") && !!form.formState.errors.serviceType;
                            return (
                            <FormItem data-field="serviceType">
                              <FormLabel className="flex items-center gap-2 text-xs">
                                <Zap className="h-3 w-3 text-primary" />
                                Service Type Performed *
                              </FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger 
                                    data-testid="select-service-type"
                                    className={cn("text-sm rounded-xl bg-white/5 border border-white/10 focus:ring-2 ring-cyan-300/40 text-white/80", isInvalid && "validation-invalid")}
                                    onBlur={() => handleFieldBlur("serviceType")}
                                  >
                                    <SelectValue placeholder="Select service type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="max-h-[300px] z-50" side="bottom" sideOffset={4}>
                                  {SERVICE_TYPES.map((type) => (
                                    <SelectItem key={type} value={type}>
                                      {type}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {isInvalid && (
                                <div className="validation-error-message text-xs">
                                  <AlertCircle className="h-3 w-3 validation-invalid-icon" />
                                  Service type required
                                </div>
                              )}
                              <FormMessage />
                            </FormItem>
                            );
                          }}
                        />
                      </div>
                    </div>

                    {/* SECTION 3: Details & Notes */}
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-white/70 flex items-center gap-2 mb-2">
                        <DollarSign className="h-4 w-4 text-cyan-300/50" />
                        Details & Notes
                      </h3>
                      <div className="space-y-3 p-4 rounded-2xl backdrop-blur-md bg-white/5 border border-white/10 border-l-2 border-l-cyan-300/40 shadow-[0_0_20px_rgba(0,200,255,0.08)]">

                        <FormField
                          control={form.control}
                          name="cost"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center gap-2 text-xs">
                                <DollarSign className="h-3 w-3 text-accent" />
                                Cost (optional)
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="text"
                                  placeholder="0"
                                  data-testid="input-cost"
                                  className="text-sm rounded-xl bg-white/5 border border-white/10 focus:ring-2 ring-cyan-300/40 text-white/80 placeholder-white/40"
                                  value={field.value !== null && field.value !== undefined && field.value !== 0 ? (field.value / 100).toString().replace(/\.0+$/, '') : ""}
                                  onChange={(e) => {
                                    const value = e.target.value.replace(/[^0-9.]/g, '');
                                    if (value === "" || value === null) {
                                      field.onChange(0);
                                    } else {
                                      const parsed = parseFloat(value);
                                      if (!isNaN(parsed)) {
                                        field.onChange(Math.round(parsed * 100));
                                      }
                                    }
                                  }}
                                />
                              </FormControl>
                              <FormDescription className="text-xs">In dollars (e.g., 25 or 25.50)</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="notes"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center gap-2 text-xs">
                                <MessageSquare className="h-3 w-3 text-primary" />
                                Notes (optional)
                              </FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Add any notes about this service..."
                                  className="min-h-[80px] text-sm rounded-xl bg-white/5 border border-white/10 focus:ring-2 ring-cyan-300/40 text-white/80 placeholder-white/40 resize-none"
                                  data-testid="textarea-notes"
                                  {...field}
                                  value={field.value || ""}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* AI Suggestions Display */}
                    {aiSuggestion && (
                      <div className="p-3 rounded-lg border border-accent/20 bg-accent/5 space-y-2">
                        <p className="text-xs font-semibold text-accent flex items-center gap-1">
                          <Sparkles className="h-3 w-3" />
                          Common Items
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {aiSuggestion.items.map((item) => (
                            <Button
                              key={item}
                              type="button"
                              size="sm"
                              variant="outline"
                              className="text-xs h-7 px-2"
                              onClick={() => form.setValue("partName", item)}
                              data-testid={`button-suggest-${item.toLowerCase()}`}
                            >
                              {item}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Save Button - Inside Form, Bottom Right */}
                    <div className="absolute bottom-4 right-4 z-30">
                      <Button
                        type="submit"
                        disabled={mutation.isPending}
                        className="gap-2 rounded-full px-6 py-3 bg-cyan-400/10 hover:bg-cyan-400/20 border border-cyan-300/30 text-cyan-100 shadow-[0_0_15px_rgba(0,200,255,0.35)] transition-all"
                        data-testid="button-submit"
                      >
                        {mutation.isPending ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            Save Maintenance
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </Form>
              </TabsContent>

              {/* Photo Import */}
              <TabsContent value="photo">
                <div className="space-y-6">
                  {/* Vehicle selector */}
                  {vehicles.length > 0 && (
                    <div className="space-y-2">
                      <Label htmlFor="photo-vehicle">Select Vehicle (Optional)</Label>
                      <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
                        <SelectTrigger id="photo-vehicle" data-testid="select-vehicle-photo">
                          <SelectValue placeholder="All vehicles / Not specified" />
                        </SelectTrigger>
                        <SelectContent>
                          {vehicles.map(vehicle => (
                            <SelectItem key={vehicle.id} value={vehicle.id}>
                              {vehicle.year} {vehicle.make} {vehicle.model}
                              {vehicle.nickname && ` "${vehicle.nickname}"`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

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

                  <div className="mt-6 p-4 border rounded-lg bg-muted/30">
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <Upload className="w-4 h-4 text-primary" />
                      Tips for Best Results
                    </h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>Take clear, well-lit photos with all text visible</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>Upload multiple receipts at once for batch processing</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </TabsContent>

              {/* Text Import */}
              <TabsContent value="text">
                <div className="space-y-6">
                  {/* Vehicle selector */}
                  {vehicles.length > 0 && (
                    <div className="space-y-2">
                      <Label htmlFor="text-vehicle">Select Vehicle (Optional)</Label>
                      <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
                        <SelectTrigger id="text-vehicle" data-testid="select-vehicle-text">
                          <SelectValue placeholder="All vehicles / Not specified" />
                        </SelectTrigger>
                        <SelectContent>
                          {vehicles.map(vehicle => (
                            <SelectItem key={vehicle.id} value={vehicle.id}>
                              {vehicle.year} {vehicle.make} {vehicle.model}
                              {vehicle.nickname && ` "${vehicle.nickname}"`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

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

                  <div className="mt-6 p-4 border rounded-lg bg-muted/30">
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-primary" />
                      Tips for Best Results
                    </h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>Include service date, mileage, cost, and service type</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>Records will automatically appear in your dashboard analytics</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Success Overlay */}
      {showSuccessOverlay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-sm mx-4 border-chart-2 shadow-2xl">
            <CardContent className="pt-6 text-center space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-chart-2/10 flex items-center justify-center animate-bounce">
                  <CheckCircle2 className="h-10 w-10 text-chart-2" />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">Maintenance Saved!</h2>
                <p className="text-sm text-muted-foreground">
                  Your service record has been successfully added to AutoRAY.
                </p>
              </div>
              <div className="flex gap-3 justify-center">
                <Button
                  variant="outline"
                  onClick={() => setShowSuccessOverlay(false)}
                  data-testid="button-continue-adding"
                >
                  Add Another
                </Button>
                <Button
                  onClick={() => setLocation("/history")}
                  className="gap-2 bg-gradient-to-r from-chart-2 to-chart-1"
                  data-testid="button-view-history"
                >
                  View History
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
