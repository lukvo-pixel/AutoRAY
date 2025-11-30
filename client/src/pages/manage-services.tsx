import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ServiceManagementModal } from "@/components/service-management-modal";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { SERVICE_CATEGORIES, PREDEFINED_SERVICE_ITEMS } from "@shared/schema";
import { Plus, Edit2, Trash2, Clock, DollarSign, Tag } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function ManageServices() {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);

  // Get mechanic ID (from mechanics table using user ID)
  const { data: mechanic } = useQuery({
    queryKey: ["/api/mechanic", user?.id],
    enabled: !!user?.id,
  });

  const mechanicId = (mechanic as any)?.id;

  const { data: services = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/mechanic/services", mechanicId],
    enabled: !!mechanicId,
  });

  const deleteMutation = useMutation({
    mutationFn: (serviceId: string) =>
      apiRequest(`/api/mechanic/services/${serviceId}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/mechanic/services", mechanicId],
      });
    },
  });

  const handleEdit = (service: any) => {
    setEditingService(service);
    setIsModalOpen(true);
  };

  const handleDelete = (serviceId: string) => {
    if (window.confirm("Are you sure you want to delete this service?")) {
      deleteMutation.mutate(serviceId);
    }
  };

  const handleAddNew = () => {
    setEditingService(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingService(null);
  };

  // Group services by category
  const groupedServices = services.reduce((acc: any, service: any) => {
    const category = service.category || "Uncategorized";
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(service);
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Manage Services & Pricing</h1>
          <p className="text-muted-foreground">Loading services...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Manage Services & Pricing</h1>
          <p className="text-muted-foreground">
            Configure services your shop offers with labor hours and pricing
          </p>
        </div>
        <Button
          onClick={handleAddNew}
          className="gap-2"
          data-testid="button-add-service"
        >
          <Plus className="h-4 w-4" />
          Add Service
        </Button>
      </div>

      {/* Category Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
        {SERVICE_CATEGORIES.map((category) => {
          const count = groupedServices[category.name]?.length || 0;
          return (
            <Card
              key={category.id}
              className="p-4 text-center border-primary/20 bg-card/50 hover-elevate cursor-pointer"
              data-testid={`card-category-${category.id}`}
            >
              <div className="text-2xl mb-2">{category.icon}</div>
              <div className="font-medium text-sm">{category.name}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {count} service{count !== 1 ? "s" : ""}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Services List by Category */}
      <div className="space-y-8">
        {SERVICE_CATEGORIES.map((category) => {
          const categoryServices = groupedServices[category.name] || [];
          if (categoryServices.length === 0) return null;

          return (
            <div key={category.id} className="space-y-4">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold">{category.name}</h2>
                <Badge variant="outline" data-testid={`badge-count-${category.id}`}>
                  {categoryServices.length}
                </Badge>
              </div>

              <div className="grid gap-4">
                {categoryServices.map((service: any) => (
                  <Card
                    key={service.id}
                    className="p-6 border-primary/20 bg-card/50 backdrop-blur-sm"
                    data-testid={`card-service-${service.id}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div>
                          <h3 className="font-semibold text-lg" data-testid={`text-service-name-${service.id}`}>
                            {service.serviceName}
                          </h3>
                          {service.description && (
                            <p className="text-sm text-muted-foreground mt-1" data-testid={`text-description-${service.id}`}>
                              {service.description}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-3 text-sm">
                          {service.estimatedLaborHours && (
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              <Clock className="h-4 w-4" />
                              <span data-testid={`text-labor-${service.id}`}>
                                {service.estimatedLaborHours.split("-")[0]}h
                              </span>
                            </div>
                          )}
                          {service.recommendedPrice && (
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              <DollarSign className="h-4 w-4" />
                              <span data-testid={`text-price-${service.id}`}>
                                ${(service.recommendedPrice / 100).toFixed(2)}
                              </span>
                            </div>
                          )}
                          {service.isActive === 0 && (
                            <Badge variant="secondary" data-testid={`badge-inactive-${service.id}`}>
                              Inactive
                            </Badge>
                          )}
                          {service.category && (
                            <div className="flex items-center gap-1.5">
                              <Tag className="h-4 w-4 text-primary/60" />
                              <span className="text-primary/80" data-testid={`text-category-${service.id}`}>
                                {service.category}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEdit(service)}
                          data-testid={`button-edit-${service.id}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(service.id)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-${service.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {services.length === 0 && (
        <Card className="p-12 text-center border-primary/20 bg-card/30 backdrop-blur-sm">
          <div className="space-y-4">
            <div className="text-4xl">📋</div>
            <div>
              <h3 className="font-semibold text-lg">No services added yet</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Add your first service to get started managing pricing and labor hours
              </p>
            </div>
            <Button onClick={handleAddNew} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Your First Service
            </Button>
          </div>
        </Card>
      )}

      {/* Suggested Services */}
      {services.length < 10 && (
        <Card className="p-6 border-primary/20 bg-gradient-to-br from-primary/10 to-transparent">
          <div className="space-y-4">
            <h3 className="font-semibold">Suggested Services to Add</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {PREDEFINED_SERVICE_ITEMS.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded-md bg-background/50 text-xs text-muted-foreground"
                  data-testid={`suggestion-${item.name.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  <div className="font-medium text-foreground">{item.name}</div>
                  <div className="text-xs">{item.laborHours}h labor</div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      <ServiceManagementModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        mechanicId={mechanicId || ""}
        editingService={editingService}
      />
    </div>
  );
}
