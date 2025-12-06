import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car, Plus, MapPin, Gauge, AlertCircle, Store, ChevronDown } from "lucide-react";
import { lazy } from "react";

const CarSellerDashboard = lazy(() => import("@/pages/car-seller-dashboard"));

type MarketplaceTab = "used" | "new" | "seller";

interface CarListing {
  id: string;
  year: number;
  make: string;
  model: string;
  trim?: string;
  price: number;
  mileage: number;
  city: string;
  state: string;
  condition: string;
  bodyType: string;
  transmission?: string;
  drivetrain?: string;
  fuelType?: string;
  color?: string;
  photos?: string[];
  negotiable?: boolean;
}

export default function ExploreCarFinder() {
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<MarketplaceTab>("used");
  
  // Filter states
  const [selectedMake, setSelectedMake] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [priceRange, setPriceRange] = useState([0, 500000]);
  const [selectedYears, setSelectedYears] = useState<string[]>([]);
  const [selectedBodyTypes, setSelectedBodyTypes] = useState<string[]>([]);
  const [selectedMileage, setSelectedMileage] = useState<string[]>([]);
  const [selectedFuelTypes, setSelectedFuelTypes] = useState<string[]>([]);
  const [selectedTransmissions, setSelectedTransmissions] = useState<string[]>([]);
  const [location, setLocation] = useState("");

  // Fetch listings
  const { data: allListings = [], isLoading: listingsLoading } = useQuery({
    queryKey: ["/api/car-listings"],
    queryFn: async () => {
      const res = await fetch("/api/car-listings");
      if (!res.ok) throw new Error("Failed to fetch listings");
      return res.json();
    },
  });

  // Derive filters from listings (DYNAMIC)
  const { makes, modelsByMake, bodyTypes, years, fuelTypes, transmissions } = useMemo(() => {
    const makes = Array.from(new Set(allListings.map((c: CarListing) => c.make))).sort() as string[];
    const bodyTypes = Array.from(new Set(allListings.map((c: CarListing) => c.bodyType))).sort() as string[];
    const years = (Array.from(new Set(allListings.map((c: CarListing) => c.year))) as number[])
      .sort((a, b) => b - a);
    const fuelTypes = Array.from(new Set(allListings.map((c: CarListing) => c.fuelType).filter(Boolean))).sort() as string[];
    const transmissions = Array.from(new Set(allListings.map((c: CarListing) => c.transmission).filter(Boolean))).sort() as string[];

    const modelsByMake: { [key: string]: string[] } = {};
    makes.forEach((make: string) => {
      modelsByMake[make] = Array.from(
        new Set(allListings.filter((c: CarListing) => c.make === make).map((c: CarListing) => c.model))
      ).sort() as string[];
    });

    return { makes, modelsByMake, bodyTypes, years, fuelTypes, transmissions };
  }, [allListings]);

  const availableModels = selectedMake && modelsByMake[selectedMake] ? modelsByMake[selectedMake] : [];

  // FILTER LOGIC
  const filteredCars = useMemo(() => {
    return allListings.filter((car: CarListing) => {
      if (selectedMake && car.make !== selectedMake) return false;
      if (selectedModel && car.model !== selectedModel) return false;
      if (car.price < priceRange[0] || car.price > priceRange[1]) return false;

      if (selectedYears.length > 0) {
        const yearInRange = selectedYears.some(range => {
          if (range === "2015–2018") return car.year >= 2015 && car.year <= 2018;
          if (range === "2019–2021") return car.year >= 2019 && car.year <= 2021;
          if (range === "2022+") return car.year >= 2022;
          return false;
        });
        if (!yearInRange) return false;
      }

      if (selectedBodyTypes.length > 0 && !selectedBodyTypes.includes(car.bodyType)) return false;

      if (selectedMileage.length > 0) {
        const mileageInRange = selectedMileage.some(range => {
          if (range === "<50k") return car.mileage < 50000;
          if (range === "50–100k") return car.mileage >= 50000 && car.mileage <= 100000;
          if (range === "100k+") return car.mileage > 100000;
          return false;
        });
        if (!mileageInRange) return false;
      }

      if (selectedFuelTypes.length > 0 && !selectedFuelTypes.includes(car.fuelType || "")) return false;
      if (selectedTransmissions.length > 0 && !selectedTransmissions.includes(car.transmission || "")) return false;
      if (location && !`${car.city}, ${car.state}`.toLowerCase().includes(location.toLowerCase())) return false;

      return true;
    });
  }, [allListings, selectedMake, selectedModel, priceRange, selectedYears, selectedBodyTypes, selectedMileage, selectedFuelTypes, selectedTransmissions, location]);

  // Count active filters
  const activeFilterCount = [
    selectedMake ? 1 : 0,
    selectedModel ? 1 : 0,
    selectedYears.length > 0 ? 1 : 0,
    selectedBodyTypes.length > 0 ? 1 : 0,
    selectedMileage.length > 0 ? 1 : 0,
    selectedFuelTypes.length > 0 ? 1 : 0,
    selectedTransmissions.length > 0 ? 1 : 0,
    location ? 1 : 0,
    priceRange[0] > 0 || priceRange[1] < 500000 ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const toggleFilter = (item: string, current: string[], setter: (v: string[]) => void) => {
    setter(current.includes(item) ? current.filter(i => i !== item) : [...current, item]);
  };

  const resetFilters = () => {
    setSelectedMake("");
    setSelectedModel("");
    setPriceRange([0, 500000]);
    setSelectedYears([]);
    setSelectedBodyTypes([]);
    setSelectedMileage([]);
    setSelectedFuelTypes([]);
    setSelectedTransmissions([]);
    setLocation("");
  };

  if (activeTab === "seller" && isAuthenticated) {
    return <CarSellerDashboard />;
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D]" style={{
      background: "radial-gradient(ellipse at center, #0D0D0D 0%, #080808 100%)",
      backgroundAttachment: "fixed"
    }}>
      {/* Header */}
      <div className="sticky top-0 z-40" style={{
        background: "rgba(255, 255, 255, 0.03)",
        backdropFilter: "blur(25px)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.06)"
      }}>
        <div className="max-w-full px-8 py-6">
          <h1 className="text-4xl font-light text-white mb-1" style={{ letterSpacing: "0.02em" }}>
            Car Finder
          </h1>
          <p className="text-sm text-white/60 font-light">Discover and compare vehicles</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="sticky top-[88px] z-40" style={{
        background: "rgba(255, 255, 255, 0.02)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.05)"
      }}>
        <div className="max-w-full px-8 flex gap-12">
          {["used", "new", ...(isAuthenticated ? ["seller"] : [])].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as MarketplaceTab)}
              className="py-4 font-light text-sm transition-all relative"
              style={{
                color: activeTab === tab ? "#FFFFFF" : "rgba(255, 255, 255, 0.4)",
                borderBottom: activeTab === tab ? "1px solid rgba(255, 255, 255, 0.3)" : "1px solid transparent"
              }}
              data-testid={`button-${tab}-tab`}
            >
              {tab === "used" && "Used Cars"}
              {tab === "new" && "New Cars"}
              {tab === "seller" && <><Store className="inline h-4 w-4 mr-2" />Seller</>}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content - Two Column Layout */}
      <div className="flex h-[calc(100vh-176px)] relative z-0">
        {/* LEFT PANEL - Single Glass Filter Panel */}
        <div className="w-80 overflow-y-auto p-8" style={{
          borderRight: "1px solid rgba(255, 255, 255, 0.05)"
        }}>
          {/* Unified Filter Container */}
          <div style={{
            background: "rgba(255, 255, 255, 0.04)",
            backdropFilter: "blur(24px)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "22px",
            padding: "28px"
          }} className="space-y-8">
            {/* Filter Header */}
            <div>
              <h2 className="text-xl font-light text-white mb-1">Filters</h2>
              <p className="text-sm text-white/50 font-light">{activeFilterCount} active</p>
            </div>

            {/* Vehicle Basics Section */}
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-light text-white mb-3">Make & Model</h3>
                <div className="space-y-3">
                  <select
                    value={selectedMake}
                    onChange={(e) => {
                      setSelectedMake(e.target.value);
                      setSelectedModel("");
                    }}
                    className="w-full px-4 py-3 bg-white/8 border border-white/10 rounded-lg text-white text-sm font-light focus:outline-none transition-all"
                    data-testid="select-filter-make"
                  >
                    <option value="">All Makes</option>
                    {makes.map(make => (
                      <option key={make} value={make}>{make}</option>
                    ))}
                  </select>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    disabled={!selectedMake}
                    className="w-full px-4 py-3 bg-white/8 border border-white/10 rounded-lg text-white text-sm font-light focus:outline-none transition-all disabled:opacity-50"
                    data-testid="select-filter-model"
                  >
                    <option value="">All Models</option>
                    {availableModels.map(model => (
                      <option key={model} value={model}>{model}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Year Selection */}
            <div className="space-y-3">
              <h3 className="text-sm font-light text-white">Year</h3>
              <div className="flex flex-col gap-2">
                {["2015–2018", "2019–2021", "2022+"].map(year => (
                  <button
                    key={year}
                    onClick={() => toggleFilter(year, selectedYears, setSelectedYears)}
                    className="px-4 py-2.5 rounded-lg text-sm font-light transition-all text-left"
                    style={{
                      background: selectedYears.includes(year) ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.06)",
                      border: selectedYears.includes(year) ? "1px solid rgba(255, 255, 255, 0.2)" : "1px solid rgba(255, 255, 255, 0.1)",
                      color: selectedYears.includes(year) ? "#FFFFFF" : "rgba(255, 255, 255, 0.7)"
                    }}
                    data-testid={`button-filter-year-${year}`}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </div>

            {/* Mileage Selection */}
            <div className="space-y-3">
              <h3 className="text-sm font-light text-white">Mileage</h3>
              <div className="flex flex-col gap-2">
                {["<50k", "50–100k", "100k+"].map(m => (
                  <button
                    key={m}
                    onClick={() => toggleFilter(m, selectedMileage, setSelectedMileage)}
                    className="px-4 py-2.5 rounded-lg text-sm font-light transition-all text-left"
                    style={{
                      background: selectedMileage.includes(m) ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.06)",
                      border: selectedMileage.includes(m) ? "1px solid rgba(255, 255, 255, 0.2)" : "1px solid rgba(255, 255, 255, 0.1)",
                      color: selectedMileage.includes(m) ? "#FFFFFF" : "rgba(255, 255, 255, 0.7)"
                    }}
                    data-testid={`button-filter-mileage-${m}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Body Type Selection */}
            <div className="space-y-3">
              <h3 className="text-sm font-light text-white">Body Type</h3>
              <div className="flex flex-col gap-2">
                {bodyTypes.map(type => (
                  <button
                    key={type}
                    onClick={() => toggleFilter(type, selectedBodyTypes, setSelectedBodyTypes)}
                    className="px-4 py-2.5 rounded-lg text-sm font-light transition-all text-left"
                    style={{
                      background: selectedBodyTypes.includes(type) ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.06)",
                      border: selectedBodyTypes.includes(type) ? "1px solid rgba(255, 255, 255, 0.2)" : "1px solid rgba(255, 255, 255, 0.1)",
                      color: selectedBodyTypes.includes(type) ? "#FFFFFF" : "rgba(255, 255, 255, 0.7)"
                    }}
                    data-testid={`button-filter-type-${type}`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Fuel Type Selection */}
            {fuelTypes.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-light text-white">Fuel Type</h3>
                <div className="flex flex-col gap-2">
                  {fuelTypes.map(fuel => (
                    <button
                      key={fuel}
                      onClick={() => toggleFilter(fuel, selectedFuelTypes, setSelectedFuelTypes)}
                      className="px-4 py-2.5 rounded-lg text-sm font-light transition-all text-left"
                      style={{
                        background: selectedFuelTypes.includes(fuel) ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.06)",
                        border: selectedFuelTypes.includes(fuel) ? "1px solid rgba(255, 255, 255, 0.2)" : "1px solid rgba(255, 255, 255, 0.1)",
                        color: selectedFuelTypes.includes(fuel) ? "#FFFFFF" : "rgba(255, 255, 255, 0.7)"
                      }}
                      data-testid={`button-filter-fuel-${fuel}`}
                    >
                      {fuel}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Transmission Selection */}
            {transmissions.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-light text-white">Transmission</h3>
                <div className="flex flex-col gap-2">
                  {transmissions.map(trans => (
                    <button
                      key={trans}
                      onClick={() => toggleFilter(trans, selectedTransmissions, setSelectedTransmissions)}
                      className="px-4 py-2.5 rounded-lg text-sm font-light transition-all text-left"
                      style={{
                        background: selectedTransmissions.includes(trans) ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.06)",
                        border: selectedTransmissions.includes(trans) ? "1px solid rgba(255, 255, 255, 0.2)" : "1px solid rgba(255, 255, 255, 0.1)",
                        color: selectedTransmissions.includes(trans) ? "#FFFFFF" : "rgba(255, 255, 255, 0.7)"
                      }}
                      data-testid={`button-filter-transmission-${trans}`}
                    >
                      {trans}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Price Range */}
            <div className="space-y-3">
              <h3 className="text-sm font-light text-white">Price Range</h3>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  value={priceRange[0]}
                  onChange={(e) => setPriceRange([Math.min(Number(e.target.value), priceRange[1]), priceRange[1]])}
                  className="flex-1 px-3 py-2 bg-white/8 border border-white/10 rounded-lg text-white text-xs font-light focus:outline-none"
                  placeholder="Min"
                  data-testid="input-price-min"
                />
                <input
                  type="number"
                  max="500000"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], Math.max(Number(e.target.value), priceRange[0])])}
                  className="flex-1 px-3 py-2 bg-white/8 border border-white/10 rounded-lg text-white text-xs font-light focus:outline-none"
                  placeholder="Max"
                  data-testid="input-price-max"
                />
              </div>
              <p className="text-xs text-white/50 font-light">${priceRange[0].toLocaleString()} – ${priceRange[1].toLocaleString()}</p>
            </div>

            {/* Location */}
            <div className="space-y-3">
              <h3 className="text-sm font-light text-white">Location</h3>
              <input
                type="text"
                placeholder="City, State..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-3 bg-white/8 border border-white/10 rounded-lg text-white text-sm font-light focus:outline-none transition-all placeholder:text-white/40"
                data-testid="input-location"
              />
            </div>

            {/* Reset Button */}
            {activeFilterCount > 0 && (
              <button
                onClick={resetFilters}
                className="w-full px-4 py-3 text-sm font-light text-white rounded-lg transition-all"
                style={{
                  background: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(255, 255, 255, 0.12)"
                }}
                data-testid="button-reset-filters"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* RIGHT PANEL - Results Grid */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="space-y-8">
            {/* Header Row */}
            <div className="flex items-center justify-between gap-8">
              <div>
                <h2 className="text-4xl font-light text-white">
                  {filteredCars.length}
                </h2>
                <p className="text-sm text-white/60 font-light mt-2">
                  {filteredCars.length === 1 ? "Vehicle" : "Vehicles"} {activeTab === "used" ? "Available" : "Found"}
                </p>
              </div>
              <button
                onClick={() => navigate("/marketplace/list-car")}
                className="px-6 py-3 font-light text-sm text-white rounded-full transition-all flex items-center gap-2"
                style={{
                  background: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(255, 255, 255, 0.15)"
                }}
                data-testid="button-list-car"
              >
                <Plus className="h-4 w-4" />
                {activeTab === "used" ? "List Car" : "Contact"}
              </button>
            </div>

            {/* Results Grid */}
            {listingsLoading ? (
              <div className="text-center py-20">
                <p className="text-white/60 font-light">Loading vehicles...</p>
              </div>
            ) : filteredCars.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredCars.map((car: CarListing) => (
                  <div
                    key={car.id}
                    onClick={() => navigate(`/car/${car.id}`)}
                    className="cursor-pointer group rounded-xl overflow-hidden flex flex-col h-full transition-all"
                    style={{
                      background: "rgba(255, 255, 255, 0.03)",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      backdropFilter: "blur(20px)"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.15)";
                      e.currentTarget.style.boxShadow = "0 0 30px rgba(255, 255, 255, 0.1)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.03)";
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                    data-testid={`card-car-${car.id}`}
                  >
                    {/* Image - Fixed Height */}
                    <div className="w-full h-48 bg-white/5 flex items-center justify-center overflow-hidden relative flex-shrink-0">
                      {car.photos?.[0] ? (
                        <img src={car.photos[0]} alt={`${car.year} ${car.make} ${car.model}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <Car className="h-24 w-24 text-white/10" />
                      )}
                    </div>

                    {/* Content - Flex Grow */}
                    <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                      {/* Title */}
                      <div>
                        <h3 className="font-light text-white group-hover:text-white/90 transition-colors line-clamp-2 text-base">
                          {car.year} {car.make} {car.model}
                        </h3>
                        {car.trim && <p className="text-xs text-white/40 mt-1 font-light">{car.trim}</p>}
                      </div>

                      {/* Details */}
                      <div className="space-y-2 text-xs text-white/50 font-light">
                        <div className="flex items-center gap-2">
                          <Gauge className="h-3 w-3 text-white/40 flex-shrink-0" />
                          <span>{car.mileage.toLocaleString()} miles</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-white/40 flex-shrink-0" />
                          <span className="truncate">{car.city}, {car.state}</span>
                        </div>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 pt-2">
                        <span className="px-3 py-1 text-xs bg-white/8 text-white rounded-full border border-white/10 font-light">
                          {car.condition}
                        </span>
                        {car.fuelType && (
                          <span className="px-3 py-1 text-xs bg-white/8 text-white rounded-full border border-white/10 font-light">
                            {car.fuelType}
                          </span>
                        )}
                        {car.bodyType && (
                          <span className="px-3 py-1 text-xs bg-white/8 text-white rounded-full border border-white/10 font-light">
                            {car.bodyType}
                          </span>
                        )}
                      </div>

                      {/* Price - Bottom Section */}
                      <div className="pt-4" style={{
                        borderTop: "1px solid rgba(255, 255, 255, 0.1)"
                      }}>
                        <div className="text-2xl font-light text-white">
                          ${(car.price / 100).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-32 rounded-xl" style={{
                background: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                backdropFilter: "blur(20px)"
              }}>
                <div className="inline-block mb-4 p-4 rounded-full" style={{
                  background: "rgba(255, 255, 255, 0.06)"
                }}>
                  <AlertCircle className="h-8 w-8 text-white/30" strokeWidth={1.5} />
                </div>
                <p className="text-white/80 text-lg font-light">No vehicles match your filters</p>
                <p className="text-white/50 text-sm mt-2 font-light">Try adjusting your search criteria</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
