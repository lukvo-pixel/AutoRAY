import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertMaintenanceRecordSchema, type Vehicle, type InsertMaintenanceRecord, MAINTENANCE_CATEGORIES } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Wrench, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const SERVICE_TYPES = ["Inspection", "Replacement", "Repair", "Cleaning", "Adjustment"];

export default function MaintenanceForm() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const form = useForm<InsertMaintenanceRecord>({
    resolver: zodResolver(insertMaintenanceRecordSchema),
    defaultValues: {
      vehicleId: "",
      date: new Date().toISOString(),
      mileage: 0,
      category: "",
      partName: "",
      serviceType: "Inspection",
      cost: 0,
      notes: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: InsertMaintenanceRecord) => {
      return await apiRequest("POST", "/api/maintenance", data);
    },
    onSuccess: async () => {
      // Invalidate and refetch to ensure data is fresh
      await queryClient.invalidateQueries({ queryKey: ["/api/maintenance"], refetchType: 'all' });
      await queryClient.invalidateQueries({ queryKey: ["/api/maintenance/recent"], refetchType: 'all' });
      toast({
        title: "Success",
        description: "Maintenance record added successfully",
      });
      // Small delay to ensure cache is updated
      setTimeout(() => {
        setLocation("/history");
      }, 100);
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
      toast({
        title: "Error",
        description: error.message || "Failed to add maintenance record",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertMaintenanceRecord) => {
    mutation.mutate(data);
  };

  if (vehiclesLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!vehicles || vehicles.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-16">
          <Wrench className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
          <h2 className="text-2xl font-semibold mb-3">No vehicles found</h2>
          <p className="text-muted-foreground mb-8">
            You need to add a vehicle before logging maintenance.
          </p>
          <Button asChild data-testid="button-add-vehicle">
            <Link href="/vehicles/new">Add Vehicle</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Get all maintenance items from selected category
  const availableItems: Array<{ name: string; intervalMiles: number | null; intervalMonths: number | null }> = [];
  if (selectedCategory) {
    for (const [categoryKey, category] of Object.entries(MAINTENANCE_CATEGORIES)) {
      if (category.name === selectedCategory) {
        availableItems.push(...category.items);
        break;
      }
    }
  }
  
  // Helper function to format interval
  const formatInterval = (miles: number | null, months: number | null): string => {
    const parts = [];
    if (miles) parts.push(`${miles.toLocaleString()} mi`);
    if (months) parts.push(`${months} mo`);
    return parts.length > 0 ? `(${parts.join(" / ")})` : "(as needed)";
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Button asChild variant="ghost" size="sm" data-testid="button-back">
        <Link href="/history">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to History
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Wrench className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-2xl">Log Maintenance</CardTitle>
              <CardDescription>
                Record a service, repair, or inspection
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Vehicle Selection */}
              <FormField
                control={form.control}
                name="vehicleId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vehicle *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-vehicle">
                          <SelectValue placeholder="Select a vehicle" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {vehicles.map((vehicle) => (
                          <SelectItem key={vehicle.id} value={vehicle.id}>
                            {vehicle.nickname || `${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Date and Mileage */}
              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Service Date *</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                              data-testid="button-date-picker"
                            >
                              {field.value ? (
                                format(new Date(field.value), "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value ? new Date(field.value) : undefined}
                            onSelect={(date) => field.onChange(date?.toISOString())}
                            disabled={(date) => date > new Date()}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="mileage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mileage at Service *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          data-testid="input-mileage"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Category and Maintenance Item Selection */}
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maintenance Category *</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                        setSelectedCategory(value);
                        form.setValue("partName", ""); // Reset part when category changes
                      }}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-category">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.values(MAINTENANCE_CATEGORIES).map((category) => (
                          <SelectItem key={category.name} value={category.name}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="partName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maintenance Item *</FormLabel>
                    {selectedCategory && availableItems.length > 0 ? (
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-part">
                            <SelectValue placeholder="Select an item" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-[300px]">
                          {availableItems.map((item) => (
                            <SelectItem key={item.name} value={item.name}>
                              <div className="flex items-center justify-between gap-4 w-full">
                                <span>{item.name}</span>
                                <span className="text-xs text-muted-foreground">
                                  {formatInterval(item.intervalMiles, item.intervalMonths)}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <FormControl>
                        <Input
                          placeholder="Enter item name or select a category first"
                          data-testid="input-part-name"
                          {...field}
                        />
                      </FormControl>
                    )}
                    <FormDescription>
                      {selectedCategory ? "Select from recommended items or type custom item name" : "Select a category to see maintenance items"}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Service Type and Cost */}
              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="serviceType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Service Type *</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-service-type">
                            <SelectValue placeholder="Select service type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {SERVICE_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cost"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cost (optional)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0.00"
                          step="0.01"
                          min="0"
                          data-testid="input-cost"
                          value={field.value !== null && field.value !== undefined ? (field.value / 100).toFixed(2) : ""}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === "" || value === null) {
                              field.onChange(0);
                            } else {
                              const parsed = parseFloat(value);
                              if (!isNaN(parsed)) {
                                field.onChange(Math.round(parsed * 100));
                              }
                            }
                          }}
                        />
                      </FormControl>
                      <FormDescription>Enter cost in dollars (e.g., 25.50)</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Notes */}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Add any notes about this service..."
                        className="min-h-[100px]"
                        data-testid="textarea-notes"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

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
                      Adding...
                    </>
                  ) : (
                    "Add Maintenance Record"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  asChild
                  data-testid="button-cancel"
                >
                  <Link href="/history">Cancel</Link>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
