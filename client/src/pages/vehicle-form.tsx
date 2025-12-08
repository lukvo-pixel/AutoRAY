import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

// VIN formatting helper: uppercase letters, keep numbers, strip spaces/invalid chars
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
      warningLights: vehicle?.warningLights || "",
      drivingEnvironment: (vehicle?.drivingEnvironment as "city" | "mixed" | "highway") || undefined,
      climate: vehicle?.climate || "",
      condition: (vehicle?.condition as "Excellent" | "Good" | "Fair" | "Poor" | "Needs Repair") || undefined,
      vehicleConditionNotes: vehicle?.vehicleConditionNotes || "",
    },
  });

  // Detect missing service history when editing
  useEffect(() => {
    if (isEditing && vehicle) {
      const hasNoServiceHistory = 
        (vehicle.lastServiceMileage === null || vehicle.lastServiceMileage === undefined) &&
        (vehicle.lastServiceDate === null || vehicle.lastServiceDate === undefined);
      setMissingServiceHistory(hasNoServiceHistory);
    }
  }, [isEditing, vehicle]);

  // VIN decoder function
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
      // Use backend proxy to avoid CORS issues with NHTSA API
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
        
        // Check for NHTSA error code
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
          // Keep the VIN field value so it gets saved
          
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
    mutationFn: async (data: InsertVehicle) => {
      try {
        if (isEditing) {
          return await apiRequest("PATCH", `/api/vehicles/${params.id}`, data);
        }
        return await apiRequest("POST", "/api/vehicles", data);
      } catch (error: any) {
        // Handle 400 validation errors with field-specific messages
        if (error.status === 400 && error.data?.field) {
          setFieldErrors({ [error.data.field]: error.data.message });
          // Highlight the field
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
      // Clear any field errors on success
      setFieldErrors({});

      // Upload documents if any were selected (only for new vehicles)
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

      // Invalidate queries to refresh vehicle data - scoped to prevent cascading reloads
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      // Invalidate vehicle-specific analytics and predictions on vehicle change
      queryClient.invalidateQueries({ 
        predicate: (query) => {
          const key = query.queryKey;
          return (key[0] === "/api/ai/predictions-cache" || key[0] === "/api/ai/analytics-cache") && key.includes(newVehicle.id);
        }
      });
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance/upcoming", newVehicle.id] });
      
      // Show success and navigate ONLY on successful update
      toast({
        title: "Success",
        description: `Vehicle ${isEditing ? "updated" : "added"} successfully`,
      });
      
      // Reset form only after confirmed success
      form.reset();
      
      // For new vehicles without service history, show calibration wizard
      if (!isEditing && missingServiceHistory && newVehicle?.id) {
        const vehicleName = `${form.getValues("year")} ${form.getValues("make")} ${form.getValues("model")}`;
        setCreatedVehicle({ id: newVehicle.id, name: vehicleName });
        setShowCalibrationWizard(true);
        // Don't navigate yet - let them complete calibration first
      } else {
        setLocation("/vehicles");
      }
    },
    onError: (error: Error) => {
      // On error, DO NOT clear form data - keep existing values for retry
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
      
      // Determine if this is a validation error (400) or server error (500+)
      const errorObj = error as any;
      const isValidationError = errorObj.status === 400;
      
      // For validation errors, don't show toast - field errors are already displayed
      // For real server errors (500+), show toast
      if (!isValidationError) {
        const errorMessage = errorObj.data?.message || errorObj.message || `Failed to ${isEditing ? "update" : "add"} vehicle`;
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
      
      // If editing and update failed, restore vehicle data from query
      if (isEditing && vehicle) {
        // Re-populate form with previous vehicle data to show user what was on server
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
          warningLights: vehicle.warningLights || "",
          drivingEnvironment: (vehicle.drivingEnvironment as "city" | "mixed" | "highway") || undefined,
          climate: vehicle.climate || "",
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

  // Auto-correct user input for Level 6 Adaptive AI behavior
  const autoCorrectInput = (data: InsertVehicle): InsertVehicle => {
    const now = new Date();
    const currentYear = now.getFullYear();
    
    return {
      ...data,
      // Clamp year to current year (prevent future years breaking OEM data)
      year: Math.min(data.year || currentYear, currentYear),
      // Keep null service dates as null (user doesn't have history), only clamp if date exists and is in future
      lastServiceDate: data.lastServiceDate 
        ? (new Date(data.lastServiceDate) > now ? now.toISOString().split('T')[0] : data.lastServiceDate)
        : null,
      // Keep null service mileage as null
      lastServiceMileage: data.lastServiceMileage ?? null,
    };
  };

  const onSubmit = async (data: InsertVehicle) => {
    // If user selected "no service history", skip service history validation
    if (missingServiceHistory) {
      // Validate only non-service-history fields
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

      // Submit with null service history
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

    // Normal validation path when user has service history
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
    
    // Convert date strings to Date objects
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
    const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB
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

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Car className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-2xl">
                {isEditing ? "Edit Vehicle" : "Add New Vehicle"}
              </CardTitle>
              <CardDescription>
                {isEditing ? "Update your vehicle information" : "Add a new vehicle to track maintenance"}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Vehicle Type */}
              <FormField
                control={form.control}
                name="vehicleType"
                render={({ field }) => {
                  const isInvalid = touchedFields.has("vehicleType") && form.formState.errors.vehicleType;
                  return (
                    <FormItem data-field="vehicleType">
                      <FormLabel className={form.formState.errors.vehicleType ? "text-red-500 font-semibold" : ""}>Fuel Type * {form.formState.errors.vehicleType && <span className="text-red-500">— EvoSync needs this information</span>}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger 
                            data-testid="select-vehicle-type"
                            className={isInvalid ? "validation-invalid" : ""}
                            onBlur={() => handleFieldBlur("vehicleType")}
                            aria-invalid={!!isInvalid}
                          >
                            <SelectValue placeholder="Select fuel type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="gas">Gas</SelectItem>
                          <SelectItem value="diesel">Diesel</SelectItem>
                          <SelectItem value="hybrid">Hybrid</SelectItem>
                          <SelectItem value="electric">Electric</SelectItem>
                        </SelectContent>
                      </Select>
                      {isInvalid && (
                        <div className="validation-error-message">
                          <AlertCircle className="h-4 w-4 validation-invalid-icon" />
                          EvoSync needs this information to analyze your vehicle accurately
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />

              {/* Oil Type - Only for gas, diesel, and hybrid vehicles */}
              {(form.watch("vehicleType") === "gas" || form.watch("vehicleType") === "diesel" || form.watch("vehicleType") === "hybrid") && (
                <FormField
                  control={form.control}
                  name="oilType"
                  render={({ field }) => {
                    const isInvalid = touchedFields.has("oilType") && form.formState.errors.oilType;
                    return (
                    <FormItem data-field="oilType">
                      <FormLabel className={form.formState.errors.oilType ? "text-red-500 font-semibold" : ""}>Oil Type * {form.formState.errors.oilType && <span className="text-red-500">— EvoSync needs this information</span>}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger 
                            data-testid="select-oil-type"
                            className={isInvalid ? "validation-invalid" : ""}
                            onBlur={() => handleFieldBlur("oilType")}
                            aria-invalid={!!isInvalid}
                          >
                            <SelectValue placeholder="Select oil type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="conventional">Conventional (3,000 mi interval)</SelectItem>
                          <SelectItem value="synthetic_blend">Synthetic Blend (5,000 mi interval)</SelectItem>
                          <SelectItem value="full_synthetic">Full Synthetic (7,500 mi interval)</SelectItem>
                        </SelectContent>
                      </Select>
                      {isInvalid && (
                        <div className="validation-error-message">
                          <AlertCircle className="h-4 w-4 validation-invalid-icon" />
                          EvoSync needs this information to analyze your vehicle accurately
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                    );
                  }}
                />
              )}

              {/* Battery Health - Only for electric vehicles */}
              {form.watch("vehicleType") === "electric" && (
                <FormField
                  control={form.control}
                  name="batteryHealthPercentage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Battery Health (%)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="100"
                          min="0"
                          max="100"
                          data-testid="input-battery-health"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Driving Behavior */}
              <FormField
                control={form.control}
                name="drivingBehavior"
                render={({ field }) => {
                  const isInvalid = touchedFields.has("drivingBehavior") && form.formState.errors.drivingBehavior;
                  return (
                  <FormItem data-field="drivingBehavior">
                    <FormLabel className={form.formState.errors.drivingBehavior ? "text-red-500 font-semibold" : ""}>Driving Behavior * {form.formState.errors.drivingBehavior && <span className="text-red-500">— EvoSync needs this information</span>}</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger 
                          data-testid="select-driving-behavior"
                          className={isInvalid ? "validation-invalid" : ""}
                          onBlur={() => handleFieldBlur("drivingBehavior")}
                          aria-invalid={!!isInvalid}
                        >
                          <SelectValue placeholder="Select driving behavior" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="light">Light (conservative, highway)</SelectItem>
                        <SelectItem value="normal">Normal (mixed, moderate)</SelectItem>
                        <SelectItem value="aggressive">Aggressive (city, stop-and-go, towing)</SelectItem>
                      </SelectContent>
                    </Select>
                    {isInvalid && (
                      <div className="validation-error-message">
                        <AlertCircle className="h-4 w-4 validation-invalid-icon" />
                        EvoSync needs this information to analyze your vehicle accurately
                      </div>
                    )}
                    <FormMessage />
                  </FormItem>
                  );
                }}
              />

              {/* Vehicle Condition */}
              <FormField
                control={form.control}
                name="condition"
                render={({ field }) => {
                  const isInvalid = touchedFields.has("condition") && form.formState.errors.condition;
                  return (
                  <FormItem data-field="condition">
                    <FormLabel className={form.formState.errors.condition ? "text-red-500 font-semibold" : ""}>Vehicle Condition * {form.formState.errors.condition && <span className="text-red-500">— Required</span>}</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger 
                          data-testid="select-vehicle-condition"
                          className={isInvalid ? "validation-invalid" : ""}
                          onBlur={() => handleFieldBlur("condition")}
                          aria-invalid={!!isInvalid}
                        >
                          <SelectValue placeholder="Select vehicle condition" />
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
                    {isInvalid && (
                      <div className="validation-error-message">
                        <AlertCircle className="h-4 w-4 validation-invalid-icon" />
                        Please select a vehicle condition
                      </div>
                    )}
                    <FormMessage />
                  </FormItem>
                  );
                }}
              />

              {/* Basic Information */}
              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="make"
                  render={({ field }) => {
                    const isInvalid = touchedFields.has("make") && form.formState.errors.make;
                    return (
                    <FormItem className="flex flex-col" data-field="make">
                      <FormLabel className={form.formState.errors.make ? "text-red-500 font-semibold" : ""}>Make * {form.formState.errors.make && <span className="text-red-500">— EvoSync needs this information</span>}</FormLabel>
                      <Popover open={makeOpen} onOpenChange={setMakeOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={makeOpen}
                              className={cn(
                                "justify-between",
                                !field.value && "text-muted-foreground",
                                isInvalid && "validation-invalid"
                              )}
                              data-testid="button-make-combobox"
                              onBlur={() => handleFieldBlur("make")}
                              aria-invalid={!!isInvalid}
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
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        field.value === make ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {make}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                          </PopoverContent>
                        </Popover>
                        {isInvalid && (
                          <div className="validation-error-message">
                            <AlertCircle className="h-4 w-4 validation-invalid-icon" />
                            EvoSync needs this information to analyze your vehicle accurately
                          </div>
                        )}
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />

                <FormField
                  control={form.control}
                  name="model"
                  render={({ field }) => {
                    const selectedMake = form.watch("make");
                    const availableModels = selectedMake ? getModelsForMake(selectedMake) : [];
                    const isInvalid = touchedFields.has("model") && form.formState.errors.model;
                    
                    return (
                      <FormItem className="flex flex-col" data-field="model">
                        <FormLabel className={form.formState.errors.model ? "text-red-500 font-semibold" : ""}>Model * {form.formState.errors.model && <span className="text-red-500">— EvoSync needs this information</span>}</FormLabel>
                        <Popover open={modelOpen} onOpenChange={setModelOpen}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={modelOpen}
                                disabled={!selectedMake}
                                className={cn(
                                  "justify-between",
                                  !field.value && "text-muted-foreground",
                                  isInvalid && "validation-invalid"
                                )}
                                data-testid="button-model-combobox"
                                onBlur={() => handleFieldBlur("model")}
                                aria-invalid={!!isInvalid}
                              >
                                {field.value || (selectedMake ? "Select model..." : "Select make first")}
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
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          field.value === model ? "opacity-100" : "opacity-0"
                                        )}
                                      />
                                      {model}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        {isInvalid && (
                          <div className="validation-error-message">
                            <AlertCircle className="h-4 w-4 validation-invalid-icon" />
                            EvoSync needs this information to analyze your vehicle accurately
                          </div>
                        )}
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />

                <FormField
                  control={form.control}
                  name="year"
                  render={({ field }) => {
                    const isInvalid = touchedFields.has("year") && form.formState.errors.year;
                    const currentYear = new Date().getFullYear();
                    const yearOptions = Array.from({ length: currentYear - 1980 + 1 }, (_, i) => currentYear - i);
                    
                    return (
                    <FormItem data-field="year">
                      <FormLabel className={form.formState.errors.year ? "text-red-500 font-semibold" : ""}>Year * {form.formState.errors.year && <span className="text-red-500">— EvoSync needs this information</span>}</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(parseInt(value))}
                        value={field.value ? String(field.value) : ""}
                      >
                        <FormControl>
                          <SelectTrigger 
                            data-testid="select-year"
                            className={isInvalid ? "validation-invalid" : ""}
                            onBlur={() => handleFieldBlur("year")}
                            aria-invalid={!!isInvalid}
                          >
                            <SelectValue placeholder="Select Year or e.g., 2018" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {yearOptions.map((year) => (
                            <SelectItem key={year} value={String(year)}>
                              {year}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {isInvalid && (
                        <div className="validation-error-message">
                          <AlertCircle className="h-4 w-4 validation-invalid-icon" />
                          EvoSync needs this information to analyze your vehicle accurately
                        </div>
                      )}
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
                      <FormLabel className={form.formState.errors.currentMileage ? "text-red-500 font-semibold" : ""}>Current Mileage * {form.formState.errors.currentMileage && <span className="text-red-500">— EvoSync needs this information</span>}</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          data-testid="input-mileage"
                          className={isInvalid ? "validation-invalid" : ""}
                          aria-invalid={!!isInvalid}
                          {...field}
                          onBlur={() => handleFieldBlur("currentMileage")}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                        />
                      </FormControl>
                      {isInvalid && (
                        <div className="validation-error-message">
                          <AlertCircle className="h-4 w-4 validation-invalid-icon" />
                          EvoSync needs this information to analyze your vehicle accurately
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                    );
                  }}
                />
              </div>

              {/* Service History Section - Required unless user opts out */}
              <div className="space-y-4 border-t pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-primary">Service History {missingServiceHistory ? "" : "*"}</h3>
                    <p className="text-xs text-muted-foreground">{missingServiceHistory ? "You can add maintenance history later" : "Required for accurate EvoSync predictions"}</p>
                  </div>
                </div>
                
                {!missingServiceHistory ? (
                  <>
                    <div className="grid gap-6 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="lastServiceMileage"
                        render={({ field }) => {
                          const isInvalid = touchedFields.has("lastServiceMileage") && form.formState.errors.lastServiceMileage;
                          return (
                            <FormItem data-field="lastServiceMileage">
                              <FormLabel className={form.formState.errors.lastServiceMileage ? "text-red-500 font-semibold" : ""}>Last Service Mileage * {form.formState.errors.lastServiceMileage && <span className="text-red-500">— EvoSync needs this information</span>}</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  placeholder="e.g., 45000"
                                  data-testid="input-last-service-mileage"
                                  {...field}
                                  value={field.value ?? ""}
                                  className={isInvalid ? "validation-invalid" : ""}
                                  aria-invalid={!!isInvalid}
                                  onBlur={() => handleFieldBlur("lastServiceMileage")}
                                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </FormControl>
                              {isInvalid && (
                                <div className="validation-error-message">
                                  <AlertCircle className="h-4 w-4 validation-invalid-icon" />
                                  EvoSync needs this information to analyze your vehicle accurately
                                </div>
                              )}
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
                              <FormLabel className={form.formState.errors.lastServiceDate ? "text-red-500 font-semibold" : ""}>Last Service Date * {form.formState.errors.lastServiceDate && <span className="text-red-500">— EvoSync needs this information</span>}</FormLabel>
                              <FormControl>
                                <Input
                                  type="date"
                                  data-testid="input-last-service-date"
                                  {...field}
                                  value={field.value ? (typeof field.value === 'string' ? field.value : new Date(field.value).toISOString().split('T')[0]) : ""}
                                  className={isInvalid ? "validation-invalid" : ""}
                                  aria-invalid={!!isInvalid}
                                  onBlur={() => handleFieldBlur("lastServiceDate")}
                                  onChange={(e) => field.onChange(e.target.value || undefined)}
                                />
                              </FormControl>
                              {isInvalid && (
                                <div className="validation-error-message">
                                  <AlertCircle className="h-4 w-4 validation-invalid-icon" />
                                  EvoSync needs this information to analyze your vehicle accurately
                                </div>
                              )}
                              <FormMessage />
                            </FormItem>
                          );
                        }}
                      />
                    </div>
                    
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-muted-foreground"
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
                  <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                    <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                      <AlertCircle className="h-4 w-4" />
                      <span className="text-sm font-medium">Limited Data — Add service history to improve EvoSync predictions.</span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setMissingServiceHistory(false)}
                      data-testid="button-add-maintenance-history"
                    >
                      Add Service History
                    </Button>
                  </div>
                )}
              </div>

              {/* Optional Information for Enhanced AI Accuracy */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Optional Information (Improves EvoSync Accuracy)</h3>
                
                {/* Basic Vehicle Info */}
                <div className="grid gap-6 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="nickname"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nickname</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., My Daily Driver"
                            data-testid="input-nickname"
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
                        <FormLabel>Color</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Silver"
                            data-testid="input-color"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Warning Lights and Climate Info */}
                <div className="space-y-4 border-t pt-4">
                  <h4 className="text-sm font-medium">Vehicle Status & Conditions</h4>
                  
                  <FormField
                    control={form.control}
                    name="warningLights"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Warning Light Indicators</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Check engine, Battery warning"
                            data-testid="input-warning-lights"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="climate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Climate / Environment</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Hot/humid, Cold/snowy, Temperate"
                            data-testid="input-climate"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="drivingEnvironment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mostly drive in:</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger data-testid="select-driving-environment">
                              <SelectValue placeholder="Select your typical driving environment" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="city">City / Stop-and-go</SelectItem>
                            <SelectItem value="mixed">Mixed / Suburban</SelectItem>
                            <SelectItem value="highway">Highway / Long distance</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground mt-2">Tell us where you drive most — this helps EvoSync predict wear and maintenance timing.</p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Vehicle Condition Notes */}
                <div className="space-y-4 border-t pt-4">
                  <FormField
                    control={form.control}
                    name="vehicleConditionNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vehicle Condition Notes</FormLabel>
                        <FormControl>
                          <textarea
                            placeholder="Add notes about vehicle condition (e.g., Recent rust repair, New transmission, Known squeaky door)"
                            data-testid="textarea-vehicle-notes"
                            className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Document Upload Section */}
                <div className="space-y-4 border-t pt-6">
                  <div>
                    <h3 className="text-sm font-semibold">Upload Documents (Optional)</h3>
                    <p className="text-xs text-muted-foreground mt-1">Upload service records, inspection reports, receipts, or photos to help EvoSync improve accuracy.</p>
                  </div>

                  {/* Drag and Drop Zone */}
                  <div
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={cn(
                      "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
                      isDragging 
                        ? "border-primary bg-primary/5" 
                        : "border-muted-foreground/30 hover:border-primary/50"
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
                      <Upload className="h-8 w-8 mx-auto mb-2 text-primary opacity-70" />
                      <p className="text-sm font-medium">Drag files here or click to browse</p>
                      <p className="text-xs text-muted-foreground mt-1">JPG, PNG, HEIC, PDF, DOC/DOCX • Max 10MB each</p>
                    </label>
                  </div>

                  {/* File List */}
                  {selectedFiles.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">{selectedFiles.length} file(s) selected</p>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {selectedFiles.map((file, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between bg-muted/50 p-3 rounded-md border border-muted"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {getFileIcon(file.name)}
                              <div className="min-w-0">
                                <p className="text-sm truncate">{file.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {(file.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFile(index)}
                              data-testid={`button-remove-file-${index}`}
                              className="flex-shrink-0"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* VIN Section */}
                <div className="space-y-3 border-t pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-medium">Auto-fill with VIN (Optional)</h4>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => form.setValue("vin", "")}
                      data-testid="button-skip-vin"
                      className="text-xs"
                    >
                      Skip VIN
                    </Button>
                  </div>

                  <FormField
                    control={form.control}
                    name="vin"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex gap-2">
                          <FormControl>
                            <Input
                              placeholder="Enter 17-character VIN (optional)"
                              data-testid="input-vin"
                              maxLength={17}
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
                            className="flex-shrink-0"
                          >
                            {isDecodingVin ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Sparkles className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                        <FormMessage />
                        <p className="text-xs text-muted-foreground">
                          VIN is optional and is only used to auto-fill vehicle specifications. It is not stored and not used to access ownership or history information.
                        </p>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  className="flex-1"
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
                <Button
                  type="button"
                  variant="outline"
                  asChild
                  data-testid="button-cancel"
                >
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
                  >
                    {isRefreshingNhtsa ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh Safety Data
                      </>
                    )}
                  </Button>
                )}
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Calibration Wizard - Shows after adding vehicle without service history */}
      {createdVehicle && (
        <CalibrationWizard
          vehicleId={createdVehicle.id}
          vehicleName={createdVehicle.name}
          open={showCalibrationWizard}
          onOpenChange={(open) => {
            // Only handle when dialog closes without completion (user skipped)
            // onComplete handles the success case
            if (!open && showCalibrationWizard) {
              setShowCalibrationWizard(false);
              // Don't show any toast here - the user might have completed calibration
              // and onComplete already handled it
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
