import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Wrench, MapPin, Star, Loader2, AlertCircle, Search, Filter } from "lucide-react";
import { MechanicCard } from "@/components/mechanic-card";
import { apiRequest } from "@/lib/queryClient";
import type { Mechanics } from "@shared/schema";

const SERVICE_OPTIONS = [
  "Oil Change",
  "Brake Service",
  "Engine Diagnostics",
  "Battery Service",
  "Transmission",
  "AC Service",
  "Tire Service",
  "General Inspection",
  "EV Service",
];

const RATING_OPTIONS = [
  { label: "All Ratings", value: 0 },
  { label: "3★+", value: 3 },
  { label: "4★+", value: 4 },
  { label: "5★", value: 5 },
];

export default function MechanicsMarketplace() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [showServiceDropdown, setShowServiceDropdown] = useState(false);
  const [, navigate] = useLocation();

  const { data, isLoading, error } = useQuery({
    queryKey: ["/api/mechanics"],
  });

  const allMechanics = Array.isArray(data) ? data : data?.mechanics || [];

  // Filter logic
  const filteredMechanics = allMechanics.filter((m: Mechanics) => {
    // Only show active listings
    if (m.status !== "active") return false;

    // Search: shop name, city/state, services
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      m.businessName.toLowerCase().includes(searchLower) ||
      m.address?.toLowerCase().includes(searchLower) ||
      m.services?.some((s) => s.toLowerCase().includes(searchLower));

    // Location filter
    const matchesLocation =
      !location ||
      m.address?.toLowerCase().includes(location.toLowerCase());

    // Service filter (multiple selections)
    const matchesService =
      selectedServices.length === 0 ||
      m.services?.some((s) =>
        selectedServices.some((selected) =>
          s.toLowerCase().includes(selected.toLowerCase())
        )
      );

    // Rating filter
    const matchesRating = m.rating >= minRating;

    return matchesSearch && matchesLocation && matchesService && matchesRating;
  });

  // Unique services for dropdown
  const uniqueServices = Array.from(
    new Set(allMechanics.flatMap((m: Mechanics) => m.services || []))
  );

  const handleServiceToggle = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service]
    );
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="space-y-2 mb-6">
          <h1 className="text-3xl font-bold">Mechanic Marketplace</h1>
          <p className="text-muted-foreground">Find and book trusted mechanics in your area</p>
        </div>

        <div className="flex gap-4 flex-wrap">
          <div className="flex-1 min-w-64 h-10 bg-muted rounded-md animate-pulse" />
          <div className="w-32 h-10 bg-muted rounded-md animate-pulse" />
          <div className="w-32 h-10 bg-muted rounded-md animate-pulse" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="p-5 space-y-4">
              <div className="h-6 bg-muted rounded animate-pulse" />
              <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
              <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
              <div className="flex gap-2">
                <div className="flex-1 h-8 bg-muted rounded animate-pulse" />
                <div className="flex-1 h-8 bg-muted rounded animate-pulse" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="space-y-2 mb-6">
          <h1 className="text-3xl font-bold">Mechanic Marketplace</h1>
          <p className="text-muted-foreground">Find and book trusted mechanics in your area</p>
        </div>

        <Card className="p-12 text-center space-y-4 bg-destructive/5 border-destructive/20">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <h2 className="text-xl font-bold">Unable to load mechanics</h2>
          <p className="text-muted-foreground">
            We're having trouble fetching the mechanics list right now. Please try again.
          </p>
          <Button onClick={() => window.location.reload()} data-testid="button-retry">
            Try Again
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Mechanic Marketplace</h1>
        <p className="text-muted-foreground">Find and book trusted mechanics in your area</p>
      </div>

      {/* Search & Action Bar */}
      <div className="flex gap-3 flex-wrap items-stretch">
        <div className="flex-1 min-w-64 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search by shop name, city, or service..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search-mechanics"
          />
        </div>

        <Input
          placeholder="City, state, or zip..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-48"
          data-testid="input-location-filter"
        />

        {/* Rating Filter */}
        <select
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          className="px-3 py-2 border rounded-md bg-background text-sm"
          data-testid="select-rating-filter"
        >
          {RATING_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {/* Service Filter Dropdown */}
        <div className="relative">
          <Button
            variant="outline"
            className="justify-start gap-2"
            onClick={() => setShowServiceDropdown(!showServiceDropdown)}
            data-testid="button-service-filter"
          >
            <Filter className="h-4 w-4" />
            <span className="text-sm">
              {selectedServices.length > 0 ? `${selectedServices.length} selected` : "Services"}
            </span>
          </Button>

          {showServiceDropdown && (
            <div className="absolute top-full mt-2 right-0 z-10 bg-background border rounded-lg p-3 shadow-lg w-56 space-y-2">
              {SERVICE_OPTIONS.map((service) => (
                <label key={service} className="flex items-center gap-2 cursor-pointer hover:bg-muted/50 p-2 rounded">
                  <input
                    type="checkbox"
                    checked={selectedServices.includes(service)}
                    onChange={() => handleServiceToggle(service)}
                    className="rounded"
                    data-testid={`checkbox-service-${service}`}
                  />
                  <span className="text-sm">{service}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <Button onClick={() => navigate("/explore/mechanics/create")} data-testid="button-create-listing">
          <Wrench className="h-4 w-4 mr-2" />
          Create Listing
        </Button>
      </div>

      {/* Active Filters Display */}
      {(searchTerm || location || selectedServices.length > 0 || minRating > 0) && (
        <div className="flex gap-2 flex-wrap items-center">
          <span className="text-sm text-muted-foreground">Active filters:</span>
          {searchTerm && (
            <Badge variant="secondary" className="gap-1" data-testid="badge-search-filter">
              Search: {searchTerm}
              <button onClick={() => setSearchTerm("")} className="ml-1">✕</button>
            </Badge>
          )}
          {location && (
            <Badge variant="secondary" className="gap-1" data-testid="badge-location-filter">
              Location: {location}
              <button onClick={() => setLocation("")} className="ml-1">✕</button>
            </Badge>
          )}
          {minRating > 0 && (
            <Badge variant="secondary" className="gap-1" data-testid="badge-rating-filter">
              {minRating}★+
              <button onClick={() => setMinRating(0)} className="ml-1">✕</button>
            </Badge>
          )}
          {selectedServices.length > 0 && (
            <Badge variant="secondary" className="gap-1" data-testid="badge-services-filter">
              {selectedServices.length} services
              <button onClick={() => setSelectedServices([])} className="ml-1">✕</button>
            </Badge>
          )}
        </div>
      )}

      {/* Empty State */}
      {filteredMechanics.length === 0 ? (
        <Card className="p-12 text-center space-y-6 bg-gradient-to-br from-primary/5 via-purple-500/5 to-transparent">
          <div className="flex justify-center">
            <div className="p-4 bg-primary/10 rounded-full">
              <Wrench className="h-12 w-12 text-primary" />
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">No mechanics found</h2>
            <p className="text-muted-foreground max-w-sm mx-auto">
              {allMechanics.length === 0
                ? "No mechanics have created listings yet. Be the first!"
                : "Try adjusting your search filters to find more mechanics."}
            </p>
          </div>
          <Button
            onClick={() => navigate("/explore/mechanics/create")}
            size="lg"
            data-testid="button-create-first-listing"
          >
            Create a Listing
          </Button>
        </Card>
      ) : (
        <>
          {/* Results Count */}
          <div className="text-sm text-muted-foreground">
            Showing {filteredMechanics.length} of {allMechanics.length} mechanics
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMechanics.map((mechanic: Mechanics) => (
              <div key={mechanic.id} onClick={() => {
                apiRequest("POST", `/api/mechanics/${mechanic.id}/track-view`, {}).catch(() => {});
              }}>
                <MechanicCard mechanic={mechanic} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
