import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wrench, Clock, DollarSign } from "lucide-react";

export default function MechanicServices() {
  const { data: services = [], isLoading } = useQuery({
    queryKey: ["/api/services-catalog"],
  });

  // Group services by category
  const groupedServices = services.reduce((acc: any, service: any) => {
    if (!acc[service.category]) {
      acc[service.category] = [];
    }
    acc[service.category].push(service);
    return acc;
  }, {});

  const categories = Object.keys(groupedServices).sort();

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Service Catalog</h1>
          <p className="text-muted-foreground">Loading services...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Service Catalog</h1>
        <p className="text-muted-foreground">
          Complete list of available automotive services with industry-standard labor hours
        </p>
      </div>

      {categories.map((category) => (
        <div key={category} className="space-y-4">
          <div className="flex items-center gap-3">
            <Wrench className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">{category}</h2>
            <Badge variant="outline" className="ml-auto">
              {groupedServices[category].length} services
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groupedServices[category].map((service: any, idx: number) => (
              <Card
                key={`${category}-${idx}`}
                className="p-6 border-primary/20 bg-card/50 backdrop-blur-sm hover-elevate"
                data-testid={`card-service-${service.name.replace(/\s+/g, '-').toLowerCase()}`}
              >
                <div className="space-y-3">
                  <h3 className="font-semibold text-lg" data-testid={`text-service-name-${service.name}`}>
                    {service.name}
                  </h3>
                  <p className="text-sm text-muted-foreground" data-testid={`text-service-description-${service.name}`}>
                    {service.description}
                  </p>

                  <div className="flex items-center gap-4 pt-2 border-t border-primary/10">
                    <div className="flex items-center gap-1.5 text-sm">
                      <Clock className="h-4 w-4 text-primary/60" />
                      <span className="text-muted-foreground" data-testid={`text-labor-hours-${service.name}`}>
                        {service.laborHoursMin === service.laborHoursMax
                          ? `${service.laborHoursMin}h`
                          : `${service.laborHoursMin}-${service.laborHoursMax}h`}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ))}

      <Card className="p-6 border-primary/20 bg-muted/30 backdrop-blur-sm">
        <div className="flex items-start gap-3">
          <DollarSign className="h-5 w-5 text-primary mt-0.5" />
          <div className="space-y-2">
            <h3 className="font-semibold">Pricing Information</h3>
            <p className="text-sm text-muted-foreground">
              All services listed above include industry-standard labor hour estimates. Your shop can set custom pricing,
              enable negotiable pricing for specific services, and adjust labor rates per hour in the shop settings.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
