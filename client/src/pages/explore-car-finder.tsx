import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Car, Plus, MapPin, Gauge, AlertCircle, Store, Check, X, ChevronDown } from "lucide-react";
import { SocialShare } from "@/components/social-share";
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
  titleStatus?: string;
  photos?: string[];
  negotiable?: boolean;
}

interface MetaData {
  makes: string[];
  modelsByMake: { [key: string]: string[] };
  bodyTypes: string[];
  years: number[];
  fuelTypes: string[];
  transmissions: string[];
}

export default function ExploreCarFinder() {
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<MarketplaceTab>("used");
  const [priceRange, setPriceRange] = useState([0, 5000000]);
  const [selectedMake, setSelectedMake] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedYears, setSelectedYears] = useState<string[]>([]);
  const [selectedBodyTypes, setSelectedBodyTypes] = useState<string[]>([]);
  const [selectedMileage, setSelectedMileage] = useState<string[]>([]);
  const [selectedFuelTypes, setSelectedFuelTypes] = useState<string[]>([]);
  const [selectedTransmissions, setSelectedTransmissions] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [selectedCars, setSelectedCars] = useState<Set<string>>(new Set());
  const [showComparison, setShowComparison] = useState(false);

  // Fetch real listings from database
  const { data: allListings = [], isLoading: listingsLoading } = useQuery({
    queryKey: ["/api/car-listings"],
    queryFn: async () => {
      const res = await fetch("/api/car-listings");
      if (!res.ok) throw new Error("Failed to fetch listings");
      return res.json();
    },
  });

  // Fetch metadata (makes, models, body types, years)
  const { data: metadata = {} as MetaData, isLoading: metaLoading } = useQuery({
    queryKey: ["/api/car-listings/meta"],
    queryFn: async () => {
      const res = await fetch("/api/car-listings/meta");
      if (!res.ok) throw new Error("Failed to fetch metadata");
      return res.json();
    },
  });

  const yearOptions = ["2015–2018", "2019–2021", "2022+"];
  const mileageOptions = ["<50k", "50–100k", "100k+"];

  // Get available makes from metadata
  const availableMakes = metadata.makes || [];

  // Get unique models for selected make from metadata
  const availableModels = selectedMake && metadata.modelsByMake ? metadata.modelsByMake[selectedMake] || [] : [];
  
  // Get body types from metadata
  const bodyTypeOptions = metadata.bodyTypes || [];
  const fuelTypeOptions = metadata.fuelTypes || [];
  const transmissionOptions = metadata.transmissions || [];

  // Filter listings based on selected filters
  const filteredCars = allListings.filter((car: CarListing) => {
    if (selectedMake && car.make !== selectedMake) return false;
    if (selectedModel && car.model !== selectedModel) return false;
    if (car.price < priceRange[0] || car.price > priceRange[1]) return false;
    
    if (selectedYears.length > 0) {
      const yearInRange = selectedYears.some(range => {
        if (range === "2015–2018") return car.year >= 2015 && car.year <= 2018;
        if (range === "2019–2021") return car.year >= 2019 && car.year <= 2021;
        if (range === "2022+") return car.year >= 2022;
        return true;
      });
      if (!yearInRange) return false;
    }

    if (selectedBodyTypes.length > 0 && !selectedBodyTypes.includes(car.bodyType)) return false;
    
    if (selectedMileage.length > 0) {
      const mileageInRange = selectedMileage.some(range => {
        if (range === "<50k") return car.mileage < 50000;
        if (range === "50–100k") return car.mileage >= 50000 && car.mileage <= 100000;
        if (range === "100k+") return car.mileage > 100000;
        return true;
      });
      if (!mileageInRange) return false;
    }

    if (selectedFuelTypes.length > 0 && !selectedFuelTypes.includes(car.fuelType || "")) return false;
    if (selectedTransmissions.length > 0 && !selectedTransmissions.includes(car.transmission || "")) return false;
    if (location && !`${car.city}, ${car.state}`.toLowerCase().includes(location.toLowerCase())) return false;

    return true;
  });

  const toggleFilter = (item: string, current: string[], setter: (v: string[]) => void) => {
    setter(current.includes(item) ? current.filter(i => i !== item) : [...current, item]);
  };

  const toggleCarSelection = (carId: string) => {
    const newSelected = new Set(selectedCars);
    newSelected.has(carId) ? newSelected.delete(carId) : newSelected.add(carId);
    setSelectedCars(newSelected);
  };

  const neonGlass = "backdrop-blur-xl bg-black/30 border border-cyan-500/20 hover:border-cyan-500/40 hover:shadow-lg hover:shadow-cyan-500/20 transition-all";
  const neonSelect = "w-full px-3 py-2 bg-black/40 border border-cyan-500/20 rounded text-sm text-white placeholder:text-slate-400 hover:border-cyan-500/40 focus:border-cyan-500/60 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 transition-all";
  const neonLabel = "text-xs font-semibold text-cyan-400/80 mb-2 block";

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 min-h-screen">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
          Car Finder
        </h1>
        <p className="text-slate-400">Discover and compare vehicles from multiple marketplaces</p>
      </div>

      {/* Tab Toggle */}
      <div className="flex gap-3 flex-wrap">
        {["used", "new", ...(isAuthenticated ? ["seller"] : [])].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as MarketplaceTab)}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              activeTab === tab
                ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/40"
                : `${neonGlass}`
            }`}
            data-testid={`button-${tab}-tab`}
          >
            {tab === "used" && "Used Cars"}
            {tab === "new" && "New Cars"}
            {tab === "seller" && <><Store className="inline h-4 w-4 mr-2" />Seller Dashboard</>}
          </button>
        ))}
      </div>

      {activeTab !== "seller" && (
        <>
          {/* Hero Summary */}
          <div className={`p-6 rounded-lg ${neonGlass}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-cyan-500/10 rounded-lg">
                  <Car className="h-6 w-6 text-cyan-400" />
                </div>
                <p className="text-sm text-slate-300">
                  {activeTab === "used" ? "Browse verified used vehicles" : "Discover brand-new vehicles"}
                </p>
              </div>
              <div className="flex gap-6">
                <div className="text-center">
                  <p className="text-xs text-slate-400 mb-1">Total Listings</p>
                  <p className="text-2xl font-bold text-cyan-400">{filteredCars.length}</p>
                </div>
                {filteredCars.length > 0 && (
                  <div className="text-center">
                    <p className="text-xs text-slate-400 mb-1">Avg Price</p>
                    <p className="text-2xl font-bold text-cyan-400">${(filteredCars.reduce((sum, c) => sum + c.price, 0) / filteredCars.length / 100).toFixed(0)}K</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Filters + Listings Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Filters Panel */}
            <div className={`lg:col-span-1 p-6 rounded-lg h-fit lg:sticky lg:top-6 ${neonGlass}`}>
              <h3 className="text-lg font-bold text-cyan-400 mb-6">Filters</h3>
              
              {/* Make */}
              <div className="mb-6">
                <label className={neonLabel}>Make</label>
                <select
                  value={selectedMake}
                  onChange={(e) => {
                    setSelectedMake(e.target.value);
                    setSelectedModel("");
                  }}
                  className={neonSelect}
                  data-testid="select-filter-make"
                >
                  <option value="">All Makes</option>
                  {availableMakes.map(make => (
                    <option key={make} value={make}>{make}</option>
                  ))}
                </select>
              </div>

              {/* Model */}
              <div className="mb-6">
                <label className={neonLabel}>Model</label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  disabled={!selectedMake}
                  className={`${neonSelect} ${!selectedMake ? 'opacity-50 cursor-not-allowed' : ''}`}
                  data-testid="select-filter-model"
                >
                  <option value="">All Models</option>
                  {availableModels.map(model => (
                    <option key={model} value={model}>{model}</option>
                  ))}
                </select>
              </div>

              {/* Price */}
              <div className="mb-6">
                <label className={neonLabel}>Price Range</label>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([Math.min(Number(e.target.value), priceRange[1]), priceRange[1]])}
                      className={`${neonSelect} flex-1`}
                      placeholder="Min"
                      data-testid="input-price-min"
                    />
                    <input
                      type="number"
                      max="5000000"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], Math.max(Number(e.target.value), priceRange[0])])}
                      className={`${neonSelect} flex-1`}
                      placeholder="Max"
                      data-testid="input-price-max"
                    />
                  </div>
                  <p className="text-xs text-cyan-400/70">${priceRange[0].toLocaleString()} - ${priceRange[1].toLocaleString()}</p>
                </div>
              </div>

              {/* Body Type */}
              <div className="mb-6">
                <label className={neonLabel}>Body Type</label>
                <div className="space-y-2">
                  {bodyTypeOptions.map(type => (
                    <button
                      key={type}
                      onClick={() => toggleFilter(type, selectedBodyTypes, setSelectedBodyTypes)}
                      className={`w-full text-left px-3 py-2 text-sm rounded transition-all ${
                        selectedBodyTypes.includes(type)
                          ? "bg-cyan-500/30 border border-cyan-500/60 text-cyan-300"
                          : "bg-black/30 border border-slate-600/50 text-slate-300 hover:border-cyan-500/40"
                      }`}
                      data-testid={`button-filter-type-${type}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Year */}
              <div className="mb-6">
                <label className={neonLabel}>Year</label>
                <div className="space-y-2">
                  {yearOptions.map(year => (
                    <button
                      key={year}
                      onClick={() => toggleFilter(year, selectedYears, setSelectedYears)}
                      className={`w-full text-left px-3 py-2 text-sm rounded transition-all ${
                        selectedYears.includes(year)
                          ? "bg-cyan-500/30 border border-cyan-500/60 text-cyan-300"
                          : "bg-black/30 border border-slate-600/50 text-slate-300 hover:border-cyan-500/40"
                      }`}
                      data-testid={`button-filter-year-${year}`}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mileage */}
              <div className="mb-6">
                <label className={neonLabel}>Mileage</label>
                <div className="space-y-2">
                  {mileageOptions.map(m => (
                    <button
                      key={m}
                      onClick={() => toggleFilter(m, selectedMileage, setSelectedMileage)}
                      className={`w-full text-left px-3 py-2 text-sm rounded transition-all ${
                        selectedMileage.includes(m)
                          ? "bg-cyan-500/30 border border-cyan-500/60 text-cyan-300"
                          : "bg-black/30 border border-slate-600/50 text-slate-300 hover:border-cyan-500/40"
                      }`}
                      data-testid={`button-filter-mileage-${m}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fuel Type */}
              <div className="mb-6">
                <label className={neonLabel}>Fuel Type</label>
                <div className="space-y-2">
                  {fuelTypeOptions.map(fuel => (
                    <button
                      key={fuel}
                      onClick={() => toggleFilter(fuel, selectedFuelTypes, setSelectedFuelTypes)}
                      className={`w-full text-left px-3 py-2 text-sm rounded transition-all ${
                        selectedFuelTypes.includes(fuel)
                          ? "bg-cyan-500/30 border border-cyan-500/60 text-cyan-300"
                          : "bg-black/30 border border-slate-600/50 text-slate-300 hover:border-cyan-500/40"
                      }`}
                      data-testid={`button-filter-fuel-${fuel}`}
                    >
                      {fuel}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transmission */}
              <div className="mb-6">
                <label className={neonLabel}>Transmission</label>
                <div className="space-y-2">
                  {transmissionOptions.map(trans => (
                    <button
                      key={trans}
                      onClick={() => toggleFilter(trans, selectedTransmissions, setSelectedTransmissions)}
                      className={`w-full text-left px-3 py-2 text-sm rounded transition-all ${
                        selectedTransmissions.includes(trans)
                          ? "bg-cyan-500/30 border border-cyan-500/60 text-cyan-300"
                          : "bg-black/30 border border-slate-600/50 text-slate-300 hover:border-cyan-500/40"
                      }`}
                      data-testid={`button-filter-transmission-${trans}`}
                    >
                      {trans}
                    </button>
                  ))}
                </div>
              </div>

              {/* Location */}
              <div className="mb-6">
                <label className={neonLabel}>Location</label>
                <input
                  type="text"
                  placeholder="City, State..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={neonSelect}
                  data-testid="input-location"
                />
              </div>

              {/* Reset */}
              <button
                onClick={() => {
                  setSelectedMake("");
                  setSelectedModel("");
                  setSelectedYears([]);
                  setSelectedBodyTypes([]);
                  setSelectedMileage([]);
                  setSelectedFuelTypes([]);
                  setSelectedTransmissions([]);
                  setLocation("");
                  setPriceRange([0, 5000000]);
                }}
                className="w-full px-4 py-2 text-sm font-semibold text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 rounded transition-all"
                data-testid="button-reset-filters"
              >
                Reset Filters
              </button>
            </div>

            {/* Listings */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex justify-end gap-2 flex-wrap">
                {selectedCars.size >= 2 && (
                  <Button
                    onClick={() => setShowComparison(true)}
                    className="gap-2 bg-gradient-to-r from-purple-500 to-pink-500"
                    data-testid="button-compare-cars"
                  >
                    <Check className="h-4 w-4" />
                    Compare {selectedCars.size}
                  </Button>
                )}
                <Button
                  onClick={() => navigate("/marketplace/list-car")}
                  className="gap-2 bg-gradient-to-r from-cyan-500 to-blue-500"
                  data-testid="button-list-car"
                >
                  <Plus className="h-4 w-4" />
                  {activeTab === "used" ? "List Your Car" : "Contact Sales"}
                </Button>
              </div>

              {listingsLoading || metaLoading ? (
                <div className="text-center py-12">
                  <p className="text-slate-400">Loading listings...</p>
                </div>
              ) : filteredCars.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredCars.map(car => (
                    <Card
                      key={car.id}
                      className={`overflow-hidden ${neonGlass} cursor-pointer relative group ${
                        selectedCars.has(car.id) ? "border-purple-500/60 ring-2 ring-purple-500/30" : ""
                      }`}
                      data-testid={`card-car-${car.id}`}
                    >
                      {/* Checkbox */}
                      <div
                        className="absolute top-3 right-3 z-10"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCarSelection(car.id);
                        }}
                      >
                        <div
                          className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all ${
                            selectedCars.has(car.id)
                              ? "bg-purple-500 border-purple-600"
                              : "border-slate-500 bg-black/40 hover:border-purple-400"
                          }`}
                          data-testid={`checkbox-car-${car.id}`}
                        >
                          {selectedCars.has(car.id) && <Check className="h-4 w-4 text-white" />}
                        </div>
                      </div>

                      {/* Image */}
                      <div
                        className="w-full h-48 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 flex items-center justify-center overflow-hidden"
                        onClick={() => navigate(`/car/${car.id}`)}
                      >
                        {car.photos?.[0] ? (
                          <img src={car.photos[0]} alt={`${car.year} ${car.make} ${car.model}`} className="w-full h-full object-cover" />
                        ) : (
                          <Car className="h-16 w-16 text-cyan-500/30" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-3">
                        <div onClick={() => navigate(`/car/${car.id}`)}>
                          <h3 className="font-bold text-white">
                            {car.year} {car.make} {car.model}
                          </h3>
                          {car.trim && <p className="text-xs text-slate-400">{car.trim}</p>}
                        </div>

                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                            ${(car.price / 100).toLocaleString()}
                          </span>
                          {car.negotiable && (
                            <span className="text-xs px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded">
                              Negotiable
                            </span>
                          )}
                        </div>

                        <div className="space-y-1 text-xs text-slate-400">
                          <div className="flex items-center gap-2">
                            <Gauge className="h-3 w-3" />
                            {car.mileage.toLocaleString()} miles
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3 w-3" />
                            {car.city}, {car.state}
                          </div>
                        </div>

                        <div className="flex gap-2 pt-3 border-t border-slate-700/50">
                          <Badge className="text-xs px-2 py-1 bg-cyan-500/20 text-cyan-400 border-0">
                            {car.condition}
                          </Badge>
                          {car.fuelType && (
                            <Badge className="text-xs px-2 py-1 bg-blue-500/20 text-blue-400 border-0">
                              {car.fuelType}
                            </Badge>
                          )}
                        </div>

                        <Button
                          size="sm"
                          className="w-full bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/car/${car.id}`);
                          }}
                          data-testid={`button-view-details-${car.id}`}
                        >
                          View Details
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className={`text-center py-16 rounded-lg ${neonGlass}`}>
                  <AlertCircle className="h-16 w-16 text-slate-500 mx-auto mb-4" />
                  <p className="text-slate-400 text-lg">No cars match your filters</p>
                  <p className="text-slate-500 text-sm mt-2">Try adjusting your search criteria</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {activeTab === "seller" && isAuthenticated && (
        <CarSellerDashboard />
      )}
    </div>
  );
}

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${className}`}>{children}</span>;
}
