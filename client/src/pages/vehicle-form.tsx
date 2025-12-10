import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertVehicleSchema, type Vehicle, type InsertVehicle } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Car, Loader2, Check, ChevronsUpDown, Sparkles, AlertCircle, Upload, X, FileText, Image, RefreshCw } from "lucide-react";
import { Link } from "wouter";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { carMakes, getModelsForMake } from "@/data/car-makes-models";
import { useState, useEffect } from "react";
import { CalibrationWizard } from "@/components/calibration-wizard";
import { FormSection, FormRow } from "@/components/form-section";
import { WarningLightsChipSelector } from "@/components/warning-lights-chip-selector";
import { WarningLightGrid } from "@/components/warning-light-grid";
import { WarningLightGridCategorized } from "@/components/warning-light-grid-categorized";
import type { WarningLight } from "@shared/schema";

const formatVIN = (value: string): string =>
  value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .trim();

export default function VehicleForm() {
  const [, params] = useRoute("/vehicles/:id/edit");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const isEditing = !!params?.id;
  const [makeOpen, setMakeOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [isDecodingVin, setIsDecodingVin] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [missingServiceHistory, setMissingServiceHistory] = useState(false);
  const [showCalibrationWizard, setShowCalibrationWizard] = useState(false);
  const [createdVehicle, setCreatedVehicle] = useState<{ id: string; name: string } | null>(null);
  const [isRefreshingNhtsa, setIsRefreshingNhtsa] = useState(false);

  const { data: vehicle, isLoading: vehicleLoading } = useQuery<Vehicle>({
    queryKey: ["/api/vehicles", params?.id],
    enabled: isEditing,
  });

  const form = useForm<InsertVehicle>({
    resolver: zodResolver(insertVehicleSchema),
    defaultValues: {
      make: vehicle?.make || "",
      model: vehicle?.model || "",
      year: vehicle?.year || undefined,
      vehicleType: (vehicle?.vehicleType as "gas" | "diesel" | "electric" | "hybrid") || "gas",
      currentMileage: vehicle?.currentMileage !== undefined ? vehicle.currentMileage : undefined,
      lastServiceMileage: vehicle?.lastServiceMileage ?? undefined,
      lastServiceDate: vehicle?.lastServiceDate ? new Date(vehicle.lastServiceDate).toISOString().split('T')[0] : undefined,
      vin: vehicle?.vin || "",
      color: vehicle?.color || "",
      nickname: vehicle?.nickname || "",
      oilType: vehicle?.oilType || "",
      drivingBehavior: (vehicle?.drivingBehavior as "normal" | "light" | "aggressive") || "normal",
      batteryHealthPercentage: vehicle?.batteryHealthPercentage || undefined,
      warningLights: (vehicle?.warningLights as WarningLight[]) || [],
      drivingEnvironment: (vehicle?.drivingEnvironment as "city" | "mixed" | "highway") || undefined,
      climate: vehicle?.climate || "",
      condition: (vehicle?.condition as "Excellent" | "Good" | "Fair" | "Poor" | "Needs Repair") || undefined,
      vehicleConditionNotes: vehicle?.vehicleConditionNotes || "",
    },
  });

  const watchedMake = form.watch("make");
  const watchedVin = form.watch("vin");
  const isVinValid = watchedVin?.length === 17;

  useEffect(() => {
    if (isEditing && vehicle) {
      const hasNoServiceHistory = 
        (vehicle.lastServiceMileage === null || vehicle.lastServiceMileage === undefined) &&
        (vehicle.lastServiceDate === null || vehicle.lastServiceDate === undefined);
      setMissingServiceHistory(hasNoServiceHistory);
    }
  }, [isEditing, vehicle]);

  const decodeVIN = async () => {
    const vin = form.getValues("vin");
    
    if (!vin || vin.length !== 17) {
      toast({
        title: "Invalid VIN",
        description: "Please enter a valid 17-character VIN",
        variant: "destructive",
      });
      return;
    }

    setIsDecodingVin(true);

    try {
      const res = await fetch(`/api/nhtsa/decode-vin/${vin}`, {
        credentials: 'include',
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${res.status}: ${res.statusText}`);
      }
      
      const data = await res.json();

      if (data.Results && data.Results.length > 0) {
        const result = data.Results[0];
        
        if (result.ErrorCode && result.ErrorCode !== '0') {
          toast({
            title: "Invalid VIN",
            description: result.ErrorText || "Unable to decode this VIN. Please verify the VIN is correct.",
            variant: "destructive",
          });
          return;
        }

        const make = result.Make || result.Manufacturer || "";
        const model = result.Model || "";
        const year = parseInt(result.ModelYear) || new Date().getFullYear();

        if (make && model) {
          form.setValue("make", make);
          form.setValue("model", model);
          form.setValue("year", year);
          
          toast({
            title: "VIN decoded successfully!",
            description: `Found: ${year} ${make} ${model}`,
          });
        } else {
          toast({
            title: "Could not decode VIN",
            description: "Unable to extract vehicle information from this VIN",
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Could not decode VIN",
          description: "No results found for this VIN. Please verify it is correct.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("VIN decode error:", error);
      toast({
        title: "Error decoding VIN",
        description: error.message || "Failed to connect to VIN decoder service",
        variant: "destructive",
      });
    } finally {
      setIsDecodingVin(false);
    }
  };

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      try {
        if (isEditing) {
          return await apiRequest("PATCH", `/api/vehicles/${params.id}`, data);
        }
        return await apiRequest("POST", "/api/vehicles", data);
      } catch (error: any) {
        if (error.status === 400 && error.data?.field) {
          setFieldErrors({ [error.data.field]: error.data.message });
          const fieldElement = document.querySelector(`[data-field="${error.data.field}"]`) as HTMLElement;
          if (fieldElement) {
            fieldElement.scrollIntoView({ behavior: "smooth", block: "center" });
            fieldElement.classList.add("ring-2", "ring-red-500");
            setTimeout(() => fieldElement.classList.remove("ring-2", "ring-red-500"), 3000);
          }
          throw error;
        }
        throw error;
      }
    },
    onSuccess: async (newVehicle: any) => {
      setFieldErrors({});

      if (selectedFiles.length > 0 && !isEditing) {
        const formData = new FormData();
        selectedFiles.forEach(file => {
          formData.append('documents', file);
        });

        try {
          const res = await fetch(`/api/vehicles/${newVehicle.id}/documents`, {
            method: "POST",
            body: formData,
            credentials: "include",
          });

          if (!res.ok) {
            console.error("Document upload failed, but vehicle was created");
          }
        } catch (error) {
          console.error("Error uploading documents:", error);
        }
      }

      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles", newVehicle.id] });
      // Invalidate NHTSA queries when VIN is present
      if (newVehicle.vin) {
        queryClient.invalidateQueries({ queryKey: ["/api/nhtsa/intelligence", newVehicle.id] });
        queryClient.invalidateQueries({ queryKey: ["/api/nhtsa/safety", newVehicle.id] });
        queryClient.invalidateQueries({ queryKey: ["/api/vehicle-health", newVehicle.id] });
        queryClient.invalidateQueries({ queryKey: ["/api/predictive-maintenance", newVehicle.id] });
      }
      queryClient.invalidateQueries({ 
        predicate: (query) => {
          const key = query.queryKey;
          return (key[0] === "/api/ai/predictions-cache" || key[0] === "/api/ai/analytics-cache") && key.includes(newVehicle.id);
        }
      });
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance/upcoming", newVehicle.id] });
      
      toast({
        title: "Success",
        description: `Vehicle ${isEditing ? "updated" : "added"} successfully`,
      });
      
      form.reset();
      
      if (!isEditing && missingServiceHistory && newVehicle?.id) {
        const vehicleName = `${form.getValues("year")} ${form.getValues("make")} ${form.getValues("model")}`;
        setCreatedVehicle({ id: newVehicle.id, name: vehicleName });
        setShowCalibrationWizard(true);
      } else {
        setLocation("/vehicles");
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
      
      const errorObj = error as any;
      const isValidationError = errorObj.status === 400;
      
      if (!isValidationError) {
        const errorMessage = errorObj.data?.message || errorObj.message || `Failed to ${isEditing ? "update" : "add"} vehicle`;
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
      
      if (isEditing && vehicle) {
        form.reset({
          make: vehicle.make,
          model: vehicle.model,
          year: vehicle.year,
          vehicleType: (vehicle.vehicleType as "gas" | "diesel" | "electric" | "hybrid") || "gas",
          currentMileage: vehicle.currentMileage,
          lastServiceMileage: vehicle.lastServiceMileage ?? undefined,
          lastServiceDate: vehicle.lastServiceDate ? new Date(vehicle.lastServiceDate).toISOString().split('T')[0] : undefined,
          vin: vehicle.vin || "",
          color: vehicle.color || "",
          nickname: vehicle.nickname || "",
          oilType: vehicle.oilType || "",
          drivingBehavior: (vehicle.drivingBehavior as "normal" | "light" | "aggressive") || "normal",
          batteryHealthPercentage: vehicle.batteryHealthPercentage || undefined,
          warningLights: (vehicle.warningLights as WarningLight[]) || [],
          drivingEnvironment: (vehicle.drivingEnvironment as "city" | "mixed" | "highway") || undefined,
          climate: vehicle.climate || "",
          condition: (vehicle?.condition as "Excellent" | "Good" | "Fair" | "Poor" | "Needs Repair") || undefined,
          vehicleConditionNotes: vehicle.vehicleConditionNotes || "",
        });
      }
    },
  });

  const requiredFields = missingServiceHistory 
    ? ["vehicleType", "make", "model", "year", "currentMileage", "oilType", "drivingBehavior"]
    : ["vehicleType", "make", "model", "year", "currentMileage", "oilType", "drivingBehavior", "lastServiceMileage", "lastServiceDate"];
  
  const getInvalidFields = () => {
    return requiredFields.filter(field => {
      const error = form.formState.errors[field as keyof typeof form.formState.errors];
      return !!error;
    });
  };

  const onSubmit = async (data: InsertVehicle) => {
    // For PATCH requests, only send fields that are not undefined/empty
    let submitData: any = data;
    if (isEditing) {
      submitData = Object.fromEntries(
        Object.entries(data).filter(([, value]) => value !== undefined && value !== "")
      );
    }

    if (missingServiceHistory) {
      const nonServiceFields = ["vehicleType", "make", "model", "year", "currentMileage", "oilType", "drivingBehavior"];
      const invalidFields = nonServiceFields.filter(field => {
        const error = form.formState.errors[field as keyof typeof form.formState.errors];
        return !!error;
      });

      if (invalidFields.length > 0) {
        const button = document.querySelector("[data-testid='button-submit']") as HTMLElement;
        if (button) {
          button.classList.add("button-shake");
          setTimeout(() => button.classList.remove("button-shake"), 400);
        }
        
        const newTouched = new Set(invalidFields);
        setTouchedFields(newTouched);
        
        toast({
          title: "Missing Information",
          description: "EvoSync needs this info to generate accurate predictions.",
          variant: "destructive",
        });
        return;
      }

      const vehicleData = {
        ...data,
        lastServiceDate: null,
        lastServiceMileage: null,
        currentMileage: typeof data.currentMileage === 'string'
          ? parseInt(data.currentMileage as any)
          : data.currentMileage,
      };
      mutation.mutate(vehicleData);
      return;
    }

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
    
    const vehicleData = {
      ...data,
      lastServiceDate: data.lastServiceDate && typeof data.lastServiceDate === 'string'
        ? new Date(data.lastServiceDate)
        : data.lastServiceDate,
      lastServiceMileage: typeof data.lastServiceMileage === 'string'
        ? parseInt(data.lastServiceMileage as any)
        : data.lastServiceMileage,
      currentMileage: typeof data.currentMileage === 'string'
        ? parseInt(data.currentMileage as any)
        : data.currentMileage,
    };
    
    mutation.mutate(vehicleData);
  };

  const handleFieldBlur = (fieldName: string) => {
    setTouchedFields(prev => new Set([...Array.from(prev), fieldName]));
  };

  const acceptedFileTypes = [
    'image/jpeg', 'image/png', 'image/heic',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  const getFileExtension = (fileName: string): string => {
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    return ext;
  };

  const isValidFile = (file: File): boolean => {
    const validExts = ['jpg', 'jpeg', 'png', 'heic', 'pdf', 'doc', 'docx'];
    const ext = getFileExtension(file.name);
    const isValidType = acceptedFileTypes.includes(file.type);
    const isValidSize = file.size <= 10 * 1024 * 1024;
    return (validExts.includes(ext) && isValidType && isValidSize);
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    
    const newFiles = Array.from(files).filter(file => {
      if (!isValidFile(file)) {
        toast({
          title: "Invalid file",
          description: `${file.name} is not supported or exceeds 10MB limit`,
          variant: "destructive",
        });
        return false;
      }
      return true;
    });

    setSelectedFiles(prev => [...prev, ...newFiles]);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (fileName: string) => {
    const ext = getFileExtension(fileName).toLowerCase();
    if (['jpg', 'jpeg', 'png', 'heic'].includes(ext)) {
      return <Image className="h-4 w-4 text-primary" />;
    }
    return <FileText className="h-4 w-4 text-primary" />;
  };

  if (isEditing && vehicleLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Button asChild variant="ghost" size="sm" data-testid="button-back">
        <Link href="/vehicles">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Vehicles
        </Link>
      </Button>

      <div className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 shadow-xl shadow-cyan-500/5 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-primary/10">
            <Car className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-foreground">
              {isEditing ? "Edit Vehicle" : "Add New Vehicle"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isEditing ? "Update your vehicle information" : "Add a new vehicle to track maintenance"}
            </p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            {/* SECTION: Vehicle Identification */}
            <FormSection title="Vehicle Identification">
              <FormField
                control={form.control}
                name="vin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/80">VIN (Optional)</FormLabel>
                    <div className="flex gap-2">
                      <FormControl>
                        <Input
                          placeholder="Enter 17-character VIN"
                          data-testid="input-vin"
                          maxLength={17}
                          className={cn(
                            "bg-white/5 border-white/10 transition-all duration-500 ease-out",
                            isVinValid 
                              ? "ring-2 ring-cyan-400/50 border-cyan-400/40 shadow-[0_0_16px_rgba(34,211,238,0.15)]" 
                              : watchedVin && watchedVin.length > 0 && watchedVin.length < 17 
                                ? "border-amber-400/30" 
                                : ""
                          )}
                          {...field}
                          onChange={(e) => field.onChange(formatVIN(e.target.value))}
                        />
                      </FormControl>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={decodeVIN}
                        disabled={isDecodingVin || !field.value || field.value.length !== 17}
                        data-testid="button-decode-vin"
                        className="flex-shrink-0 bg-white/5 border-white/10 hover:bg-white/10"
                      >
                        {isDecodingVin ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <FormMessage />
                    <p className="text-xs text-white/40">
                      Auto-fill Make, Model, and Year from VIN. Not stored or used for ownership history.
                    </p>
                  </FormItem>
                )}
              />
            </FormSection>

            {/* SECTION: Vehicle Basics */}
            <FormSection title="Vehicle Basics">
              <FormRow>
                <FormField
                  control={form.control}
                  name="vehicleType"
                  render={({ field }) => {
                    const isInvalid = touchedFields.has("vehicleType") && form.formState.errors.vehicleType;
                    return (
                      <FormItem data-field="vehicleType">
                        <FormLabel className={cn("text-white/80", form.formState.errors.vehicleType && "text-red-400")}>
                          Fuel Type *
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger 
                              data-testid="select-vehicle-type"
                              className={cn("bg-white/5 border-white/10", isInvalid && "border-red-400/50")}
                              onBlur={() => handleFieldBlur("vehicleType")}
                            >
                              <SelectValue placeholder="Select fuel type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="gas">Gasoline</SelectItem>
                            <SelectItem value="diesel">Diesel</SelectItem>
                            <SelectItem value="electric">Electric</SelectItem>
                            <SelectItem value="hybrid">Hybrid</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />

                <FormField
                  control={form.control}
                  name="oilType"
                  render={({ field }) => {
                    const isInvalid = touchedFields.has("oilType") && form.formState.errors.oilType;
                    return (
                      <FormItem data-field="oilType">
                        <FormLabel className={cn("text-white/80", form.formState.errors.oilType && "text-red-400")}>
                          Oil Type *
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger 
                              data-testid="select-oil-type"
                              className={cn("bg-white/5 border-white/10", isInvalid && "border-red-400/50")}
                              onBlur={() => handleFieldBlur("oilType")}
                            >
                              <SelectValue placeholder="Select oil type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="0W-20">0W-20</SelectItem>
                            <SelectItem value="5W-20">5W-20</SelectItem>
                            <SelectItem value="5W-30">5W-30</SelectItem>
                            <SelectItem value="10W-30">10W-30</SelectItem>
                            <SelectItem value="10W-40">10W-40</SelectItem>
                            <SelectItem value="synthetic">Full Synthetic</SelectItem>
                            <SelectItem value="blend">Synthetic Blend</SelectItem>
                            <SelectItem value="conventional">Conventional</SelectItem>
                            <SelectItem value="unknown">Not Sure</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </FormRow>

              <FormRow>
                <FormField
                  control={form.control}
                  name="drivingBehavior"
                  render={({ field }) => {
                    const isInvalid = touchedFields.has("drivingBehavior") && form.formState.errors.drivingBehavior;
                    return (
                      <FormItem data-field="drivingBehavior">
                        <FormLabel className={cn("text-white/80", form.formState.errors.drivingBehavior && "text-red-400")}>
                          Driving Behavior *
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger 
                              data-testid="select-driving-behavior"
                              className={cn("bg-white/5 border-white/10", isInvalid && "border-red-400/50")}
                              onBlur={() => handleFieldBlur("drivingBehavior")}
                            >
                              <SelectValue placeholder="Select driving style" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="light">Light (conservative, highway)</SelectItem>
                            <SelectItem value="normal">Normal (mixed, moderate)</SelectItem>
                            <SelectItem value="aggressive">Aggressive (city, stop-and-go)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />

                <FormField
                  control={form.control}
                  name="condition"
                  render={({ field }) => {
                    const isInvalid = touchedFields.has("condition") && form.formState.errors.condition;
                    return (
                      <FormItem data-field="condition">
                        <FormLabel className={cn("text-white/80", form.formState.errors.condition && "text-red-400")}>Vehicle Condition</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <FormControl>
                            <SelectTrigger 
                              data-testid="select-vehicle-condition"
                              className={cn("bg-white/5 border-white/10", isInvalid && "border-red-400/50")}
                              onBlur={() => handleFieldBlur("condition")}
                            >
                              <SelectValue placeholder="Select condition" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Excellent">Excellent</SelectItem>
                            <SelectItem value="Good">Good</SelectItem>
                            <SelectItem value="Fair">Fair</SelectItem>
                            <SelectItem value="Poor">Poor</SelectItem>
                            <SelectItem value="Needs Repair">Needs Repair</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </FormRow>

              <FormRow>
                <FormField
                  control={form.control}
                  name="make"
                  render={({ field }) => {
                    const isInvalid = touchedFields.has("make") && form.formState.errors.make;
                    return (
                      <FormItem className="flex flex-col" data-field="make">
                        <FormLabel className={cn("text-white/80", form.formState.errors.make && "text-red-400")}>
                          Make *
                        </FormLabel>
                        <Popover open={makeOpen} onOpenChange={setMakeOpen}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "justify-between bg-white/5 border-white/10 hover:bg-white/10",
                                  !field.value && "text-muted-foreground",
                                  isInvalid && "border-red-400/50"
                                )}
                                data-testid="button-make-combobox"
                                onBlur={() => handleFieldBlur("make")}
                              >
                                {field.value || "Select make..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-[300px] p-0">
                            <Command>
                              <CommandInput placeholder="Search makes..." data-testid="input-make-search" />
                              <CommandList>
                                <CommandEmpty>No make found.</CommandEmpty>
                                <CommandGroup>
                                  {carMakes.map((make) => (
                                    <CommandItem
                                      key={make}
                                      value={make}
                                      onSelect={() => {
                                        field.onChange(make);
                                        form.setValue("model", "");
                                        setMakeOpen(false);
                                      }}
                                      data-testid={`option-make-${make.toLowerCase().replace(/\s+/g, '-')}`}
                                    >
                                      <Check className={cn("mr-2 h-4 w-4", field.value === make ? "opacity-100" : "opacity-0")} />
                                      {make}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />

                <FormField
                  control={form.control}
                  name="model"
                  render={({ field }) => {
                    const availableModels = watchedMake ? getModelsForMake(watchedMake) : [];
                    const isInvalid = touchedFields.has("model") && form.formState.errors.model;
                    
                    return (
                      <FormItem 
                        className={cn(
                          "flex flex-col transition-opacity duration-300",
                          !watchedMake && "opacity-50"
                        )} 
                        data-field="model"
                      >
                        <FormLabel className={cn("text-white/80", form.formState.errors.model && "text-red-400")}>
                          Model *
                        </FormLabel>
                        <Popover open={modelOpen} onOpenChange={setModelOpen}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                disabled={!watchedMake}
                                className={cn(
                                  "justify-between bg-white/5 border-white/10 hover:bg-white/10",
                                  !field.value && "text-muted-foreground",
                                  isInvalid && "border-red-400/50"
                                )}
                                data-testid="button-model-combobox"
                                onBlur={() => handleFieldBlur("model")}
                              >
                                {field.value || (watchedMake ? "Select model..." : "Select make first")}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-[300px] p-0">
                            <Command>
                              <CommandInput placeholder="Search models..." data-testid="input-model-search" />
                              <CommandList>
                                <CommandEmpty>No model found.</CommandEmpty>
                                <CommandGroup>
                                  {availableModels.map((model) => (
                                    <CommandItem
                                      key={model}
                                      value={model}
                                      onSelect={() => {
                                        field.onChange(model);
                                        setModelOpen(false);
                                      }}
                                      data-testid={`option-model-${model.toLowerCase().replace(/\s+/g, '-')}`}
                                    >
                                      <Check className={cn("mr-2 h-4 w-4", field.value === model ? "opacity-100" : "opacity-0")} />
                                      {model}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </FormRow>

              <FormRow>
                <FormField
                  control={form.control}
                  name="year"
                  render={({ field }) => {
                    const isInvalid = touchedFields.has("year") && form.formState.errors.year;
                    const currentYear = new Date().getFullYear();
                    const yearOptions = Array.from({ length: currentYear - 1980 + 1 }, (_, i) => currentYear - i);
                    
                    return (
                      <FormItem data-field="year">
                        <FormLabel className={cn("text-white/80", form.formState.errors.year && "text-red-400")}>
                          Year *
                        </FormLabel>
                        <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value ? String(field.value) : ""}>
                          <FormControl>
                            <SelectTrigger 
                              data-testid="select-year"
                              className={cn("bg-white/5 border-white/10", isInvalid && "border-red-400/50")}
                              onBlur={() => handleFieldBlur("year")}
                            >
                              <SelectValue placeholder="Select year" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {yearOptions.map((year) => (
                              <SelectItem key={year} value={String(year)}>{year}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />

                <FormField
                  control={form.control}
                  name="currentMileage"
                  render={({ field }) => {
                    const isInvalid = touchedFields.has("currentMileage") && form.formState.errors.currentMileage;
                    return (
                      <FormItem data-field="currentMileage">
                        <FormLabel className={cn("text-white/80", form.formState.errors.currentMileage && "text-red-400")}>
                          Current Mileage *
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="e.g., 45000"
                            data-testid="input-mileage"
                            className={cn("bg-white/5 border-white/10", isInvalid && "border-red-400/50")}
                            {...field}
                            onBlur={() => handleFieldBlur("currentMileage")}
                            onChange={(e) => field.onChange(parseInt(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </FormRow>
            </FormSection>

            {/* SECTION: Usage Details */}
            <FormSection title="Usage Details">
              <FormField
                control={form.control}
                name="warningLights"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/80">Dashboard Warning Lights</FormLabel>
                    <FormControl>
                      <WarningLightGridCategorized
                        selectedLightIds={(field.value || []).map((light: WarningLight) => light.id)}
                        onLightToggle={(lightId: string, name: string) => {
                          const currentLights = (field.value || []) as WarningLight[];
                          const isSelected = currentLights.some(light => light.id === lightId);
                          
                          let newLights: WarningLight[];
                          if (isSelected) {
                            newLights = currentLights.filter(light => light.id !== lightId);
                          } else {
                            newLights = [
                              ...currentLights,
                              {
                                id: lightId,
                                name: name,
                                active: true,
                                detectedDate: new Date().toISOString(),
                              }
                            ];
                          }
                          
                          field.onChange(newLights);
                        }}
                        className="min-h-[600px]"
                      />
                    </FormControl>
                    <p className="text-xs text-white/40 mt-2">
                      Click any warning light to learn more and select it for your vehicle. Use the category headers to expand/collapse sections.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormRow>
                <FormField
                  control={form.control}
                  name="climate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/80">Climate</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-climate" className="bg-white/5 border-white/10">
                            <SelectValue placeholder="Select climate" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="hot-humid">Hot & Humid</SelectItem>
                          <SelectItem value="hot-dry">Hot & Dry</SelectItem>
                          <SelectItem value="temperate">Temperate</SelectItem>
                          <SelectItem value="cold">Cold</SelectItem>
                          <SelectItem value="cold-snowy">Cold & Snowy</SelectItem>
                          <SelectItem value="coastal">Coastal / Salt Air</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="drivingEnvironment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/80">Mostly Drive In</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-driving-environment" className="bg-white/5 border-white/10">
                            <SelectValue placeholder="Select environment" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="city">City / Stop-and-go</SelectItem>
                          <SelectItem value="mixed">Mixed / Suburban</SelectItem>
                          <SelectItem value="highway">Highway / Long distance</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </FormRow>
            </FormSection>

            {/* SECTION: Condition & Notes */}
            <FormSection title="Condition & Notes">
              <FormField
                control={form.control}
                name="vehicleConditionNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/80">Vehicle Notes</FormLabel>
                    <FormControl>
                      <textarea
                        placeholder="Add notes about vehicle condition (e.g., Recent rust repair, New transmission, Known squeaky door)"
                        data-testid="textarea-vehicle-notes"
                        className="flex min-h-[100px] w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400/40 disabled:cursor-not-allowed disabled:opacity-50"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Document Upload */}
              <div className="space-y-3">
                <p className="text-xs text-white/60">Upload Documents (Optional)</p>
                <div
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  className={cn(
                    "border border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-200",
                    isDragging 
                      ? "border-cyan-400/50 bg-cyan-400/5" 
                      : "border-white/20 hover:border-white/30 bg-white/5"
                  )}
                >
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.heic,.pdf,.doc,.docx"
                    onChange={(e) => handleFileSelect(e.target.files)}
                    className="hidden"
                    id="file-input"
                    data-testid="input-documents"
                  />
                  <label htmlFor="file-input" className="cursor-pointer">
                    <Upload className="h-6 w-6 mx-auto mb-2 text-white/40" />
                    <p className="text-sm text-white/60">Drag files here or click to browse</p>
                    <p className="text-xs text-white/40 mt-1">JPG, PNG, PDF, DOC • Max 10MB</p>
                  </label>
                </div>

                {selectedFiles.length > 0 && (
                  <div className="space-y-2">
                    {selectedFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-white/5 p-3 rounded-md border border-white/10">
                        <div className="flex items-center gap-2 min-w-0">
                          {getFileIcon(file.name)}
                          <div className="min-w-0">
                            <p className="text-sm truncate text-white/80">{file.name}</p>
                            <p className="text-xs text-white/40">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFile(index)}
                          data-testid={`button-remove-file-${index}`}
                          className="flex-shrink-0 text-white/40 hover:text-white/80"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </FormSection>

            {/* SECTION: Service History */}
            <FormSection title="Service History">
              {!missingServiceHistory ? (
                <>
                  <FormRow>
                    <FormField
                      control={form.control}
                      name="lastServiceMileage"
                      render={({ field }) => {
                        const isInvalid = touchedFields.has("lastServiceMileage") && form.formState.errors.lastServiceMileage;
                        return (
                          <FormItem data-field="lastServiceMileage">
                            <FormLabel className={cn("text-white/80", form.formState.errors.lastServiceMileage && "text-red-400")}>
                              Last Service Mileage *
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="e.g., 45000"
                                data-testid="input-last-service-mileage"
                                className={cn("bg-white/5 border-white/10", isInvalid && "border-red-400/50")}
                                value={field.value ? String(field.value) : ""}
                                onBlur={() => handleFieldBlur("lastServiceMileage")}
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />

                    <FormField
                      control={form.control}
                      name="lastServiceDate"
                      render={({ field }) => {
                        const isInvalid = touchedFields.has("lastServiceDate") && form.formState.errors.lastServiceDate;
                        return (
                          <FormItem data-field="lastServiceDate">
                            <FormLabel className={cn("text-white/80", form.formState.errors.lastServiceDate && "text-red-400")}>
                              Last Service Date *
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                data-testid="input-last-service-date"
                                className={cn("bg-white/5 border-white/10", isInvalid && "border-red-400/50")}
                                value={field.value ? (typeof field.value === 'string' ? field.value : new Date(field.value).toISOString().split('T')[0]) : ""}
                                onBlur={() => handleFieldBlur("lastServiceDate")}
                                onChange={(e) => field.onChange(e.target.value || undefined)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />
                  </FormRow>
                  
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-white/50 hover:text-white/80"
                    onClick={() => {
                      setMissingServiceHistory(true);
                      form.clearErrors(["lastServiceMileage", "lastServiceDate"]);
                    }}
                    data-testid="button-no-maintenance-history"
                  >
                    I Don't Have My Maintenance History
                  </Button>
                </>
              ) : (
                <div className="bg-amber-500/10 rounded-lg p-4 border border-amber-500/20">
                  <div className="flex items-center gap-2 text-amber-400 mb-2">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">Limited Data Mode</span>
                  </div>
                  <p className="text-xs text-white/60 mb-3">Add service history to improve EvoSync predictions.</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setMissingServiceHistory(false)}
                    data-testid="button-add-maintenance-history"
                    className="bg-white/5 border-white/20"
                  >
                    Add Service History
                  </Button>
                </div>
              )}
            </FormSection>

            {/* SECTION: Optional Enhancements */}
            <FormSection title="Optional Enhancements">
              <FormRow>
                <FormField
                  control={form.control}
                  name="nickname"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/80">Nickname</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., My Daily Driver"
                          data-testid="input-nickname"
                          className="bg-white/5 border-white/10"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="color"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/80">Color</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Silver"
                          data-testid="input-color"
                          className="bg-white/5 border-white/10"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </FormRow>
            </FormSection>

            {/* Submit Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={mutation.isPending}
                className="flex-1 bg-primary hover:bg-primary/90"
                data-testid="button-submit"
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {isEditing ? "Updating..." : "Adding..."}
                  </>
                ) : (
                  isEditing ? "Update Vehicle" : "Add Vehicle"
                )}
              </Button>
              <Button type="button" variant="outline" asChild data-testid="button-cancel" className="bg-white/5 border-white/10">
                <Link href="/vehicles">Cancel</Link>
              </Button>
              {isEditing && params?.id && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isRefreshingNhtsa}
                  onClick={async () => {
                    setIsRefreshingNhtsa(true);
                    try {
                      await apiRequest("POST", `/api/nhtsa/refresh/${params.id}`);
                      toast({
                        title: "Safety Data Refreshed",
                        description: "NHTSA safety and recall data has been updated.",
                      });
                      queryClient.invalidateQueries({ queryKey: ["/api/nhtsa/vehicle", params.id] });
                      queryClient.invalidateQueries({ queryKey: ["/api/vehicles", params.id] });
                    } catch (error) {
                      toast({
                        title: "Refresh Failed",
                        description: "Could not refresh NHTSA data. Please try again.",
                        variant: "destructive",
                      });
                    } finally {
                      setIsRefreshingNhtsa(false);
                    }
                  }}
                  data-testid="button-refresh-nhtsa"
                  className="bg-white/5 border-white/10"
                >
                  {isRefreshingNhtsa ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh Safety
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
        </Form>
      </div>

      {createdVehicle && (
        <CalibrationWizard
          vehicleId={createdVehicle.id}
          vehicleName={createdVehicle.name}
          open={showCalibrationWizard}
          onOpenChange={(open) => {
            if (!open && showCalibrationWizard) {
              setShowCalibrationWizard(false);
              setLocation("/vehicles");
            }
          }}
          onComplete={() => {
            setShowCalibrationWizard(false);
            setLocation("/vehicles");
          }}
        />
      )}
    </div>
  );
}
