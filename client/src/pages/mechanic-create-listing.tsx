import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
import { insertMechanicsSchema, type InsertMechanics } from "@shared/schema";
import { Loader2, Upload, X, Clock } from "lucide-react";
import { z } from "zod";

const SERVICES = [
  "Oil Change",
  "Brake Service",
  "Engine Diagnostics",
  "Battery Replacement",
  "Transmission Repair",
  "AC / Heating",
  "Tire Service",
  "Hybrid / EV Service",
  "General Inspection",
  "Suspension / Steering",
  "Alignment / Balancing",
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const extendedSchema = insertMechanicsSchema.extend({
  ownerName: z.string().min(1, "Owner name is required"),
  email: z.string().email("Valid email is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zip: z.string().min(1, "ZIP code is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
});

type CreateListingForm = z.infer<typeof extendedSchema>;

export default function MechanicCreateListing() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [businessHours, setBusinessHours] = useState<Record<string, { open: string; close: string; closed: boolean }>>({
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
      businessName: "",
      ownerName: "",
      email: "",
      address: "",
      city: "",
      state: "",
      zip: "",
      phone: "",
      website: "",
      services: [],
      description: "",
      latitude: "",
      longitude: "",
      yearsInBusiness: undefined,
    },
  });

  const createMechanicMutation = useMutation({
    mutationFn: async (data: CreateListingForm) => {
      // Filter services array to only selected services
      const submitData = {
        ...data,
        services: selectedServices.length > 0 ? selectedServices : data.services,
      };

      const response: any = await apiRequest("/api/mechanics", "POST", submitData);
      return response?.mechanic || response;
    },
    onSuccess: (mechanic: any) => {
      toast({
        title: "Success!",
        description: "Your shop listing has been created!",
      });
      navigate(`/explore/mechanics/${mechanic.id || mechanic.id}`);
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
        toast({ title: "Limit reached", description: "Max 5 images allowed", variant: "destructive" });
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        toast({ title: "File too large", description: "Max 10MB per file", variant: "destructive" });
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

  const handleServiceToggle = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service]
    );
  };

  const isFormValid = form.formState.isValid && selectedServices.length > 0;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Create Your Shop Listing
        </h1>
        <p className="text-muted-foreground">
          Get discovered by vehicle owners looking for trusted mechanics. Fill out your shop details below.
        </p>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((data) => {
            if (selectedServices.length === 0) {
              toast({ title: "Required", description: "Select at least one service", variant: "destructive" });
              return;
            }
            createMechanicMutation.mutate(data);
          })}
          className="space-y-6"
        >
          {/* Business Information */}
          <Card className="p-6 space-y-4 bg-gradient-to-br from-card/50 to-card/30 border-primary/20">
            <h2 className="text-xl font-bold">Business Information</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Shop Name *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Your mechanic shop name"
                        {...field}
                        className={form.formState.errors.businessName ? "border-destructive focus-visible:ring-destructive" : ""}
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
                        className={form.formState.errors.ownerName ? "border-destructive focus-visible:ring-destructive" : ""}
                        data-testid="input-owner-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        className={form.formState.errors.email ? "border-destructive focus-visible:ring-destructive" : ""}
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
                        value={field.value || ""}
                        className={form.formState.errors.phone ? "border-destructive focus-visible:ring-destructive" : ""}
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
                      value={field.value || ""}
                      data-testid="input-website"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </Card>

          {/* Location Information */}
          <Card className="p-6 space-y-4 bg-gradient-to-br from-card/50 to-card/30 border-primary/20">
            <h2 className="text-xl font-bold">Location</h2>

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Street Address *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="123 Main Street"
                      {...field}
                      className={form.formState.errors.address ? "border-destructive focus-visible:ring-destructive" : ""}
                      data-testid="input-address"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                        className={form.formState.errors.city ? "border-destructive focus-visible:ring-destructive" : ""}
                        data-testid="input-city"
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
                        className={form.formState.errors.state ? "border-destructive focus-visible:ring-destructive" : ""}
                        data-testid="input-state"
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
                        className={form.formState.errors.zip ? "border-destructive focus-visible:ring-destructive" : ""}
                        data-testid="input-zip"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="latitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Latitude (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="40.7128" {...field} value={field.value || ""} data-testid="input-latitude" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="longitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Longitude (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="-74.0060" {...field} value={field.value || ""} data-testid="input-longitude" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </Card>

          {/* Services */}
          <Card className="p-6 space-y-4 bg-gradient-to-br from-card/50 to-card/30 border-primary/20">
            <div>
              <h2 className="text-xl font-bold mb-2">Services Offered *</h2>
              <p className="text-sm text-muted-foreground">Select at least one service</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {SERVICES.map((service) => (
                <button
                  key={service}
                  type="button"
                  onClick={() => handleServiceToggle(service)}
                  className={`px-3 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedServices.includes(service)
                      ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2"
                      : "bg-muted text-muted-foreground hover-elevate"
                  }`}
                  data-testid={`button-service-${service}`}
                >
                  {service}
                </button>
              ))}
            </div>

            {selectedServices.length === 0 && (
              <p className="text-sm text-destructive">At least one service is required</p>
            )}
          </Card>

          {/* Business Description */}
          <Card className="p-6 space-y-4 bg-gradient-to-br from-card/50 to-card/30 border-primary/20">
            <h2 className="text-xl font-bold">About Your Shop</h2>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Shop Description *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell customers about your shop, expertise, and what makes you special..."
                      {...field}
                      className={form.formState.errors.description ? "border-destructive focus-visible:ring-destructive" : ""}
                      rows={5}
                      data-testid="textarea-description"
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
                      value={field.value || ""}
                      onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                      data-testid="input-years"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </Card>

          {/* Business Hours */}
          <Card className="p-6 space-y-4 bg-gradient-to-br from-card/50 to-card/30 border-primary/20">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Business Hours
            </h2>

            <div className="space-y-3">
              {DAYS.map((day) => (
                <div key={day} className="flex items-center gap-3">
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

                  <label className="flex items-center gap-2 text-xs cursor-pointer">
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
          </Card>

          {/* Image Upload */}
          <Card className="p-6 space-y-4 bg-gradient-to-br from-card/50 to-card/30 border-primary/20">
            <h2 className="text-xl font-bold">Shop Images (Optional)</h2>

            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const files = e.dataTransfer.files;
                handleImageUpload({ target: { files } } as any);
              }}
              className="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center cursor-pointer hover-elevate transition-all"
              data-testid="dropzone-images"
            >
              <Upload className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="font-medium">Drag and drop images or click to browse</p>
              <p className="text-xs text-muted-foreground">Max 5 images, 10MB each (JPG, PNG)</p>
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
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {uploadedImages.map((img, idx) => (
                  <div key={idx} className="relative group">
                    <img src={img} alt={`Shop ${idx + 1}`} className="w-full h-24 object-cover rounded" />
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
            )}
          </Card>

          {/* Submit */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => navigate("/mechanics")}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!isFormValid || createMechanicMutation.isPending}
              className="flex-1"
              data-testid="button-submit-listing"
            >
              {createMechanicMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Create Listing
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
