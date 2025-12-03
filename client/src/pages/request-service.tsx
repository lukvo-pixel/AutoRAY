import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, MapPin, Star, Phone, ChevronDown } from "lucide-react";
import { WeeklyCalendar } from "@/components/weekly-calendar";
import type { Mechanics } from "@shared/schema";
import { z } from "zod";

const requestServiceSchema = z.object({
  mechanicId: z.string().min(1, "Please select a mechanic"),
  vehicleId: z.string().min(1, "Please select your vehicle"),
  serviceType: z.string().min(1, "Select a service type"),
  description: z.string().optional(),
  requestedDate: z.string().optional(),
});

type RequestServiceForm = z.infer<typeof requestServiceSchema>;

export default function RequestService() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState<string>("");

  const { data: vehiclesData } = useQuery({
    queryKey: ["/api/vehicles"],
  });

  const { data: mechanicsData } = useQuery({
    queryKey: ["/api/mechanics"],
  });

  const vehicles = Array.isArray(vehiclesData) ? vehiclesData : (vehiclesData as any)?.vehicles || [];
  const mechanics = Array.isArray(mechanicsData) ? mechanicsData : (mechanicsData as any)?.mechanics || [];

  const form = useForm<RequestServiceForm>({
    resolver: zodResolver(requestServiceSchema),
    defaultValues: {
      mechanicId: "",
      vehicleId: vehicles[0]?.id || "",
      serviceType: "",
      description: "",
      requestedDate: "",
    },
  });

  const selectedMechanicId = form.watch("mechanicId");
  
  // Fetch availability for selected mechanic
  const { data: availabilityData } = useQuery({
    queryKey: ["/api/mechanics", selectedMechanicId, "availability"],
    enabled: !!selectedMechanicId,
    queryFn: async () => {
      const response = await fetch(`/api/mechanics/${selectedMechanicId}/availability`);
      return response.json();
    },
  });

  // Combine date and time into requestedDate when they change
  const handleDateTimeSelect = (date: Date, time: string) => {
    setSelectedDate(date);
    setSelectedTime(time);
    const [hours, minutes] = time.split(":").map(Number);
    const combined = new Date(date);
    combined.setHours(hours, minutes, 0, 0);
    form.setValue("requestedDate", combined.toISOString());
  };

  const selectedMechanic = mechanics.find(
    (m: Mechanics) => m.id === form.watch("mechanicId")
  ) as Mechanics | undefined;

  // Use unified /api/bookings endpoint for all service requests
  const requestServiceMutation = useMutation({
    mutationFn: async (data: RequestServiceForm) => {
      const response = await apiRequest("POST", "/api/bookings", data);
      const json = await response.json();
      return json;
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Service request sent to mechanic",
      });
      // Invalidate ALL booking-related caches so both user and mechanic dashboards update
      queryClient.invalidateQueries({ queryKey: ["/api/mechanics/bookings"] }); // Mechanic sees new booking
      queryClient.invalidateQueries({ queryKey: ["/api/user/bookings"] }); // User dashboard calendar updates
      queryClient.invalidateQueries({ queryKey: ["/api/user/bookings/calendar"] }); // Calendar events
      queryClient.invalidateQueries({ queryKey: ["/api/bookings/next"] }); // Next booking display
      queryClient.invalidateQueries({ queryKey: ["/api/chat/"] }); // Messaging updates
      navigate("/");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send service request",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Request Service</h1>
        <p className="text-muted-foreground text-lg">Book a mechanic for your vehicle maintenance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <Card className="p-8 bg-gradient-to-br from-background to-background/50 border border-muted backdrop-blur-sm shadow-lg">
            <Form {...form}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  form.handleSubmit((data) => {
                    if (!selectedDate || !selectedTime) {
                      toast({
                        title: "Select Date & Time",
                        description: "Please click on an available time slot in the calendar.",
                        variant: "destructive",
                      });
                      return;
                    }
                    requestServiceMutation.mutate(data);
                  })(e);
                }}
                onKeyDown={(e) => {
                  // Prevent accidental form submission on Enter key outside the Send Request button
                  if (e.key === "Enter" && e.target !== document.querySelector("[data-testid='button-submit-request']")) {
                    e.preventDefault();
                  }
                }}
                className="space-y-6"
              >
                {/* Section: Mechanic & Vehicle (2-Column) */}
                <div className="space-y-2 mb-6">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                    Step 1: Choose Service Provider & Vehicle
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Mechanic Selection */}
                  <FormField
                    control={form.control}
                    name="mechanicId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium">Select Mechanic *</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger
                              className="rounded-lg h-11 border border-muted bg-background/50 hover-elevate transition-all"
                              data-testid="select-mechanic"
                            >
                              <SelectValue placeholder="Choose a mechanic..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-lg">
                            {mechanics.map((m: Mechanics) => (
                              <SelectItem key={m.id} value={m.id} className="cursor-pointer">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{m.businessName}</span>
                                  {m.rating && (
                                    <span className="text-xs text-yellow-500 flex items-center gap-0.5">
                                      <Star className="h-3 w-3 fill-yellow-400" />
                                      {m.rating}
                                    </span>
                                  )}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Vehicle Selection */}
                  <FormField
                    control={form.control}
                    name="vehicleId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium">Your Vehicle *</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger
                              className="rounded-lg h-11 border border-muted bg-background/50 hover-elevate transition-all"
                              data-testid="select-vehicle"
                            >
                              <SelectValue placeholder="Select a vehicle..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-lg">
                            {vehicles.map((v: any) => (
                              <SelectItem key={v.id} value={v.id} className="cursor-pointer">
                                {v.year} {v.make} {v.model}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Section: Service Details (Full Width) */}
                <div className="space-y-2 mb-6 pt-4">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                    Step 2: Service Details
                  </h3>
                </div>

                {/* Service Type */}
                <FormField
                  control={form.control}
                  name="serviceType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Service Needed *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Oil Change, Brake Pads, Battery Replacement, Engine Diagnostic"
                          {...field}
                          className="rounded-lg h-11 border border-muted bg-background/50 placeholder:text-muted-foreground/60 focus:ring-2 focus:ring-primary/50"
                          data-testid="input-service-type"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Additional Details */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Additional Details</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe issues, noises, warning lights, etc."
                          {...field}
                          className="rounded-lg border border-muted bg-background/50 placeholder:text-muted-foreground/60 focus:ring-2 focus:ring-primary/50 resize-none min-h-24"
                          data-testid="textarea-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Preferred Service Date & Time */}
                <div className="space-y-2">
                  <FormLabel className="text-sm font-medium">Preferred Date & Time</FormLabel>
                  {selectedMechanicId ? (
                    <WeeklyCalendar
                      mechanicId={selectedMechanicId}
                      bookedTimes={availabilityData?.bookedTimes || []}
                      selectedDateTime={
                        selectedDate && selectedTime
                          ? { date: selectedDate, time: selectedTime }
                          : null
                      }
                      onSelectDateTime={handleDateTimeSelect}
                    />
                  ) : (
                    <div className="w-full p-6 bg-slate-900/40 border border-slate-700/40 rounded-md flex items-center justify-center text-center">
                      <p className="text-sm text-muted-foreground">Select a mechanic above to view availability.</p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-8">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 rounded-lg h-11 font-medium"
                    onClick={() => navigate("/")}
                    data-testid="button-cancel-request"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={requestServiceMutation.isPending || !selectedDate || !selectedTime}
                    className="flex-1 rounded-lg h-11 font-medium bg-gradient-to-r from-primary to-blue-600 hover:shadow-lg"
                    data-testid="button-submit-request"
                  >
                    {requestServiceMutation.isPending && (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    )}
                    Send Request
                  </Button>
                </div>
              </form>
            </Form>
          </Card>
        </div>

        {/* Mechanic Preview Sidebar */}
        {selectedMechanic && (
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24 bg-gradient-to-br from-primary/5 to-accent/5 border border-muted/50 backdrop-blur-sm shadow-lg rounded-lg">
              <h3 className="font-bold text-lg mb-6">Selected Mechanic</h3>

              <div className="space-y-5">
                {/* Name & Rating */}
                <div>
                  <h4 className="font-semibold text-base">{selectedMechanic.businessName}</h4>
                  {selectedMechanic.rating && (
                    <p className="text-sm text-muted-foreground flex items-center gap-2 mt-2">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{selectedMechanic.rating}</span>
                      {selectedMechanic.reviewCount && selectedMechanic.reviewCount > 0 && (
                        <span className="text-xs">({selectedMechanic.reviewCount} reviews)</span>
                      )}
                    </p>
                  )}
                </div>

                {/* Address */}
                {selectedMechanic.address && (
                  <div className="flex gap-3 text-sm">
                    <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                    <span className="text-muted-foreground leading-relaxed">{selectedMechanic.address}</span>
                  </div>
                )}

                {/* Phone */}
                {selectedMechanic.phone && (
                  <div className="flex gap-3 text-sm">
                    <Phone className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                    <a
                      href={`tel:${selectedMechanic.phone}`}
                      className="text-primary hover:underline font-medium"
                    >
                      {selectedMechanic.phone}
                    </a>
                  </div>
                )}

                {/* Services */}
                {selectedMechanic.services && selectedMechanic.services.length > 0 && (
                  <div className="pt-2 border-t border-muted/30">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                      Services Offered
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedMechanic.services.slice(0, 4).map((s: string, i: number) => (
                        <span
                          key={i}
                          className="text-xs px-3 py-1.5 bg-primary/10 text-primary rounded-full font-medium"
                        >
                          {s}
                        </span>
                      ))}
                      {selectedMechanic.services.length > 4 && (
                        <span className="text-xs px-3 py-1.5 bg-muted text-muted-foreground rounded-full font-medium">
                          +{selectedMechanic.services.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
