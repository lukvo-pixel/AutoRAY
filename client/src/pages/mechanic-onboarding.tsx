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
      services: [],
      servicesDetail: [],
    },
  });

  const createMechanicMutation = useMutation({
    mutationFn: async (data: InsertMechanics) => {
      // Log detailed service data
      console.log("[MechanicOnboarding] Submitting data with services:", {
        servicesCount: data.services?.length,
        servicesDetailCount: data.servicesDetail?.length,
        firstService: data.servicesDetail?.[0],
      });
      
      const response = await apiRequest("POST", "/api/mechanics", data);
      const json = await response.json();
      
      // Log response
      console.log("[MechanicOnboarding] Response received:", {
        success: json.success,
        mechanicId: json.mechanic?.id,
        hasServicesDetail: !!json.mechanic?.servicesDetail,
        servicesDetailCount: json.mechanic?.servicesDetail?.length,
      });
      
      return json.mechanic;
    },
    onSuccess: (mechanic: any) => {
      console.log("[MechanicOnboarding] Success! Mechanic created:", {
        id: mechanic.id,
        servicesDetail: mechanic.servicesDetail,
      });
      
      toast({
        title: "Success",
        description: "Your mechanic listing has been created!",
      });
      refreshMechanicState();
      navigate(`/explore/mechanics/${mechanic.id}`);
    },
    onError: (error: any) => {
      console.error("[MechanicOnboarding] Error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create mechanic listing",
        variant: "destructive",
      });
    },
  });

  const services = form.watch("services") || [""];

  return (
    <div className="w-full p-0">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((data) => {
            console.log("Form data:", data);
            createMechanicMutation.mutate(data);
          })}
          className="space-y-6"
        >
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

          {/* Hidden field for services array */}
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

          {/* Hidden field for servicesDetail - CRITICAL: ensures services detail is submitted */}
          <FormField
            control={form.control}
            name="servicesDetail"
            render={({ field }) => (
              <FormItem className="hidden">
                <FormLabel>Services Detail</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={JSON.stringify(field.value || [])}
                    data-testid="input-services-detail-hidden"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Submit */}
          <div className="flex gap-4 pt-4 px-6 pb-6">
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
