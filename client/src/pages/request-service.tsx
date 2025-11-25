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
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, MapPin, Star, Phone } from "lucide-react";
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

  const { data: vehiclesData } = useQuery({
    queryKey: ["/api/vehicles"],
  });

  const { data: mechanicsData } = useQuery({
    queryKey: ["/api/mechanics"],
  });

  const vehicles = Array.isArray(vehiclesData) ? vehiclesData : vehiclesData?.vehicles || [];
  const mechanics = Array.isArray(mechanicsData) ? mechanicsData : mechanicsData?.mechanics || [];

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

  const selectedMechanic = mechanics.find(
    (m: Mechanics) => m.id === form.watch("mechanicId")
  ) as Mechanics | undefined;

  const requestServiceMutation = useMutation({
    mutationFn: async (data: RequestServiceForm) => {
      const response = await apiRequest("/api/service-requests", "POST", data);
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Service request sent to mechanic",
      });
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
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Request Service</h1>
        <p className="text-muted-foreground">Book a mechanic for your vehicle maintenance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit((data) => requestServiceMutation.mutate(data))}
                className="space-y-6"
              >
                {/* Mechanic Selection */}
                <FormField
                  control={form.control}
                  name="mechanicId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select Mechanic *</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-base placeholder:text-muted-foreground"
                          data-testid="select-mechanic"
                        >
                          <option value="">Choose a mechanic...</option>
                          {mechanics.map((m: Mechanics) => (
                            <option key={m.id} value={m.id}>
                              {m.businessName} - {m.address}
                            </option>
                          ))}
                        </select>
                      </FormControl>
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
                      <FormLabel>Your Vehicle *</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-base placeholder:text-muted-foreground"
                          data-testid="select-vehicle"
                        >
                          {vehicles.map((v: any) => (
                            <option key={v.id} value={v.id}>
                              {v.year} {v.make} {v.model}
                            </option>
                          ))}
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Service Type */}
                <FormField
                  control={form.control}
                  name="serviceType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Service Needed *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Oil Change, Brake Service"
                          {...field}
                          data-testid="input-service-type"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Details</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe any issues or additional information..."
                          {...field}
                          data-testid="textarea-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Requested Date */}
                <FormField
                  control={form.control}
                  name="requestedDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Preferred Service Date</FormLabel>
                      <FormControl>
                        <Input
                          type="datetime-local"
                          {...field}
                          data-testid="input-date"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Submit */}
                <div className="flex gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => navigate("/")}
                    data-testid="button-cancel-request"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={requestServiceMutation.isPending}
                    className="flex-1"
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

        {/* Mechanic Preview */}
        {selectedMechanic && (
          <div>
            <Card className="p-6 sticky top-6">
              <h3 className="font-bold mb-4">Selected Mechanic</h3>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold">{selectedMechanic.businessName}</h4>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    {selectedMechanic.rating || "5.0"} 
                    {selectedMechanic.reviewCount > 0 && ` (${selectedMechanic.reviewCount})`}
                  </p>
                </div>

                {selectedMechanic.address && (
                  <div className="flex gap-2 text-sm">
                    <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                    <span className="text-muted-foreground">{selectedMechanic.address}</span>
                  </div>
                )}

                {selectedMechanic.phone && (
                  <div className="flex gap-2 text-sm">
                    <Phone className="h-4 w-4 flex-shrink-0 mt-0.5 text-muted-foreground" />
                    <a
                      href={`tel:${selectedMechanic.phone}`}
                      className="text-primary hover:underline"
                    >
                      {selectedMechanic.phone}
                    </a>
                  </div>
                )}

                {selectedMechanic.services && (
                  <div>
                    <div className="text-sm font-semibold mb-2">Services</div>
                    <div className="flex flex-wrap gap-1">
                      {selectedMechanic.services.map((s, i) => (
                        <span
                          key={i}
                          className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full"
                        >
                          {s}
                        </span>
                      ))}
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
