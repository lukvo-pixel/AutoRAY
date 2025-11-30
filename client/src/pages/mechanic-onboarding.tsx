import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
      services: [],
      servicesDetail: [],
      latitude: "",
      longitude: "",
      yearsInBusiness: undefined,
      description: "",
      photos: [],
      specializations: [],
      certifications: [],
    },
  });

  const createMechanicMutation = useMutation({
    mutationFn: async (data: InsertMechanics) => {
      const response = await apiRequest("POST", "/api/mechanics", data);
      const json = await response.json();
      return json.mechanic;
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
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((data) => {
            console.log("Form data:", data);
            createMechanicMutation.mutate(data);
          })}
          className="space-y-6"
        >
          {/* Business Info */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Business Information</h2>
            <FormField
              control={form.control}
              name="businessName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Your Shop Name" {...field} data-testid="input-business-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address *</FormLabel>
                  <FormControl>
                    <Input placeholder="123 Main St" {...field} data-testid="input-address" />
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
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input placeholder="(555) 123-4567" {...field} data-testid="input-phone" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Services & Pricing Catalog */}
          <ServicesCatalogComponent
            onServicesChange={(selectedServices) => {
              // Filter to get enabled services
              const enabledServices = selectedServices
                .filter(s => s.enabled)
                .map(s => s.name);
              
              // Create detailed services array
              const servicesDetail = selectedServices
                .filter(s => s.enabled)
                .map(s => ({
                  name: s.name,
                  category: s.category,
                  minPrice: s.priceMin,
                  maxPrice: s.priceMax,
                  minHours: s.laborMin,
                  maxHours: s.laborMax,
                  enabled: true,
                }));
              
              form.setValue("services", enabledServices);
              form.setValue("servicesDetail", servicesDetail);
            }}
          />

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
    </div>
  );
}
