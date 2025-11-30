import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { SERVICE_CATEGORIES } from "@shared/schema";

interface ServiceManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  mechanicId: string;
  editingService?: any;
}

export function ServiceManagementModal({
  isOpen,
  onClose,
  mechanicId,
  editingService,
}: ServiceManagementModalProps) {
  const [formData, setFormData] = useState({
    serviceName: editingService?.serviceName || "",
    category: editingService?.category || "",
    description: editingService?.description || "",
    estimatedLaborHours: editingService?.estimatedLaborHours || "",
    recommendedPrice: editingService?.recommendedPrice ? editingService.recommendedPrice / 100 : "",
    isNegotiable: editingService?.isActive || false,
  });

  const mutation = useMutation({
    mutationFn: async () => {
      if (editingService?.id) {
        return apiRequest(`/api/mechanic/services/${editingService.id}`, "PUT", {
          ...formData,
          recommendedPrice: Math.round(parseFloat(formData.recommendedPrice) * 100),
          mechanicId,
        });
      } else {
        return apiRequest("/api/mechanic/services/item", "POST", {
          ...formData,
          recommendedPrice: Math.round(parseFloat(formData.recommendedPrice) * 100),
          mechanicId,
          baseLaborRate: 10000,
          estimatedPartsCost: 0,
          minPrice: Math.round(parseFloat(formData.recommendedPrice) * 0.8 * 100),
          maxPrice: Math.round(parseFloat(formData.recommendedPrice) * 1.2 * 100),
          profitMargin: 20,
          isActive: 1,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/services", mechanicId] });
      onClose();
      setFormData({
        serviceName: "",
        category: "",
        description: "",
        estimatedLaborHours: "",
        recommendedPrice: "",
        isNegotiable: false,
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]" data-testid="dialog-service-management">
        <DialogHeader>
          <DialogTitle data-testid="text-modal-title">
            {editingService ? "Edit Service" : "Add New Service"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="serviceName">Service Name *</Label>
            <Input
              id="serviceName"
              data-testid="input-service-name"
              value={formData.serviceName}
              onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })}
              placeholder="e.g., Oil Change"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category *</Label>
            <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
              <SelectTrigger id="category" data-testid="select-category">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {SERVICE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              data-testid="input-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the service"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="laborHours">Labor Hours *</Label>
              <Input
                id="laborHours"
                data-testid="input-labor-hours"
                type="number"
                step="0.5"
                value={formData.estimatedLaborHours}
                onChange={(e) => setFormData({ ...formData, estimatedLaborHours: e.target.value })}
                placeholder="e.g., 1.5"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Suggested Price ($) *</Label>
              <Input
                id="price"
                data-testid="input-price"
                type="number"
                step="0.01"
                value={formData.recommendedPrice}
                onChange={(e) => setFormData({ ...formData, recommendedPrice: e.target.value })}
                placeholder="e.g., 100"
                required
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="negotiable"
              data-testid="checkbox-negotiable"
              checked={formData.isNegotiable}
              onCheckedChange={(checked) => setFormData({ ...formData, isNegotiable: checked as boolean })}
            />
            <Label htmlFor="negotiable" className="cursor-pointer">
              This price is negotiable
            </Label>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={onClose} data-testid="button-cancel">
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending} data-testid="button-save-service">
              {mutation.isPending ? "Saving..." : "Save Service"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
