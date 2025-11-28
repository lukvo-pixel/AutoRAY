import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2, DollarSign } from "lucide-react";
import type { ServicePricing } from "@shared/schema";

export function ServiceCatalogManager() {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    serviceName: "",
    category: "Oil Change",
    description: "",
    baseLaborRate: 75,
    estimatedLaborHours: "0.5-1.0",
    estimatedPartsCost: 50,
    minPrice: 75,
    maxPrice: 150,
    recommendedPrice: 110,
    profitMargin: 20,
  });

  const { data: services = [] } = useQuery<ServicePricing[]>({
    queryKey: ["/api/mechanic/services"],
    queryFn: async () => {
      const res = await fetch("/api/mechanic/services");
      if (!res.ok) return [];
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("/api/mechanic/services", "POST", formData);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Service added" });
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/services"] });
      resetForm();
      setIsOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      return apiRequest(`/api/mechanic/services/${editingId}`, "PUT", formData);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Service updated" });
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/services"] });
      resetForm();
      setIsOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/mechanic/services/${id}`, "DELETE");
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Service deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/services"] });
    },
  });

  const resetForm = () => {
    setFormData({
      serviceName: "",
      category: "Oil Change",
      description: "",
      baseLaborRate: 75,
      estimatedLaborHours: "0.5-1.0",
      estimatedPartsCost: 50,
      minPrice: 75,
      maxPrice: 150,
      recommendedPrice: 110,
      profitMargin: 20,
    });
    setEditingId(null);
  };

  const handleEdit = (service: ServicePricing) => {
    setFormData({
      serviceName: service.serviceName,
      category: service.category,
      description: service.description || "",
      baseLaborRate: service.baseLaborRate,
      estimatedLaborHours: service.estimatedLaborHours,
      estimatedPartsCost: service.estimatedPartsCost || 0,
      minPrice: service.minPrice,
      maxPrice: service.maxPrice,
      recommendedPrice: service.recommendedPrice,
      profitMargin: service.profitMargin,
    });
    setEditingId(service.id);
    setIsOpen(true);
  };

  const handleSave = async () => {
    if (!formData.serviceName) {
      toast({ title: "Error", description: "Service name is required", variant: "destructive" });
      return;
    }
    if (editingId) {
      await updateMutation.mutateAsync();
    } else {
      await createMutation.mutateAsync();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2 text-cyan-300">
          <DollarSign className="h-6 w-6" /> Service Catalog & Pricing
        </h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                resetForm();
                setIsOpen(true);
              }}
              className="bg-gradient-to-r from-cyan-500 to-blue-500"
              data-testid="button-add-service"
            >
              <Plus className="h-4 w-4 mr-2" /> Add Service
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-900 border-slate-700">
            <DialogHeader>
              <DialogTitle className="text-cyan-300">
                {editingId ? "Edit Service" : "Add New Service"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="text-slate-300">Service Name</Label>
                <Input
                  value={formData.serviceName}
                  onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })}
                  className="bg-slate-800 border-slate-600 text-white mt-1"
                  placeholder="e.g., Oil Change"
                  data-testid="input-service-name"
                />
              </div>
              <div>
                <Label className="text-slate-300">Category</Label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-600 text-white rounded-md p-2 mt-1"
                  data-testid="select-category"
                >
                  <option>Oil Change</option>
                  <option>Tire Service</option>
                  <option>Brakes</option>
                  <option>Battery</option>
                  <option>Transmission</option>
                  <option>Engine</option>
                  <option>Suspension</option>
                  <option>Electrical</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-300">Min Price ($)</Label>
                  <Input
                    type="number"
                    value={formData.minPrice / 100}
                    onChange={(e) => setFormData({ ...formData, minPrice: Math.round(Number(e.target.value) * 100) })}
                    className="bg-slate-800 border-slate-600 text-white mt-1"
                    data-testid="input-min-price"
                  />
                </div>
                <div>
                  <Label className="text-slate-300">Max Price ($)</Label>
                  <Input
                    type="number"
                    value={formData.maxPrice / 100}
                    onChange={(e) => setFormData({ ...formData, maxPrice: Math.round(Number(e.target.value) * 100) })}
                    className="bg-slate-800 border-slate-600 text-white mt-1"
                    data-testid="input-max-price"
                  />
                </div>
              </div>
              <div>
                <Label className="text-slate-300">Recommended Price ($)</Label>
                <Input
                  type="number"
                  value={formData.recommendedPrice / 100}
                  onChange={(e) =>
                    setFormData({ ...formData, recommendedPrice: Math.round(Number(e.target.value) * 100) })
                  }
                  className="bg-slate-800 border-slate-600 text-white mt-1"
                  data-testid="input-recommended-price"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-300">Est. Labor Hours</Label>
                  <Input
                    value={formData.estimatedLaborHours}
                    onChange={(e) => setFormData({ ...formData, estimatedLaborHours: e.target.value })}
                    className="bg-slate-800 border-slate-600 text-white mt-1"
                    placeholder="e.g., 0.5-1.0"
                    data-testid="input-labor-hours"
                  />
                </div>
                <div>
                  <Label className="text-slate-300">Profit Margin (%)</Label>
                  <Input
                    type="number"
                    value={formData.profitMargin}
                    onChange={(e) => setFormData({ ...formData, profitMargin: Number(e.target.value) })}
                    className="bg-slate-800 border-slate-600 text-white mt-1"
                    data-testid="input-profit-margin"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <Button
                  onClick={handleSave}
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500"
                  data-testid="button-save-service"
                >
                  {createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save Service"}
                </Button>
                <Button
                  onClick={() => setIsOpen(false)}
                  variant="outline"
                  className="flex-1"
                  data-testid="button-cancel-service"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {services.length === 0 ? (
          <Card className="p-12 bg-slate-900/50 border-slate-700 text-center">
            <p className="text-slate-400 mb-4">No services added yet</p>
            <Button
              onClick={() => setIsOpen(true)}
              className="bg-gradient-to-r from-cyan-500 to-blue-500"
              data-testid="button-add-first-service"
            >
              <Plus className="h-4 w-4 mr-2" /> Add Your First Service
            </Button>
          </Card>
        ) : (
          services.map((service) => (
            <Card key={service.id} className="p-4 bg-slate-900/50 border-slate-700 hover-elevate">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-white text-lg">{service.serviceName}</h3>
                    <span className="text-xs bg-cyan-500/20 text-cyan-300 px-2 py-1 rounded">
                      {service.category}
                    </span>
                  </div>
                  {service.description && <p className="text-sm text-slate-400 mb-3">{service.description}</p>}
                  <div className="grid grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-slate-500">Min Price</p>
                      <p className="text-white font-semibold">${(service.minPrice / 100).toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Recommended</p>
                      <p className="text-cyan-300 font-semibold">${(service.recommendedPrice / 100).toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Max Price</p>
                      <p className="text-white font-semibold">${(service.maxPrice / 100).toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Labor Time</p>
                      <p className="text-white font-semibold">{service.estimatedLaborHours}h</p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEdit(service)}
                    data-testid={`button-edit-service-${service.id}`}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteMutation.mutate(service.id)}
                    data-testid={`button-delete-service-${service.id}`}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
