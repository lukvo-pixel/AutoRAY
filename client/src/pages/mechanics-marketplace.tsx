import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Wrench, MapPin, Star, Phone, Globe } from "lucide-react";
import type { Mechanics } from "@shared/schema";

export default function MechanicsMarketplace() {
  const [searchTerm, setSearchTerm] = useState("");
  const [serviceFilter, setServiceFilter] = useState("");
  const [, navigate] = useLocation();

  const { data, isLoading } = useQuery({
    queryKey: ["/api/mechanics"],
  });

  const allMechanics = Array.isArray(data) ? data : data?.mechanics || [];

  const filteredMechanics = allMechanics.filter((m: Mechanics) => {
    const matchesSearch =
      m.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.address.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesService =
      !serviceFilter ||
      m.services.some((s) => s.toLowerCase().includes(serviceFilter.toLowerCase()));

    return matchesSearch && matchesService;
  });

  const uniqueServices = Array.from(
    new Set(
      allMechanics.flatMap((m: Mechanics) => m.services || [])
    )
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Mechanic Marketplace</h1>
        <p className="text-muted-foreground">Find and book trusted mechanics in your area</p>
      </div>

      <div className="flex gap-4 flex-wrap">
        <Input
          placeholder="Search mechanics by name or location..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 min-w-64"
          data-testid="input-search-mechanics"
        />
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="px-4 py-2 border rounded-md bg-background"
          data-testid="select-service-filter"
        >
          <option value="">All Services</option>
          {uniqueServices.map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>
        <Button onClick={() => navigate("/mechanics/new")} data-testid="button-create-listing">
          <Wrench className="h-4 w-4 mr-2" />
          Create Listing
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading mechanics...</div>
      ) : filteredMechanics.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No mechanics found matching your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMechanics.map((mechanic: Mechanics) => (
            <Card
              key={mechanic.id}
              className="p-4 hover-elevate cursor-pointer transition-all"
              onClick={() => navigate(`/mechanics/${mechanic.id}`)}
              data-testid={`card-mechanic-${mechanic.id}`}
            >
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-lg">{mechanic.businessName}</h3>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm">{mechanic.rating || "5.0"}</span>
                    {mechanic.reviewCount > 0 && (
                      <span className="text-xs text-muted-foreground">
                        ({mechanic.reviewCount} reviews)
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1 text-sm">
                  {mechanic.address && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4 flex-shrink-0" />
                      <span>{mechanic.address}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="text-xs font-semibold mb-2">Services:</div>
                  <div className="flex flex-wrap gap-1">
                    {mechanic.services.slice(0, 3).map((service, i) => (
                      <span
                        key={i}
                        className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full"
                      >
                        {service}
                      </span>
                    ))}
                    {mechanic.services.length > 3 && (
                      <span className="text-xs px-2 py-1 text-muted-foreground">
                        +{mechanic.services.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  {mechanic.phone && (
                    <a href={`tel:${mechanic.phone}`}>
                      <Button
                        size="sm"
                        variant="outline"
                        data-testid={`button-call-${mechanic.id}`}
                      >
                        <Phone className="h-4 w-4" />
                      </Button>
                    </a>
                  )}
                  {mechanic.website && (
                    <a href={mechanic.website} target="_blank" rel="noopener noreferrer">
                      <Button
                        size="sm"
                        variant="outline"
                        data-testid={`button-website-${mechanic.id}`}
                      >
                        <Globe className="h-4 w-4" />
                      </Button>
                    </a>
                  )}
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/mechanics/${mechanic.id}`);
                    }}
                    data-testid={`button-view-${mechanic.id}`}
                  >
                    View Profile
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
