import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Edit2, Trash2, Check, X, Zap, TrendingUp } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MechanicService {
  id: string;
  serviceName: string;
  category: string;
  description?: string;
  minPrice: number;
  maxPrice: number;
  recommendedPrice: number;
  estimatedLaborHours: string;
  baseLaborRate: number;
  estimatedPartsCost?: number;
  profitMargin: number;
  isActive: number;
}

const serviceFormSchema = z.object({
  serviceName: z.string().min(1, "Service name required"),
  category: z.string().min(1, "Category required"),
  description: z.string().optional(),
  minPrice: z.number().min(0),
  maxPrice: z.number().min(0),
  recommendedPrice: z.number().min(0),
  estimatedLaborHours: z.string().min(1),
  baseLaborRate: z.number().min(0),
  estimatedPartsCost: z.number().default(0),
  profitMargin: z.number().min(0).max(100).default(20),
  isActive: z.number().default(1),
});

type ServiceFormData = z.infer<typeof serviceFormSchema>;

const SERVICE_CATEGORIES = [
  "Maintenance",
  "Diagnostics",
  "Brakes",
  "Tires",
  "AC/Heating",
  "Oil Change",
  "Engine",
  "Electrical",
  "Suspension",
  "Transmission",
  "Batteries",
  "Body Work",
  "Performance Upgrades",
  "Hybrid/EV",
];

const DEFAULT_SERVICES = [
  { name: "Oil Change", price: 9500, hours: "0.5-1.0", category: "Oil Change" },
  { name: "Brake Pads", price: 33500, hours: "2", category: "Brakes" },
  { name: "Tire Rotation", price: 5750, hours: "0.5", category: "Tires" },
  { name: "AC Recharge", price: 25000, hours: "1.5", category: "AC/Heating" },
  { name: "Wheel Alignment", price: 13750, hours: "1", category: "Tires" },
  { name: "Diagnostic Scan", price: 11750, hours: "0.75", category: "Diagnostics" },
  { name: "Engine Tune-Up", price: 60000, hours: "4", category: "Engine" },
  { name: "Hybrid Battery Test", price: 21000, hours: "1", category: "Hybrid/EV" },
  { name: "Transmission Flush", price: 29000, hours: "3", category: "Transmission" },
  { name: "Battery Replacement", price: 19000, hours: "0.75", category: "Batteries" },
];

export default function ManageServicesPricing() {
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showDialog, setShowDialog] = useState(false);

  const form = useForm<ServiceFormData>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      serviceName: "",
      category: "Maintenance",
      minPrice: 0,
      maxPrice: 0,
      recommendedPrice: 0,
      estimatedLaborHours: "1",
      baseLaborRate: 5000,
      estimatedPartsCost: 0,
      profitMargin: 20,
      isActive: 1,
    },
  });

  const { data: services = [], isLoading: servicesLoading } = useQuery({
    queryKey: ["/api/mechanic/services"],
  });

  const addServiceMutation = useMutation({
    mutationFn: async (data: ServiceFormData) => {
      return apiRequest("/api/mechanic/services/item", {
        method: "POST",
        body: data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/services"] });
      toast({ title: "Service added successfully" });
      setShowDialog(false);
      form.reset();
    },
    onError: () => {
      toast({ title: "Failed to add service", variant: "destructive" });
    },
  });

  const updateServiceMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ServiceFormData }) => {
      return apiRequest(`/api/mechanic/services/${id}`, {
        method: "PUT",
        body: data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/services"] });
      toast({ title: "Service updated successfully" });
      setEditingId(null);
      form.reset();
    },
    onError: () => {
      toast({ title: "Failed to update service", variant: "destructive" });
    },
  });

  const deleteServiceMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/mechanic/services/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/services"] });
      toast({ title: "Service deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete service", variant: "destructive" });
    },
  });

  const initializeDefaultServices = async () => {
    for (const service of DEFAULT_SERVICES) {
      await addServiceMutation.mutateAsync({
        serviceName: service.name,
        category: service.category,
        minPrice: Math.round(service.price * 0.7),
        maxPrice: Math.round(service.price * 1.3),
        recommendedPrice: service.price,
        estimatedLaborHours: service.hours,
        baseLaborRate: 5000,
        estimatedPartsCost: 0,
        profitMargin: 20,
        isActive: 1,
      });
    }
    toast({ title: "Default services added successfully" });
  };

  const onSubmit = async (data: ServiceFormData) => {
    if (editingId) {
      updateServiceMutation.mutate({ id: editingId, data });
    } else {
      addServiceMutation.mutate(data);
    }
  };

  const handleEdit = (service: MechanicService) => {
    form.reset({
      serviceName: service.serviceName,
      category: service.category,
      description: service.description,
      minPrice: service.minPrice,
      maxPrice: service.maxPrice,
      recommendedPrice: service.recommendedPrice,
      estimatedLaborHours: service.estimatedLaborHours,
      baseLaborRate: service.baseLaborRate,
      estimatedPartsCost: service.estimatedPartsCost,
      profitMargin: service.profitMargin,
      isActive: service.isActive,
    });
    setEditingId(service.id);
    setShowDialog(true);
  };

  const formatPrice = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  const getPricingBadge = (service: MechanicService) => {
    const avgPrice = (service.minPrice + service.maxPrice) / 2;
    if (avgPrice > 50000) {
      return <Badge className="bg-purple-500">Premium</Badge>;
    } else if (avgPrice > 25000) {
      return <Badge className="bg-blue-500">Standard</Badge>;
    }
    return <Badge className="bg-green-500">Budget</Badge>;
  };

  if (servicesLoading) {
    return (
      <div className="p-8 space-y-4">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading service catalog...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Manage Services & Pricing</h1>
            <p className="text-muted-foreground mt-2">
              Add, edit, and manage your service offerings with AI-powered pricing recommendations.
            </p>
          </div>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button
                size="lg"
                className="gap-2"
                onClick={() => {
                  setEditingId(null);
                  form.reset();
                }}
                data-testid="button-add-service"
              >
                <Plus className="h-4 w-4" />
                Add Service
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle data-testid="text-service-dialog-title">
                  {editingId ? "Edit Service" : "Add New Service"}
                </DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="serviceName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Service Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Oil Change"
                            {...field}
                            data-testid="input-service-name"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {SERVICE_CATEGORIES.map((cat) => (
                              <SelectItem key={cat} value={cat}>
                                {cat}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe the service..."
                            {...field}
                            data-testid="textarea-description"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="minPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Min Price ($)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              onChange={(e) => field.onChange(e.target.valueAsNumber * 100)}
                              data-testid="input-min-price"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="maxPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Max Price ($)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              onChange={(e) => field.onChange(e.target.valueAsNumber * 100)}
                              data-testid="input-max-price"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="recommendedPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Recommended Price ($)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(e.target.valueAsNumber * 100)}
                            data-testid="input-recommended-price"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="estimatedLaborHours"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Est. Labor Hours</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., 1.5"
                              {...field}
                              data-testid="input-labor-hours"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="profitMargin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Profit Margin (%)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              max="100"
                              {...field}
                              onChange={(e) => field.onChange(e.target.valueAsNumber)}
                              data-testid="input-profit-margin"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button
                      type="submit"
                      className="flex-1"
                      disabled={addServiceMutation.isPending || updateServiceMutation.isPending}
                      data-testid="button-submit-service"
                    >
                      {editingId ? "Update Service" : "Add Service"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowDialog(false);
                        setEditingId(null);
                        form.reset();
                      }}
                      data-testid="button-cancel-service"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {services.length === 0 && (
          <Card className="p-8 bg-muted/50 border-dashed">
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">No services added yet.</p>
              <Button onClick={initializeDefaultServices} variant="outline" data-testid="button-init-defaults">
                Load Default Services
              </Button>
            </div>
          </Card>
        )}
      </div>

      {/* Services Grid */}
      {services.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Your Services ({services.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((service: MechanicService) => (
              <Card
                key={service.id}
                className="p-4 hover-elevate"
                data-testid={`card-service-${service.serviceName.replace(/\s+/g, '-').toLowerCase()}`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-lg flex-1" data-testid={`text-service-name-${service.id}`}>
                      {service.serviceName}
                    </h3>
                    {getPricingBadge(service)}
                  </div>

                  {service.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-description-${service.id}`}>
                      {service.description}
                    </p>
                  )}

                  <div className="space-y-2 pt-2 border-t border-primary/10">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Price Range:</span>
                      <span className="font-mono" data-testid={`text-price-range-${service.id}`}>
                        {formatPrice(service.minPrice)} - {formatPrice(service.maxPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Recommended:</span>
                      <span className="font-semibold text-primary" data-testid={`text-recommended-${service.id}`}>
                        {formatPrice(service.recommendedPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Labor Hours:</span>
                      <span data-testid={`text-hours-${service.id}`}>{service.estimatedLaborHours}h</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 gap-1"
                      onClick={() => handleEdit(service)}
                      data-testid={`button-edit-${service.id}`}
                    >
                      <Edit2 className="h-3 w-3" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1 text-destructive hover:text-destructive"
                      onClick={() => deleteServiceMutation.mutate(service.id)}
                      disabled={deleteServiceMutation.isPending}
                      data-testid={`button-delete-${service.id}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-2 text-xs pt-2">
                    <Zap className="h-3 w-3 text-yellow-500" />
                    <span className="text-muted-foreground">AI Suggested</span>
                    <TrendingUp className="h-3 w-3 text-green-500 ml-auto" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Info Card */}
      <Card className="p-6 bg-muted/30">
        <div className="space-y-3">
          <h3 className="font-semibold flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            AI Pricing Recommendations
          </h3>
          <p className="text-sm text-muted-foreground">
            AutoRAY suggests competitive pricing based on location, national averages, demand patterns, and your vehicle specializations. 
            Adjust prices to match your market conditions and profit targets.
          </p>
        </div>
      </Card>
    </div>
  );
}
