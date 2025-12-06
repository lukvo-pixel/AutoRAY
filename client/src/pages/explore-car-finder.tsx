import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car, Plus, MapPin, Gauge, AlertCircle, Store } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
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
    const makes = Array.from(new Set(allListings.map((c: CarListing) => c.make))).sort();
    const bodyTypes = Array.from(new Set(allListings.map((c: CarListing) => c.bodyType))).sort();
    const years = Array.from(new Set(allListings.map((c: CarListing) => c.year)))
      .sort((a, b) => b - a);
    const fuelTypes = Array.from(new Set(allListings.map((c: CarListing) => c.fuelType).filter(Boolean))).sort();
    const transmissions = Array.from(new Set(allListings.map((c: CarListing) => c.transmission).filter(Boolean))).sort();

    const modelsByMake: { [key: string]: string[] } = {};
    makes.forEach(make => {
      modelsByMake[make] = Array.from(
        new Set(allListings.filter((c: CarListing) => c.make === make).map(c => c.model))
      ).sort();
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
    <div className="min-h-screen" style={{
      background: "linear-gradient(135deg, #0f0f1e 0%, #1a0a2e 50%, #16213e 100%)",
      backgroundAttachment: "fixed"
    }}>
      {/* Subtle noise texture overlay */}
      <div className="fixed inset-0 opacity-20 pointer-events-none" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.1'/%3E%3C/svg%3E")`,
        backgroundSize: "100px 100px"
      }} />

      {/* Header */}
      <div className="sticky top-0 z-40 glass-blur" style={{
        background: "rgba(15, 15, 30, 0.4)",
        backdropFilter: "blur(40px)",
        borderBottom: "1px solid rgba(0, 229, 255, 0.2)"
      }}>
        <div className="max-w-full px-6 py-4">
          <h1 className="text-4xl font-thin bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent mb-2"
              style={{ letterSpacing: "0.05em" }}>
            Car Finder
          </h1>
          <p className="text-sm text-slate-300">Discover premium vehicles with advanced filtering</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="sticky top-[76px] z-40" style={{
        background: "rgba(15, 15, 30, 0.3)",
        backdropFilter: "blur(30px)",
        borderBottom: "1px solid rgba(0, 229, 255, 0.15)"
      }}>
        <div className="max-w-full px-6 flex gap-8">
          {["used", "new", ...(isAuthenticated ? ["seller"] : [])].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as MarketplaceTab)}
              className={`px-2 py-4 font-light text-sm transition-all relative ${
                activeTab === tab
                  ? "text-cyan-300"
                  : "text-slate-400 hover:text-slate-300"
              }`}
              style={{
                borderBottom: activeTab === tab ? "2px solid #00e5ff" : "2px solid transparent"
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
      <div className="flex h-[calc(100vh-160px)] relative z-0">
        {/* LEFT PANEL - Fixed Width Filter */}
        <div className="w-[320px] border-r overflow-y-auto" style={{
          borderColor: "rgba(0, 229, 255, 0.15)",
          scrollbarWidth: "thin"
        }}>
          <div className="p-6 space-y-6">
            {/* Filter Header */}
            <div className="space-y-2 pb-4" style={{
              borderBottom: "1px solid rgba(0, 229, 255, 0.15)"
            }}>
              <h2 className="text-lg font-light text-cyan-300">Filters</h2>
              <p className="text-xs text-slate-400">{activeFilterCount} active</p>
            </div>

            {/* Collapsible Filter Groups */}
            <Accordion type="single" collapsible defaultValue="vehicle-basics" className="w-full space-y-3">
              {/* Vehicle Basics */}
              <AccordionItem value="vehicle-basics" className="glass-container" style={{
                background: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(0, 229, 255, 0.15)"
              }}>
                <AccordionTrigger className="px-4 py-3 hover:bg-white/5 transition-colors">
                  <span className="text-sm font-light text-cyan-300">Vehicle Basics</span>
                </AccordionTrigger>
                <AccordionContent className="px-4 py-4 space-y-4" style={{
                  borderTop: "1px solid rgba(0, 229, 255, 0.1)"
                }}>
                  {/* Make */}
                  <div className="space-y-2">
                    <label className="block text-xs font-light text-cyan-300/80 uppercase tracking-wider">Make</label>
                    <select
                      value={selectedMake}
                      onChange={(e) => {
                        setSelectedMake(e.target.value);
                        setSelectedModel("");
                      }}
                      className="w-full px-3 py-2 text-white text-sm rounded-md focus:outline-none transition-all"
                      style={{
                        background: "rgba(30, 30, 50, 0.8)",
                        border: "1px solid rgba(0, 229, 255, 0.2)",
                        backdropFilter: "blur(10px)"
                      }}
                      data-testid="select-filter-make"
                    >
                      <option value="">All Makes</option>
                      {makes.map(make => (
                        <option key={make} value={make}>{make}</option>
                      ))}
                    </select>
                  </div>

                  {/* Model */}
                  <div className="space-y-2">
                    <label className="block text-xs font-light text-cyan-300/80 uppercase tracking-wider">Model</label>
                    <select
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      disabled={!selectedMake}
                      className="w-full px-3 py-2 text-white text-sm rounded-md focus:outline-none transition-all disabled:opacity-50"
                      style={{
                        background: "rgba(30, 30, 50, 0.8)",
                        border: "1px solid rgba(0, 229, 255, 0.2)",
                        backdropFilter: "blur(10px)"
                      }}
                      data-testid="select-filter-model"
                    >
                      <option value="">All Models</option>
                      {availableModels.map(model => (
                        <option key={model} value={model}>{model}</option>
                      ))}
                    </select>
                  </div>

                  {/* Year */}
                  <div className="space-y-2">
                    <label className="block text-xs font-light text-cyan-300/80 uppercase tracking-wider">Year</label>
                    <div className="space-y-2">
                      {["2015–2018", "2019–2021", "2022+"].map(year => (
                        <button
                          key={year}
                          onClick={() => toggleFilter(year, selectedYears, setSelectedYears)}
                          className="w-full text-left px-3 py-2 text-xs rounded-md transition-all font-light"
                          style={{
                            background: selectedYears.includes(year) ? "rgba(0, 229, 255, 0.25)" : "rgba(30, 30, 50, 0.5)",
                            border: `1px solid ${selectedYears.includes(year) ? "rgba(0, 229, 255, 0.6)" : "rgba(0, 229, 255, 0.15)"}`,
                            color: selectedYears.includes(year) ? "#00e5ff" : "#94a3b8"
                          }}
                          data-testid={`button-filter-year-${year}`}
                        >
                          {year}
                        </button>
                      ))}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Condition & Specs */}
              <AccordionItem value="condition-specs" className="glass-container" style={{
                background: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(0, 229, 255, 0.15)"
              }}>
                <AccordionTrigger className="px-4 py-3 hover:bg-white/5 transition-colors">
                  <span className="text-sm font-light text-cyan-300">Condition & Specs</span>
                </AccordionTrigger>
                <AccordionContent className="px-4 py-4 space-y-4" style={{
                  borderTop: "1px solid rgba(0, 229, 255, 0.1)"
                }}>
                  {/* Mileage */}
                  <div className="space-y-2">
                    <label className="block text-xs font-light text-cyan-300/80 uppercase tracking-wider">Mileage</label>
                    <div className="space-y-2">
                      {["<50k", "50–100k", "100k+"].map(m => (
                        <button
                          key={m}
                          onClick={() => toggleFilter(m, selectedMileage, setSelectedMileage)}
                          className="w-full text-left px-3 py-2 text-xs rounded-md transition-all font-light"
                          style={{
                            background: selectedMileage.includes(m) ? "rgba(0, 229, 255, 0.25)" : "rgba(30, 30, 50, 0.5)",
                            border: `1px solid ${selectedMileage.includes(m) ? "rgba(0, 229, 255, 0.6)" : "rgba(0, 229, 255, 0.15)"}`,
                            color: selectedMileage.includes(m) ? "#00e5ff" : "#94a3b8"
                          }}
                          data-testid={`button-filter-mileage-${m}`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Fuel Type */}
                  {fuelTypes.length > 0 && (
                    <div className="space-y-2">
                      <label className="block text-xs font-light text-cyan-300/80 uppercase tracking-wider">Fuel Type</label>
                      <div className="space-y-2">
                        {fuelTypes.map(fuel => (
                          <button
                            key={fuel}
                            onClick={() => toggleFilter(fuel, selectedFuelTypes, setSelectedFuelTypes)}
                            className="w-full text-left px-3 py-2 text-xs rounded-md transition-all font-light"
                            style={{
                              background: selectedFuelTypes.includes(fuel) ? "rgba(0, 229, 255, 0.25)" : "rgba(30, 30, 50, 0.5)",
                              border: `1px solid ${selectedFuelTypes.includes(fuel) ? "rgba(0, 229, 255, 0.6)" : "rgba(0, 229, 255, 0.15)"}`,
                              color: selectedFuelTypes.includes(fuel) ? "#00e5ff" : "#94a3b8"
                            }}
                            data-testid={`button-filter-fuel-${fuel}`}
                          >
                            {fuel}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Transmission */}
                  {transmissions.length > 0 && (
                    <div className="space-y-2">
                      <label className="block text-xs font-light text-cyan-300/80 uppercase tracking-wider">Transmission</label>
                      <div className="space-y-2">
                        {transmissions.map(trans => (
                          <button
                            key={trans}
                            onClick={() => toggleFilter(trans, selectedTransmissions, setSelectedTransmissions)}
                            className="w-full text-left px-3 py-2 text-xs rounded-md transition-all font-light"
                            style={{
                              background: selectedTransmissions.includes(trans) ? "rgba(0, 229, 255, 0.25)" : "rgba(30, 30, 50, 0.5)",
                              border: `1px solid ${selectedTransmissions.includes(trans) ? "rgba(0, 229, 255, 0.6)" : "rgba(0, 229, 255, 0.15)"}`,
                              color: selectedTransmissions.includes(trans) ? "#00e5ff" : "#94a3b8"
                            }}
                            data-testid={`button-filter-transmission-${trans}`}
                          >
                            {trans}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </AccordionContent>
              </AccordionItem>

              {/* Body Type */}
              <AccordionItem value="body-type" className="glass-container" style={{
                background: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(0, 229, 255, 0.15)"
              }}>
                <AccordionTrigger className="px-4 py-3 hover:bg-white/5 transition-colors">
                  <span className="text-sm font-light text-cyan-300">Body Type</span>
                </AccordionTrigger>
                <AccordionContent className="px-4 py-4 space-y-2" style={{
                  borderTop: "1px solid rgba(0, 229, 255, 0.1)"
                }}>
                  {bodyTypes.map(type => (
                    <button
                      key={type}
                      onClick={() => toggleFilter(type, selectedBodyTypes, setSelectedBodyTypes)}
                      className="w-full text-left px-3 py-2 text-xs rounded-md transition-all font-light"
                      style={{
                        background: selectedBodyTypes.includes(type) ? "rgba(0, 229, 255, 0.25)" : "rgba(30, 30, 50, 0.5)",
                        border: `1px solid ${selectedBodyTypes.includes(type) ? "rgba(0, 229, 255, 0.6)" : "rgba(0, 229, 255, 0.15)"}`,
                        color: selectedBodyTypes.includes(type) ? "#00e5ff" : "#94a3b8"
                      }}
                      data-testid={`button-filter-type-${type}`}
                    >
                      {type}
                    </button>
                  ))}
                </AccordionContent>
              </AccordionItem>

              {/* Price Range */}
              <AccordionItem value="price-range" className="glass-container" style={{
                background: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(0, 229, 255, 0.15)"
              }}>
                <AccordionTrigger className="px-4 py-3 hover:bg-white/5 transition-colors">
                  <span className="text-sm font-light text-cyan-300">Price Range</span>
                </AccordionTrigger>
                <AccordionContent className="px-4 py-4 space-y-3" style={{
                  borderTop: "1px solid rgba(0, 229, 255, 0.1)"
                }}>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([Math.min(Number(e.target.value), priceRange[1]), priceRange[1]])}
                      className="flex-1 px-2 py-2 text-xs text-white rounded-md focus:outline-none"
                      style={{
                        background: "rgba(30, 30, 50, 0.8)",
                        border: "1px solid rgba(0, 229, 255, 0.2)",
                        backdropFilter: "blur(10px)"
                      }}
                      placeholder="Min"
                      data-testid="input-price-min"
                    />
                    <input
                      type="number"
                      max="500000"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], Math.max(Number(e.target.value), priceRange[0])])}
                      className="flex-1 px-2 py-2 text-xs text-white rounded-md focus:outline-none"
                      style={{
                        background: "rgba(30, 30, 50, 0.8)",
                        border: "1px solid rgba(0, 229, 255, 0.2)",
                        backdropFilter: "blur(10px)"
                      }}
                      placeholder="Max"
                      data-testid="input-price-max"
                    />
                  </div>
                  <p className="text-xs text-cyan-300/70">${priceRange[0].toLocaleString()} – ${priceRange[1].toLocaleString()}</p>
                </AccordionContent>
              </AccordionItem>

              {/* Location */}
              <AccordionItem value="location" className="glass-container" style={{
                background: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(0, 229, 255, 0.15)"
              }}>
                <AccordionTrigger className="px-4 py-3 hover:bg-white/5 transition-colors">
                  <span className="text-sm font-light text-cyan-300">Location</span>
                </AccordionTrigger>
                <AccordionContent className="px-4 py-4 space-y-2" style={{
                  borderTop: "1px solid rgba(0, 229, 255, 0.1)"
                }}>
                  <input
                    type="text"
                    placeholder="City, State..."
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 text-white text-sm rounded-md focus:outline-none"
                    style={{
                      background: "rgba(30, 30, 50, 0.8)",
                      border: "1px solid rgba(0, 229, 255, 0.2)",
                      backdropFilter: "blur(10px)"
                    }}
                    data-testid="input-location"
                  />
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* Reset Button */}
            {activeFilterCount > 0 && (
              <button
                onClick={resetFilters}
                className="w-full px-4 py-2.5 text-sm font-light text-cyan-300 rounded-md transition-all"
                style={{
                  background: "rgba(0, 229, 255, 0.15)",
                  border: "1px solid rgba(0, 229, 255, 0.3)"
                }}
                data-testid="button-reset-filters"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* RIGHT PANEL - Results Grid */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-8 space-y-8">
            {/* Header Row */}
            <div className="flex items-center justify-between gap-6">
              <div>
                <h2 className="text-3xl font-light text-white">
                  {filteredCars.length} {filteredCars.length === 1 ? "Vehicle" : "Vehicles"}
                </h2>
                <p className="text-sm text-slate-300 mt-2">
                  {activeTab === "used" ? "Browse premium used vehicles" : "Discover new vehicles"}
                </p>
              </div>
              <Button
                onClick={() => navigate("/marketplace/list-car")}
                className="gap-2 whitespace-nowrap font-light"
                style={{
                  background: "linear-gradient(135deg, rgba(0, 229, 255, 0.3) 0%, rgba(59, 130, 246, 0.3) 100%)",
                  border: "1px solid rgba(0, 229, 255, 0.5)",
                  color: "#00e5ff"
                }}
                data-testid="button-list-car"
              >
                <Plus className="h-4 w-4" />
                {activeTab === "used" ? "List Car" : "Contact"}
              </Button>
            </div>

            {/* Results Grid */}
            {listingsLoading ? (
              <div className="text-center py-16">
                <p className="text-slate-300 font-light">Loading vehicles...</p>
              </div>
            ) : filteredCars.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredCars.map(car => (
                  <div
                    key={car.id}
                    onClick={() => navigate(`/car/${car.id}`)}
                    className="glass-card-hover cursor-pointer group rounded-2xl overflow-hidden flex flex-col h-full"
                    style={{
                      background: "rgba(30, 30, 50, 0.4)",
                      border: "1px solid rgba(0, 229, 255, 0.2)",
                      backdropFilter: "blur(20px)"
                    }}
                    data-testid={`card-car-${car.id}`}
                  >
                    {/* Image - Fixed Height */}
                    <div className="w-full h-48 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 flex items-center justify-center overflow-hidden relative flex-shrink-0">
                      {car.photos?.[0] ? (
                        <img src={car.photos[0]} alt={`${car.year} ${car.make} ${car.model}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <Car className="h-24 w-24 text-cyan-500/20" />
                      )}
                    </div>

                    {/* Content - Flex Grow */}
                    <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                      {/* Title */}
                      <div>
                        <h3 className="font-light text-white group-hover:text-cyan-300 transition-colors line-clamp-2 text-base">
                          {car.year} {car.make} {car.model}
                        </h3>
                        {car.trim && <p className="text-xs text-slate-400 mt-1 font-light">{car.trim}</p>}
                      </div>

                      {/* Details */}
                      <div className="space-y-2 text-xs text-slate-400 font-light">
                        <div className="flex items-center gap-2">
                          <Gauge className="h-3 w-3 text-cyan-400/60 flex-shrink-0" />
                          <span>{car.mileage.toLocaleString()} miles</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-cyan-400/60 flex-shrink-0" />
                          <span className="truncate">{car.city}, {car.state}</span>
                        </div>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 pt-2">
                        <span className="px-2 py-1 text-xs bg-cyan-500/20 text-cyan-300 rounded-full border border-cyan-500/40 font-light">
                          {car.condition}
                        </span>
                        {car.fuelType && (
                          <span className="px-2 py-1 text-xs bg-blue-500/20 text-blue-300 rounded-full border border-blue-500/40 font-light">
                            {car.fuelType}
                          </span>
                        )}
                        {car.bodyType && (
                          <span className="px-2 py-1 text-xs bg-purple-500/20 text-purple-300 rounded-full border border-purple-500/40 font-light">
                            {car.bodyType}
                          </span>
                        )}
                      </div>

                      {/* Price - Bottom Section */}
                      <div className="pt-4" style={{
                        borderTop: "1px solid rgba(0, 229, 255, 0.15)"
                      }}>
                        <div className="text-2xl font-light bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                          ${(car.price / 100).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 rounded-2xl" style={{
                background: "rgba(30, 30, 50, 0.3)",
                border: "1px solid rgba(0, 229, 255, 0.2)",
                backdropFilter: "blur(20px)"
              }}>
                <div className="inline-block mb-4 p-4 rounded-full" style={{
                  background: "rgba(0, 229, 255, 0.1)"
                }}>
                  <AlertCircle className="h-8 w-8 text-slate-400" />
                </div>
                <p className="text-slate-300 text-lg font-light">No vehicles match your filters</p>
                <p className="text-slate-400 text-sm mt-2 font-light">Try adjusting your search criteria</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
