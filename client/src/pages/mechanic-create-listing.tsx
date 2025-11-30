import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useMechanicContext } from "@/contexts/mechanic-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertMechanicsSchema } from "@shared/schema";
import { AddressAutocomplete } from "@/components/address-autocomplete";
import {
  Loader2,
  Upload,
  X,
  Clock,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Zap,
  Phone,
  Mail,
  MessageSquare,
  Award,
  Video,
  Image,
  FileText,
  Sparkles,
  Tag,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { z } from "zod";

const SERVICES_CATALOG = [
  // Core Maintenance
  { name: "Oil Change", minHours: 0.3, maxHours: 0.5 },
  { name: "Brake Pads Replacement", minHours: 1, maxHours: 1.5 },
  { name: "Rotors + Pads", minHours: 1.5, maxHours: 2 },
  { name: "Tire Rotation", minHours: 0.3, maxHours: 0.3 },
  { name: "Wheel Alignment", minHours: 1, maxHours: 1.5 },
  { name: "Tire Mount/Balancing", minHours: 0.8, maxHours: 1.2 },
  { name: "Air Filter", minHours: 0.2, maxHours: 0.2 },
  { name: "Cabin Filter", minHours: 0.3, maxHours: 0.3 },
  { name: "Battery Replacement", minHours: 0.3, maxHours: 0.5 },
  // Engine
  { name: "Spark Plugs", minHours: 1, maxHours: 2.5 },
  { name: "Engine Diagnostic", minHours: 0.3, maxHours: 0.5 },
  { name: "Serpentine Belt", minHours: 0.5, maxHours: 1 },
  { name: "Timing Belt", minHours: 4, maxHours: 7 },
  { name: "Water Pump", minHours: 2, maxHours: 4 },
  { name: "Valve Cover Gasket", minHours: 1.5, maxHours: 3 },
  { name: "Oil Leak Diagnosis", minHours: 1, maxHours: 2 },
  // Transmission & Drivetrain
  { name: "Transmission Fluid Change", minHours: 1, maxHours: 1.5 },
  { name: "Transmission Flush", minHours: 1.5, maxHours: 2 },
  { name: "Differential Service", minHours: 0.5, maxHours: 1 },
  { name: "CV Axle", minHours: 1, maxHours: 1.5 },
  { name: "Clutch Replacement", minHours: 5, maxHours: 8 },
  // Cooling System
  { name: "Coolant Flush", minHours: 0.5, maxHours: 1 },
  { name: "Radiator Replacement", minHours: 1.5, maxHours: 3 },
  { name: "Thermostat Replacement", minHours: 1, maxHours: 2 },
  { name: "Hose Replacement", minHours: 0.5, maxHours: 1 },
  // Suspension & Steering
  { name: "Struts/Shocks", minHours: 2, maxHours: 3 },
  { name: "Control Arm", minHours: 1.5, maxHours: 3 },
  { name: "Ball Joint", minHours: 1, maxHours: 1.5 },
  { name: "Tie Rod", minHours: 1, maxHours: 1.5 },
  { name: "Power Steering Flush", minHours: 0.5, maxHours: 0.5 },
  // Exhaust
  { name: "Muffler Replacement", minHours: 0.5, maxHours: 1 },
  { name: "Catalytic Converter", minHours: 1.5, maxHours: 2.5 },
  { name: "Exhaust Leak Repair", minHours: 0.5, maxHours: 1 },
  // Electrical
  { name: "Alternator", minHours: 1, maxHours: 2 },
  { name: "Starter", minHours: 1, maxHours: 1.5 },
  { name: "Sensor Replacement", minHours: 0.5, maxHours: 1 },
  { name: "Headlight/Bulb", minHours: 0.2, maxHours: 0.5 },
  // Additional Services
  { name: "AC Recharge", minHours: 0.5, maxHours: 1 },
  { name: "AC Diagnosis", minHours: 0.5, maxHours: 1 },
  { name: "Full Vehicle Inspection", minHours: 1, maxHours: 1 },
  { name: "Pre-Purchase Inspection", minHours: 1, maxHours: 1.5 },
];

const CERTIFICATIONS = [
  { id: "ase", label: "ASE Certified", icon: "🏆" },
  { id: "ev", label: "EV Specialist", icon: "⚡" },
  { id: "mobile", label: "Mobile Technician", icon: "🚗" },
  { id: "performance", label: "Performance Tuning", icon: "🔧" },
  { id: "warranty", label: "Warranty-Approved", icon: "✓" },
];

const CONTACT_METHODS = [
  { id: "email", label: "Email", icon: Mail },
  { id: "phone", label: "Phone", icon: Phone },
  { id: "sms", label: "SMS", icon: MessageSquare },
  { id: "messaging", label: "In-App Messaging", icon: Sparkles },
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const extendedSchema = insertMechanicsSchema.extend({
  ownerName: z.string().min(1, "Owner name is required"),
  email: z.string().email("Valid email is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zip: z.string().min(1, "ZIP code is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  certifications: z.array(z.string()).default([]),
  contactMethods: z.array(z.string()).default([]),
  chatEnabled: z.boolean().default(true),
  mobileServiceEnabled: z.boolean().default(false),
  shopPolicies: z.string().default(""),
  specialDealTitle: z.string().max(150).default(""),
  specialDealDescription: z.string().max(500).default(""),
  isNegotiable: z.boolean().default(false),
  negotiationNotes: z.string().max(500).default(""),
});

type CreateListingForm = z.infer<typeof extendedSchema>;

const STEPS = [
  { number: 1, title: "Business Details", icon: "🏢" },
  { number: 2, title: "Location", icon: "📍" },
  { number: 3, title: "Services Offered", icon: "🔧" },
  { number: 4, title: "Shop Details & Certifications", icon: "🏆" },
  { number: 5, title: "Business Hours", icon: "⏰" },
  { number: 6, title: "Photos & Media", icon: "📸" },
  { number: 7, title: "Review & Publish", icon: "✨" },
];

interface MechanicCreateListingProps {
  onCreated?: () => void;
}

interface ServiceWithPrice {
  name: string;
  laborHoursMin: number;
  laborHoursMax: number;
  price: number;
  isNegotiable: boolean;
}

export default function MechanicCreateListing({ onCreated }: MechanicCreateListingProps = {}) {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { refreshMechanicState } = useMechanicContext();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedServices, setSelectedServices] = useState<ServiceWithPrice[]>([]);
  const [selectedCertifications, setSelectedCertifications] = useState<string[]>([]);
  const [selectedContactMethods, setSelectedContactMethods] = useState<string[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [geocodingStatus, setGeocodingStatus] = useState<'idle' | 'geocoding' | 'success' | 'error'>('idle');
  const [geocodingError, setGeocodingError] = useState<string>("");
  const [businessHours, setBusinessHours] = useState<
    Record<string, { open: string; close: string; closed: boolean }>
  >({
    Monday: { open: "09:00", close: "18:00", closed: false },
    Tuesday: { open: "09:00", close: "18:00", closed: false },
    Wednesday: { open: "09:00", close: "18:00", closed: false },
    Thursday: { open: "09:00", close: "18:00", closed: false },
    Friday: { open: "09:00", close: "18:00", closed: false },
    Saturday: { open: "10:00", close: "16:00", closed: false },
    Sunday: { open: "00:00", close: "00:00", closed: true },
  });

  const form = useForm<CreateListingForm>({
    resolver: zodResolver(extendedSchema),
    defaultValues: {
      businessName: "" as any,
      ownerName: "" as any,
      email: "" as any,
      address: "" as any,
      city: "" as any,
      state: "" as any,
      zip: "" as any,
      phone: "" as any,
      website: "" as any,
      services: [] as any,
      description: "" as any,
      latitude: "" as any,
      longitude: "" as any,
      yearsInBusiness: undefined as any,
      certifications: [] as any,
      contactMethods: [] as any,
      chatEnabled: true as any,
      mobileServiceEnabled: false as any,
      shopPolicies: "" as any,
    },
  });

  const createMechanicMutation = useMutation({
    mutationFn: async (submitData: any) => {
      // Ensure services are clean strings, servicesDetail are objects
      const cleanedData = {
        ...submitData,
        services: Array.isArray(submitData.services)
          ? submitData.services.map((s: any) => (typeof s === 'string' ? s : s.name))
          : [],
        servicesDetail: Array.isArray(submitData.servicesDetail)
          ? submitData.servicesDetail.map((s: any) => ({
              name: typeof s.name === 'string' ? s.name : s.name?.value || s.name,
              laborHoursMin: Number(s.laborHoursMin) || 0,
              laborHoursMax: Number(s.laborHoursMax) || 0,
              price: Number(s.price) || 0,
              isNegotiable: Boolean(s.isNegotiable),
            }))
          : [],
      };
      console.log("Submitting mechanic payload:", JSON.stringify(cleanedData, null, 2));
      const response: any = await apiRequest("POST", "/api/mechanics", cleanedData);
      const json = await response.json();
      return json?.mechanic || json;
    },
    onSuccess: (mechanic: any) => {
      toast({
        title: "🎉 Welcome to the Marketplace!",
        description: "Your shop is now visible to vehicle owners near you!",
      });
      refreshMechanicState();
      if (onCreated) {
        onCreated();
      } else {
        navigate("/mechanic");
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create listing",
        variant: "destructive",
      });
    },
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (uploadedImages.length >= 5) {
        toast({
          title: "Limit reached",
          description: "Max 5 images allowed",
          variant: "destructive",
        });
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Max 10MB per file",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedImages((prev) => [...prev, event.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleServiceToggle = (serviceFromCatalog: { name: string; minHours: number; maxHours: number }) => {
    setSelectedServices((prev) => {
      const exists = prev.find(s => s.name === serviceFromCatalog.name);
      if (exists) {
        return prev.filter(s => s.name !== serviceFromCatalog.name);
      } else {
        return [...prev, {
          name: serviceFromCatalog.name,
          laborHoursMin: serviceFromCatalog.minHours,
          laborHoursMax: serviceFromCatalog.maxHours,
          price: 0,
          isNegotiable: false,
        }];
      }
    });
  };

  const handleServicePriceChange = (serviceName: string, price: number) => {
    setSelectedServices((prev) =>
      prev.map(s => s.name === serviceName ? { ...s, price } : s)
    );
  };

  const handleServiceNegotiableToggle = (serviceName: string) => {
    setSelectedServices((prev) =>
      prev.map(s => s.name === serviceName ? { ...s, isNegotiable: !s.isNegotiable } : s)
    );
  };

  const handleCertificationToggle = (cert: string) => {
    setSelectedCertifications((prev) =>
      prev.includes(cert) ? prev.filter((c) => c !== cert) : [...prev, cert]
    );
  };

  const handleContactMethodToggle = (method: string) => {
    setSelectedContactMethods((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method]
    );
  };

  const geocodeAddress = async () => {
    const address = form.getValues("address");
    const city = form.getValues("city");
    const state = form.getValues("state");
    const zip = form.getValues("zip");

    if (!address || !city || !state || !zip) {
      setGeocodingStatus("error");
      setGeocodingError("All address fields are required");
      return;
    }

    setGeocodingStatus("geocoding");
    setGeocodingError("");

    try {
      const fullAddress = `${address}, ${city}, ${state} ${zip}`;
      const response = await apiRequest("POST", "/api/geocode", { address: fullAddress });
      const json = await response.json();

      if (json?.latitude && json?.longitude) {
        form.setValue("latitude", json.latitude);
        form.setValue("longitude", json.longitude);
        setGeocodingStatus("success");
      } else {
        setGeocodingStatus("error");
        setGeocodingError(json?.error || "Unable to verify this location. Please check the address.");
      }
    } catch (error) {
      setGeocodingStatus("error");
      setGeocodingError("Unable to verify this location. Please check the address.");
    }
  };

  const generateDescription = async () => {
    const shopName = form.getValues("businessName");
    const services = selectedServices.map(s => s.name).join(", ");
    if (!shopName || !services) {
      toast({
        title: "Missing Info",
        description: "Enter shop name and select services first",
        variant: "destructive",
      });
      return;
    }

    const prompt = `Generate a professional mechanic shop description for "${shopName}" that offers: ${services}. Make it engaging, trustworthy, and 50-100 words.`;
    try {
      const response: any = await apiRequest("POST", "/api/ai/generate-description", {
        prompt,
      });
      const json = await response.json();
      if (json?.description) {
        form.setValue("description", json.description);
        toast({ title: "Success", description: "Description generated by EvoSync!" });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate description",
        variant: "destructive",
      });
    }
  };

  const canProceedStep = () => {
    const firstName = form.getValues("businessName");
    const ownerName = form.getValues("ownerName");
    const email = form.getValues("email");

    switch (currentStep) {
      case 1:
        return firstName && ownerName && email;
      case 2:
        return (
          form.getValues("address") &&
          form.getValues("city") &&
          form.getValues("state") &&
          form.getValues("zip") &&
          geocodingStatus === "success" &&
          form.getValues("latitude") &&
          form.getValues("longitude")
        );
      case 3:
        return selectedServices.length > 0;
      case 4:
        return form.getValues("description");
      case 5:
        return true;
      case 6:
        return true;
      case 7:
        return true;
      default:
        return false;
    }
  };

  const handleNextStep = () => {
    if (canProceedStep() && currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
      window.scrollTo(0, 0);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo(0, 0);
    }
  };

  const handlePublish = async () => {
    if (!canProceedStep()) {
      toast({
        title: "Incomplete Form",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    if (selectedServices.length === 0) {
      toast({
        title: "Required",
        description: "Select at least one service",
        variant: "destructive",
      });
      return;
    }

    if (geocodingStatus !== "success") {
      toast({
        title: "Location Not Verified",
        description: "Please verify your location before publishing",
        variant: "destructive",
      });
      return;
    }

    const formData = form.getValues();
    
    // Map form data to API schema (only send fields that schema expects)
    const data: any = {
      businessName: formData.businessName,
      address: formData.address,
      city: formData.city,
      state: formData.state,
      zipcode: formData.zip, // Map 'zip' to 'zipcode'
      phone: formData.phone || "",
      website: formData.website || "",
      description: formData.description,
      latitude: formData.latitude,
      longitude: formData.longitude,
      photos: uploadedImages,
      services: selectedServices.map(s => s.name),
      servicesDetail: selectedServices,
      certifications: selectedCertifications,
    };

    // Only add optional fields if they have values
    if (formData.yearsInBusiness) data.yearsInBusiness = formData.yearsInBusiness;
    if (formData.specialDealTitle) data.specialDealTitle = formData.specialDealTitle;
    if (formData.specialDealDescription) data.specialDealDescription = formData.specialDealDescription;

    createMechanicMutation.mutate(data);
  };

  const progressPercent = (currentStep / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-background">
      {/* Animated Blueprint Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-grid-small-[rgba(59,130,246,0.05)]" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                Create Your Shop Listing
              </h1>
              <p className="text-muted-foreground mt-2">
                Get discovered by vehicle owners. Complete your profile in {STEPS.length} simple steps.
              </p>
            </div>
            <Badge className="bg-primary/20 text-primary border-primary/30 px-4 py-2">
              Step {currentStep} of {STEPS.length}
            </Badge>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="h-1 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Step Indicators */}
          <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
            {STEPS.map((step) => (
              <button
                key={step.number}
                onClick={() => {
                  if (step.number <= currentStep) {
                    setCurrentStep(step.number);
                    window.scrollTo(0, 0);
                  }
                }}
                className={`flex flex-col items-center gap-1 p-3 rounded-lg transition-all ${
                  currentStep === step.number
                    ? "bg-primary/20 border-primary/50 border-2"
                    : currentStep > step.number
                      ? "bg-primary/10 border-primary/30 border-2"
                      : "bg-muted border-muted border-2 opacity-50"
                }`}
                disabled={step.number > currentStep}
              >
                <div className="text-lg">{step.icon}</div>
                <span className="text-xs font-medium text-center hidden md:inline">
                  {step.title.split(" ")[0]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Form Steps */}
        <Form {...form}>
          <form className="space-y-6">
            {/* Step 1: Business Details */}
            {currentStep === 1 && (
              <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
                      <span className="text-3xl">🏢</span> Business Details
                    </h2>
                    <p className="text-muted-foreground">Tell us about your mechanic shop</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="businessName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Shop Name *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Your shop name"
                              {...field}
                              value={(field.value as string) || ""}
                              className="bg-background/50 border-primary/20 focus:border-primary/50"
                              data-testid="input-business-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="ownerName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Owner Name *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Your full name"
                              {...field}
                              value={(field.value as string) || ""}
                              className="bg-background/50 border-primary/20 focus:border-primary/50"
                              data-testid="input-owner-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email *</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="your@email.com"
                              {...field}
                              value={(field.value as string) || ""}
                              className="bg-background/50 border-primary/20 focus:border-primary/50"
                              data-testid="input-email"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="(555) 123-4567"
                              {...field}
                              value={(field.value as string) || ""}
                              className="bg-background/50 border-primary/20 focus:border-primary/50"
                              data-testid="input-phone"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="website"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Website (Optional)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="https://yourshop.com"
                            {...field}
                            value={(field.value as string) || ""}
                            className="bg-background/50 border-primary/20 focus:border-primary/50"
                            data-testid="input-website"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="yearsInBusiness"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Years in Business (Optional)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="5"
                            {...field}
                            value={(field.value as number | undefined) || ""}
                            onChange={(e) =>
                              field.onChange(e.target.value ? parseInt(e.target.value) : undefined)
                            }
                            className="bg-background/50 border-primary/20 focus:border-primary/50"
                            data-testid="input-years"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </Card>
            )}

            {/* Step 2: Location */}
            {currentStep === 2 && (
              <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
                      <span className="text-3xl">📍</span> Location
                    </h2>
                    <p className="text-muted-foreground">Where is your shop located?</p>
                  </div>

                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Street Address *</FormLabel>
                        <FormControl>
                          <AddressAutocomplete
                            value={field.value || ""}
                            onChange={field.onChange}
                            onAddressSelect={(components) => {
                              form.setValue("address", components.address);
                              form.setValue("city", components.city);
                              form.setValue("state", components.state);
                              form.setValue("zip", components.zip);
                              form.setValue("latitude", components.latitude);
                              form.setValue("longitude", components.longitude);
                            }}
                            placeholder="123 Main Street"
                            className="bg-background/50 border-primary/20 focus:border-primary/50"
                            testId="input-address"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="New York"
                              {...field}
                              value={(field.value as string) || ""}
                              className="bg-background/50 border-primary/20 focus:border-primary/50"
                              data-testid="input-city"
                              onChange={(e) => {
                                field.onChange(e);
                                setGeocodingStatus("idle");
                                setGeocodingError("");
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>State *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="NY"
                              {...field}
                              value={(field.value as string) || ""}
                              className="bg-background/50 border-primary/20 focus:border-primary/50"
                              data-testid="input-state"
                              onChange={(e) => {
                                field.onChange(e);
                                setGeocodingStatus("idle");
                                setGeocodingError("");
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="zip"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ZIP Code *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="10001"
                              {...field}
                              value={(field.value as string) || ""}
                              className="bg-background/50 border-primary/20 focus:border-primary/50"
                              data-testid="input-zip"
                              onChange={(e) => {
                                field.onChange(e);
                                setGeocodingStatus("idle");
                                setGeocodingError("");
                              }}
                              onBlur={geocodeAddress}
                            />
                          </FormControl>
                          <FormMessage />
                          <p className="text-xs text-muted-foreground mt-1">
                            Location will be automatically mapped for search and navigation.
                          </p>
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={geocodeAddress}
                    disabled={geocodingStatus === "geocoding"}
                    className="gap-2 w-full md:w-auto"
                    data-testid="button-verify-location"
                  >
                    {geocodingStatus === "geocoding" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Verify Location
                      </>
                    )}
                  </Button>

                  {geocodingStatus === "geocoding" && (
                    <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                      <p className="text-sm text-blue-600 dark:text-blue-400">Verifying location...</p>
                    </div>
                  )}

                  {geocodingStatus === "success" && (
                    <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <p className="text-sm text-green-600 dark:text-green-400">Location verified and mapped</p>
                    </div>
                  )}

                  {geocodingStatus === "error" && (
                    <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                      <p className="text-sm text-red-600 dark:text-red-400">{geocodingError}</p>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Step 3: Services Offered */}
            {currentStep === 3 && (
              <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
                      <span className="text-3xl">🔧</span> Services & Pricing
                    </h2>
                    <p className="text-muted-foreground">Select services and set your labor rates *</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto pr-2">
                    {SERVICES_CATALOG.map((service) => {
                      const selected = selectedServices.find(s => s.name === service.name);
                      return (
                        <div key={service.name} className={`p-4 rounded-lg border-2 transition-all ${
                          selected
                            ? "bg-primary/10 border-primary/50"
                            : "border-primary/20 bg-background/50"
                        }`}>
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div>
                              <p className="font-medium text-sm">{service.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {service.minHours}–{service.maxHours} hrs
                              </p>
                            </div>
                            <Checkbox
                              checked={!!selected}
                              onCheckedChange={() => handleServiceToggle(service)}
                              data-testid={`checkbox-service-${service.name}`}
                            />
                          </div>
                          {selected && (
                            <div className="space-y-2">
                              <div>
                                <label className="text-xs font-medium">Labor Price ($)</label>
                                <Input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={selected.price}
                                  onChange={(e) => handleServicePriceChange(service.name, parseFloat(e.target.value) || 0)}
                                  placeholder="0.00"
                                  className="bg-background/50 border-primary/20 text-sm"
                                  data-testid={`input-price-${service.name}`}
                                />
                              </div>
                              <div className="flex items-center gap-2">
                                <Checkbox
                                  checked={selected.isNegotiable}
                                  onCheckedChange={() => handleServiceNegotiableToggle(service.name)}
                                  data-testid={`checkbox-negotiable-${service.name}`}
                                />
                                <label className="text-xs font-medium">Negotiable</label>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {selectedServices.length === 0 && (
                    <p className="text-sm text-destructive">Select at least one service</p>
                  )}

                  {selectedServices.length > 0 && (
                    <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        <strong>Selected: </strong>
                        {selectedServices.length} service{selectedServices.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Step 4: Shop Details & Certifications */}
            {currentStep === 4 && (
              <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
                      <span className="text-3xl">🏆</span> Shop Details & Certifications
                    </h2>
                    <p className="text-muted-foreground">
                      Tell customers about your expertise and credentials
                    </p>
                  </div>

                  <div>
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center justify-between mb-2">
                            <FormLabel>About Your Shop *</FormLabel>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={generateDescription}
                              className="gap-2"
                            >
                              <Sparkles className="h-4 w-4" />
                              AI Generate
                            </Button>
                          </div>
                          <FormControl>
                            <Textarea
                              placeholder="Tell customers about your shop, expertise, and what makes you special..."
                              {...field}
                              value={(field.value as string) || ""}
                              rows={5}
                              className="bg-background/50 border-primary/20 focus:border-primary/50 resize-none"
                              data-testid="textarea-description"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div>
                    <h3 className="font-bold mb-3 flex items-center gap-2">
                      <Award className="h-5 w-5 text-primary" />
                      Certifications (Optional)
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {CERTIFICATIONS.map((cert) => (
                        <button
                          key={cert.id}
                          type="button"
                          onClick={() => handleCertificationToggle(cert.id)}
                          className={`p-3 rounded-lg border-2 transition-all text-sm ${
                            selectedCertifications.includes(cert.id)
                              ? "bg-primary/20 border-primary text-primary"
                              : "border-primary/20 bg-background/50 text-muted-foreground hover:border-primary/50"
                          }`}
                        >
                          <span className="mr-2">{cert.icon}</span>
                          {cert.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="shopPolicies"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Shop Policies & Guarantees (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., 12-month warranty on parts, satisfaction guarantee..."
                            {...field}
                            value={(field.value as string) || ""}
                            rows={3}
                            className="bg-background/50 border-primary/20 focus:border-primary/50 resize-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="border-t pt-6 space-y-4">
                    <h3 className="font-bold flex items-center gap-2">
                      <Tag className="h-5 w-5 text-primary" />
                      Pricing Deals & Negotiable Options (Optional)
                    </h3>

                    <FormField
                      control={form.control}
                      name="specialDealTitle"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Special Deal Title</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Holiday Brake Deal"
                              {...field}
                              value={(field.value as string) || ""}
                              maxLength={150}
                              data-testid="input-deal-title-step4"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="specialDealDescription"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Deal Description</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="20% off brake pads for new customers"
                              {...field}
                              value={(field.value as string) || ""}
                              maxLength={500}
                              rows={3}
                              className="bg-background/50 border-primary/20 focus:border-primary/50 resize-none"
                              data-testid="textarea-deal-desc-step4"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="isNegotiable"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between">
                          <FormLabel>Are prices negotiable?</FormLabel>
                          <FormControl>
                            <Switch
                              checked={(field.value as boolean) || false}
                              onCheckedChange={field.onChange}
                              data-testid="toggle-negotiable-step4"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    {form.watch("isNegotiable") && (
                      <FormField
                        control={form.control}
                        name="negotiationNotes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Negotiation Notes</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Willing to lower price depending on parts cost or returning customers."
                                {...field}
                                value={(field.value as string) || ""}
                                maxLength={500}
                                rows={3}
                                className="bg-background/50 border-primary/20 focus:border-primary/50 resize-none"
                                data-testid="textarea-negotiation-step4"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  <div className="space-y-3 p-4 bg-primary/10 border border-primary/30 rounded-lg">
                    <h3 className="font-bold text-sm">Communication Settings</h3>

                    <div>
                      <h4 className="text-sm font-medium mb-2">Preferred Contact Methods:</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {CONTACT_METHODS.map(({ id, label, icon: Icon }) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => handleContactMethodToggle(id)}
                            className={`p-2 rounded border transition-all text-xs flex items-center gap-2 ${
                              selectedContactMethods.includes(id)
                                ? "bg-primary/20 border-primary text-primary"
                                : "border-primary/20 bg-background/30 text-muted-foreground"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-primary/20">
                      <Checkbox
                        id="chat-enabled"
                        checked={(form.getValues("chatEnabled") as boolean) || false}
                        onCheckedChange={(checked) =>
                          form.setValue("chatEnabled", checked as boolean)
                        }
                      />
                      <label htmlFor="chat-enabled" className="text-sm cursor-pointer">
                        Enable Chat With Customers
                      </label>
                    </div>

                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="mobile-service"
                        checked={(form.getValues("mobileServiceEnabled") as boolean) || false}
                        onCheckedChange={(checked) =>
                          form.setValue("mobileServiceEnabled", checked as boolean)
                        }
                      />
                      <label htmlFor="mobile-service" className="text-sm cursor-pointer">
                        Enable Mobile Mechanic Service
                      </label>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Step 5: Business Hours */}
            {currentStep === 5 && (
              <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
                      <span className="text-3xl">⏰</span> Business Hours
                    </h2>
                    <p className="text-muted-foreground">Set your shop's operating hours</p>
                  </div>

                  <div className="space-y-3">
                    {DAYS.map((day) => (
                      <div key={day} className="flex items-center gap-3 p-3 bg-background/50 rounded-lg">
                        <div className="w-24 font-medium text-sm">{day}</div>

                        {businessHours[day].closed ? (
                          <div className="flex-1 text-muted-foreground text-sm">Closed</div>
                        ) : (
                          <div className="flex-1 flex items-center gap-2">
                            <input
                              type="time"
                              value={businessHours[day].open}
                              onChange={(e) =>
                                setBusinessHours((prev) => ({
                                  ...prev,
                                  [day]: { ...prev[day], open: e.target.value },
                                }))
                              }
                              className="px-2 py-1 rounded border bg-background text-sm"
                              data-testid={`time-open-${day}`}
                            />
                            <span className="text-xs text-muted-foreground">to</span>
                            <input
                              type="time"
                              value={businessHours[day].close}
                              onChange={(e) =>
                                setBusinessHours((prev) => ({
                                  ...prev,
                                  [day]: { ...prev[day], close: e.target.value },
                                }))
                              }
                              className="px-2 py-1 rounded border bg-background text-sm"
                              data-testid={`time-close-${day}`}
                            />
                          </div>
                        )}

                        <label className="flex items-center gap-2 text-xs cursor-pointer whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={businessHours[day].closed}
                            onChange={(e) =>
                              setBusinessHours((prev) => ({
                                ...prev,
                                [day]: { ...prev[day], closed: e.target.checked },
                              }))
                            }
                            data-testid={`checkbox-closed-${day}`}
                          />
                          Closed
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            )}

            {/* Step 6: Photos & Media */}
            {currentStep === 6 && (
              <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
                      <span className="text-3xl">📸</span> Photos & Media
                    </h2>
                    <p className="text-muted-foreground">Add images of your shop and team</p>
                  </div>

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const files = e.dataTransfer.files;
                      handleImageUpload({ target: { files } } as any);
                    }}
                    className="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-all bg-background/50"
                    data-testid="dropzone-images"
                  >
                    <Upload className="h-12 w-12 text-primary mx-auto mb-3 opacity-50" />
                    <p className="font-medium">Drag and drop images or click to browse</p>
                    <p className="text-xs text-muted-foreground mt-1">Max 5 images, 10MB each (JPG, PNG)</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      data-testid="input-images"
                    />
                  </div>

                  {uploadedImages.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-3">
                        {uploadedImages.length} of 5 images uploaded
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                        {uploadedImages.map((img, idx) => (
                          <div key={idx} className="relative group">
                            <img
                              src={img}
                              alt={`Shop ${idx + 1}`}
                              className="w-full h-24 object-cover rounded border border-primary/20"
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                              data-testid={`button-remove-image-${idx}`}
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Step 7: Review & Publish */}
            {currentStep === 7 && (
              <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
                      <span className="text-3xl">✨</span> Review & Publish
                    </h2>
                    <p className="text-muted-foreground">Review your listing before publishing</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        <strong>Shop:</strong> {form.getValues("businessName")}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        <strong>Owner:</strong> {form.getValues("ownerName")}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        <strong>Location:</strong> {form.getValues("city")}, {form.getValues("state")}
                      </p>
                    </div>

                    <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        <strong>Services:</strong> {selectedServices.length}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        <strong>Certifications:</strong> {selectedCertifications.length || "None"}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        <strong>Photos:</strong> {uploadedImages.length}/5
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-background/50 border border-primary/20 rounded-lg">
                    <p className="text-sm font-medium mb-2">Services Offered:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedServices.map((service) => (
                        <Badge key={service.name} variant="outline" className="border-primary/30">
                          {service.name}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-sm">Your listing is ready to publish!</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Once published, your shop will be visible to customers searching for services in your
                        area.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-3 justify-between pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={handlePrevStep}
                disabled={currentStep === 1}
                className="gap-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="gap-2"
                  data-testid="button-save-draft"
                >
                  💾 Save Draft
                </Button>

                {currentStep === STEPS.length ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      className="gap-2"
                      data-testid="button-preview"
                    >
                      👁️ Preview
                    </Button>
                    <Button
                      type="button"
                      onClick={handlePublish}
                      disabled={createMechanicMutation.isPending}
                      className="gap-2 bg-gradient-to-r from-blue-500 to-purple-500"
                      data-testid="button-publish"
                    >
                      {createMechanicMutation.isPending && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      🚀 Publish Listing
                    </Button>
                  </>
                ) : (
                  <Button
                    type="button"
                    onClick={handleNextStep}
                    disabled={!canProceedStep()}
                    className="gap-2 bg-gradient-to-r from-blue-500 to-purple-500"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
