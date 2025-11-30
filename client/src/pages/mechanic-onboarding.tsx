import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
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
import { apiRequest } from "@/lib/queryClient";
import { insertMechanicsSchema, type InsertMechanics } from "@shared/schema";
import { useMechanicContext } from "@/contexts/mechanic-context";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import { ServicesCatalogComponent } from "@/components/services-pricing-catalog";

export default function MechanicOnboarding() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { refreshMechanicState } = useMechanicContext();

  const form = useForm<InsertMechanics>({
    resolver: zodResolver(insertMechanicsSchema),
    defaultValues: {
      businessName: "",
      address: "",
      phone: "",
      website: "",
      services: [""],
      latitude: "",
      longitude: "",
      yearsInBusiness: undefined,
      specialDiscountDescription: "",
      negotiablePricing: 0,
      negotiablePricingNote: "",
      flatRateDeal: "",
      bundleOffer: "",
    },
  });

  const createMechanicMutation = useMutation({
    mutationFn: async (data: InsertMechanics) => {
      const response = await apiRequest("/api/mechanics", "POST", data);
      return response.mechanic;
    },
    onSuccess: (mechanic: any) => {
      toast({
        title: "Success",
        description: "Your mechanic listing has been created!",
      });
      refreshMechanicState();
      navigate(`/mechanics/${mechanic.id}`);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create mechanic listing",
        variant: "destructive",
      });
    },
  });

  const services = form.watch("services") || [""];

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Setup Your Pricing & Services</h1>
        <p className="text-muted-foreground">
          Configure and customize your service offerings, pricing, and shop profile.
        </p>
      </div>

      <Card className="p-6">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((data) => createMechanicMutation.mutate(data))}
            className="space-y-6"
          >
            {/* Business Name */}
            <FormField
              control={form.control}
              name="businessName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Your mechanic shop name" {...field} data-testid="input-business-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Address */}
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address *</FormLabel>
                  <FormControl>
                    <Input placeholder="Full business address" {...field} data-testid="input-address" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Contact Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="(555) 123-4567"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-phone"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://example.com"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-website"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Services & Pricing Catalog */}
            <div className="border-t pt-6">
              <ServicesCatalogComponent
                onServicesChange={(selectedServices) => {
                  // Filter to get enabled services and map to names
                  const enabledServices = selectedServices
                    .filter(s => s.enabled)
                    .map(s => s.name);
                  form.setValue("services", enabledServices);
                }}
              />
            </div>

            {/* Hidden field for form submission */}
            <FormField
              control={form.control}
              name="services"
              render={({ field }) => (
                <FormItem className="hidden">
                  <FormLabel>Services</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      value={services.join(", ") || ""}
                      data-testid="input-services-hidden"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Location Coordinates (Optional) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="latitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Latitude (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="40.7128"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-latitude"
                      />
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
                      <Input
                        placeholder="-74.0060"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-longitude"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Years in Business */}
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
                      data-testid="input-years-in-business"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Deals & Negotiable Options Section */}
            <div className="border-t pt-6 space-y-4">
              <h3 className="text-lg font-semibold">Deals & Negotiable Options</h3>

              {/* Special Discount Description */}
              <FormField
                control={form.control}
                name="specialDiscountDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Special Discount Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe any discounts, promotions, or seasonal deals…"
                        {...field}
                        value={field.value || ""}
                        className="min-h-20"
                        data-testid="input-discount-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Negotiable Pricing Toggle */}
              <FormField
                control={form.control}
                name="negotiablePricing"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between">
                    <FormLabel>Allow customers to negotiate prices</FormLabel>
                    <FormControl>
                      <Switch
                        checked={field.value === 1}
                        onCheckedChange={(checked) => field.onChange(checked ? 1 : 0)}
                        data-testid="toggle-negotiable-pricing"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              {/* Negotiable Pricing Note (shown when toggle is on) */}
              {form.watch("negotiablePricing") === 1 && (
                <FormField
                  control={form.control}
                  name="negotiablePricingNote"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Conditions (Optional)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Add any conditions…"
                          {...field}
                          value={field.value || ""}
                          data-testid="input-negotiable-note"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Flat-Rate Deal */}
              <FormField
                control={form.control}
                name="flatRateDeal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Flat-Rate Deal (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ex: $40 Brake Pad Inspection"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-flat-rate"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Bundle Offer */}
              <FormField
                control={form.control}
                name="bundleOffer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bundle Offer (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ex: Oil Change + Tire Rotation for $89"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-bundle-offer"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Submit */}
            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => window.history.back()}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMechanicMutation.isPending}
                className="flex-1"
                data-testid="button-create-mechanic"
              >
                {createMechanicMutation.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Create Listing
              </Button>
            </div>
          </form>
        </Form>
      </Card>
    </div>
  );
}
