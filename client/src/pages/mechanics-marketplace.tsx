import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Wrench, MapPin, Star, Loader2, AlertCircle, Search, Filter, Plus } from "lucide-react";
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

  const allMechanics = Array.isArray(data) ? data : (data as any)?.mechanics || [];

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
      m.services?.some((s: string) => s.toLowerCase().includes(searchLower));

    // Location filter
    const matchesLocation =
      !location ||
      m.address?.toLowerCase().includes(location.toLowerCase());

    // Service filter (multiple selections)
    const matchesService =
      selectedServices.length === 0 ||
      m.services?.some((s: string) =>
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

        <div className="flex gap-4 flex-wrap p-4 rounded-lg border border-cyan-500/20 bg-white/5">
          <div className="flex-1 min-w-64 h-10 bg-white/5 rounded-md animate-pulse border border-cyan-400/20" />
          <div className="w-32 h-10 bg-white/5 rounded-md animate-pulse border border-cyan-400/20" />
          <div className="w-40 h-10 bg-white/5 rounded-md animate-pulse border border-cyan-400/20" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 rounded-lg border border-cyan-500/20 bg-gradient-to-br from-cyan-500/5 to-purple-500/5 p-4 space-y-4 animate-pulse">
              <div className="w-full h-32 bg-white/5 rounded animate-pulse" />
              <div className="h-4 bg-white/5 rounded animate-pulse w-3/4" />
              <div className="h-3 bg-white/5 rounded animate-pulse w-1/2" />
              <div className="flex gap-2">
                <div className="flex-1 h-6 bg-white/5 rounded animate-pulse" />
                <div className="flex-1 h-6 bg-white/5 rounded animate-pulse" />
                <div className="flex-1 h-6 bg-white/5 rounded animate-pulse" />
              </div>
            </div>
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

        <div className="p-12 text-center space-y-4 rounded-lg border border-red-500/30 bg-gradient-to-br from-red-500/5 to-orange-500/5 backdrop-blur-sm">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Unable to load mechanics</h2>
          <p className="text-white/60">
            We're having trouble fetching the mechanics list right now. Please try again.
          </p>
          <Button 
            onClick={() => window.location.reload()} 
            className="bg-gradient-to-r from-red-500/40 to-orange-500/40 border border-red-400/70 text-red-50 hover:from-red-500/50 hover:to-orange-500/50 hover:border-red-400 hover:shadow-lg hover:shadow-red-500/30"
            data-testid="button-retry"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 pt-6 pb-8 max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
          Mechanic Marketplace
        </h1>
        <p className="text-white/60 text-sm">Find and book trusted mechanics in your area</p>
      </div>

      {/* Filter Bar - Premium Horizontal Glass Morphism */}
      <div 
        className="flex gap-3 items-center p-4 rounded-full border backdrop-blur-xl transition-all duration-300"
        style={{
          background: "rgba(11, 15, 23, 0.5)",
          borderImage: "linear-gradient(135deg, rgba(77, 124, 255, 0.2) 0%, rgba(138, 43, 226, 0.15) 100%) 1",
          boxShadow: "0 0 15px rgba(77, 124, 255, 0.05), inset 0 0 10px rgba(77, 124, 255, 0.02)",
        }}
      >
        
        {/* Main Search Input - Flex to fill with pill shape */}
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan-400/50 pointer-events-none" />
          <Input
            placeholder="Search mechanics, shops, or services…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 h-11 text-sm bg-white/3 border border-cyan-400/20 text-white placeholder:text-white/30 focus:border-cyan-400/50 focus:shadow-lg focus:shadow-cyan-500/10 transition-all rounded-full"
            data-testid="input-search-mechanics"
          />
        </div>

        {/* Location Input - Compact Pill */}
        <Input
          placeholder="City or ZIP"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="h-11 text-sm w-40 bg-white/3 border border-cyan-400/20 text-white placeholder:text-white/30 focus:border-cyan-400/50 focus:shadow-lg focus:shadow-cyan-500/10 transition-all rounded-full"
          data-testid="input-location-filter"
        />

        {/* Rating Filter - Compact Dropdown */}
        <select
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          className="h-11 px-3 text-sm rounded-full bg-white/3 border border-cyan-400/20 text-white focus:border-cyan-400/50 focus:outline-none focus:shadow-lg focus:shadow-cyan-500/10 transition-all"
          data-testid="select-rating-filter"
        >
          {RATING_OPTIONS.map((option) => (
            <option key={option.value} value={option.value} className="bg-[#0A0F1F]">
              {option.label}
            </option>
          ))}
        </select>

        {/* Service Filter Dropdown */}
        <div className="relative">
          <Button
            size="sm"
            className="justify-center gap-2 h-11 px-4 text-sm bg-white/3 border border-cyan-400/20 text-cyan-200 hover:bg-white/5 hover:border-cyan-400/40 hover:shadow-lg hover:shadow-cyan-500/10 transition-all rounded-full"
            onClick={() => setShowServiceDropdown(!showServiceDropdown)}
            data-testid="button-service-filter"
          >
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">
              {selectedServices.length > 0 ? `${selectedServices.length}` : "Services"}
            </span>
          </Button>

          {showServiceDropdown && (
            <div className="absolute top-full mt-2 right-0 z-10 bg-gradient-to-br from-[#0b0f17]/95 to-[#111622]/95 border border-cyan-500/20 rounded-xl p-3 backdrop-blur-xl shadow-xl shadow-cyan-500/5 w-56 space-y-2">
              {SERVICE_OPTIONS.map((service) => (
                <label key={service} className="flex items-center gap-2 cursor-pointer hover:bg-cyan-500/10 p-2 rounded-lg transition-colors">
                  <input
                    type="checkbox"
                    checked={selectedServices.includes(service)}
                    onChange={() => handleServiceToggle(service)}
                    className="rounded border-cyan-400/50"
                    data-testid={`checkbox-service-${service}`}
                  />
                  <span className="text-sm text-white/80">{service}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Create Listing Button - Compact Circular */}
        <Button 
          size="icon"
          onClick={() => navigate("/explore/mechanics/create")} 
          className="h-11 w-11 flex-shrink-0 rounded-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-400/40 text-cyan-100 hover:from-cyan-500/30 hover:to-purple-500/30 hover:border-cyan-400/50 hover:shadow-lg hover:shadow-cyan-500/15 transition-all active:shadow-cyan-500/25"
          data-testid="button-create-listing"
          title="Create a new listing"
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>

      {/* Active Filters Display */}
      {(searchTerm || location || selectedServices.length > 0 || minRating > 0) && (
        <div className="flex gap-2 flex-wrap items-center -mt-2">
          <span className="text-xs text-white/60">Filters:</span>
          {searchTerm && (
            <Badge className="gap-1 bg-gradient-to-r from-cyan-500/30 to-purple-500/30 border border-cyan-400/50 text-cyan-200" data-testid="badge-search-filter">
              Search: {searchTerm}
              <button onClick={() => setSearchTerm("")} className="ml-1 hover:text-cyan-50 transition-colors">✕</button>
            </Badge>
          )}
          {location && (
            <Badge className="gap-1 bg-gradient-to-r from-cyan-500/30 to-purple-500/30 border border-cyan-400/50 text-cyan-200" data-testid="badge-location-filter">
              Location: {location}
              <button onClick={() => setLocation("")} className="ml-1 hover:text-cyan-50 transition-colors">✕</button>
            </Badge>
          )}
          {minRating > 0 && (
            <Badge className="gap-1 bg-gradient-to-r from-cyan-500/30 to-purple-500/30 border border-cyan-400/50 text-cyan-200" data-testid="badge-rating-filter">
              {minRating}★+
              <button onClick={() => setMinRating(0)} className="ml-1 hover:text-cyan-50 transition-colors">✕</button>
            </Badge>
          )}
          {selectedServices.length > 0 && (
            <Badge className="gap-1 bg-gradient-to-r from-cyan-500/30 to-purple-500/30 border border-cyan-400/50 text-cyan-200" data-testid="badge-services-filter">
              {selectedServices.length} services
              <button onClick={() => setSelectedServices([])} className="ml-1 hover:text-cyan-50 transition-colors">✕</button>
            </Badge>
          )}
        </div>
      )}

      {/* Empty State */}
      {filteredMechanics.length === 0 ? (
        <div className="p-12 text-center space-y-6 rounded-lg border border-cyan-500/30 bg-gradient-to-br from-cyan-500/5 via-purple-500/5 to-transparent backdrop-blur-sm">
          <div className="flex justify-center">
            <div className="p-4 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-full border border-cyan-400/30">
              <Wrench className="h-12 w-12 text-cyan-400" />
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">No mechanics found</h2>
            <p className="text-white/60 max-w-sm mx-auto">
              {allMechanics.length === 0
                ? "No mechanics have created listings yet. Be the first!"
                : "Try adjusting your search filters to find more mechanics."}
            </p>
          </div>
          <Button
            onClick={() => navigate("/explore/mechanics/create")}
            size="lg"
            className="bg-gradient-to-r from-cyan-500/40 to-purple-500/40 border border-cyan-400/70 text-cyan-50 hover:from-cyan-500/50 hover:to-purple-500/50 hover:border-cyan-400 hover:shadow-lg hover:shadow-cyan-500/30"
            data-testid="button-create-first-listing"
          >
            Create a Listing
          </Button>
        </div>
      ) : (
        <>
          {/* Results Count */}
          <div className="text-xs text-white/60">
            Showing <span className="text-cyan-400 font-semibold">{filteredMechanics.length}</span> of <span className="text-cyan-400 font-semibold">{allMechanics.length}</span> mechanics
          </div>

          {/* Grid - Premium 3-Column Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMechanics.map((mechanic: Mechanics) => (
              <div 
                key={mechanic.id} 
                onClick={() => {
                  apiRequest("POST", `/api/mechanics/${mechanic.id}/track-view`, {}).catch(() => {});
                }}
              >
                <MechanicCard mechanic={mechanic} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
