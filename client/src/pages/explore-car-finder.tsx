import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car, Plus, MapPin, Gauge, AlertCircle, Store, Check } from "lucide-react";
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
  const [priceRange, setPriceRange] = useState([0, 5000000]);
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

  const toggleFilter = (item: string, current: string[], setter: (v: string[]) => void) => {
    setter(current.includes(item) ? current.filter(i => i !== item) : [...current, item]);
  };

  const resetFilters = () => {
    setSelectedMake("");
    setSelectedModel("");
    setPriceRange([0, 5000000]);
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
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="border-b border-cyan-500/20 bg-black/50 backdrop-blur-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-2">
            Car Finder
          </h1>
          <p className="text-sm text-slate-400">Discover and compare vehicles</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-cyan-500/20 bg-black/50 backdrop-blur-lg sticky top-12 z-40">
        <div className="max-w-7xl mx-auto px-6 flex gap-4">
          {["used", "new", ...(isAuthenticated ? ["seller"] : [])].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as MarketplaceTab)}
              className={`px-6 py-3 font-semibold transition-all border-b-2 ${
                activeTab === tab
                  ? "text-cyan-400 border-b-cyan-500 shadow-lg shadow-cyan-500/20"
                  : "text-slate-500 border-b-transparent hover:text-slate-400"
              }`}
              data-testid={`button-${tab}-tab`}
            >
              {tab === "used" && "Used Cars"}
              {tab === "new" && "New Cars"}
              {tab === "seller" && <><Store className="inline h-4 w-4 mr-2" />Seller</>}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-5 gap-6 min-h-[calc(100vh-200px)]">
        {/* FILTER PANEL - LEFT */}
        <div className="lg:col-span-1">
          <div className="sticky top-28 h-[calc(100vh-220px)] overflow-y-auto rounded-xl backdrop-blur-xl bg-black/30 border border-cyan-500/30 shadow-lg shadow-cyan-500/10 hover:shadow-cyan-500/20 transition-all scrollbar-thin scrollbar-thumb-cyan-500/30 scrollbar-track-transparent hover:scrollbar-thumb-cyan-500/50">
            <div className="space-y-7 p-6">
            <div className="space-y-2 pb-2">
              <h3 className="text-lg font-bold text-cyan-400">Filters</h3>
              <div className="w-12 h-0.5 bg-gradient-to-r from-cyan-500 to-purple-500"></div>
            </div>

            {/* Make */}
            <div className="border-b border-cyan-500/10 pb-6">
              <label className="block text-xs font-bold text-cyan-400/80 mb-3 uppercase tracking-wider">Make</label>
              <select
                value={selectedMake}
                onChange={(e) => {
                  setSelectedMake(e.target.value);
                  setSelectedModel("");
                }}
                className="w-full px-3 py-2 bg-black/50 border border-cyan-500/30 rounded-lg text-white text-sm hover:border-cyan-500/60 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/30 transition-all"
                data-testid="select-filter-make"
              >
                <option value="">All Makes</option>
                {makes.map(make => (
                  <option key={make} value={make}>{make}</option>
                ))}
              </select>
            </div>

            {/* Model */}
            <div className="border-b border-cyan-500/10 pb-6">
              <label className="block text-xs font-bold text-cyan-400/80 mb-3 uppercase tracking-wider">Model</label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                disabled={!selectedMake}
                className={`w-full px-3 py-2 bg-black/50 border border-cyan-500/30 rounded-lg text-white text-sm hover:border-cyan-500/60 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/30 transition-all ${!selectedMake ? 'opacity-50 cursor-not-allowed' : ''}`}
                data-testid="select-filter-model"
              >
                <option value="">All Models</option>
                {availableModels.map(model => (
                  <option key={model} value={model}>{model}</option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div className="border-b border-cyan-500/10 pb-6">
              <label className="block text-xs font-bold text-cyan-400/80 mb-3 uppercase tracking-wider">Price</label>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    value={priceRange[0]}
                    onChange={(e) => setPriceRange([Math.min(Number(e.target.value), priceRange[1]), priceRange[1]])}
                    className="flex-1 px-2 py-1.5 bg-black/50 border border-cyan-500/30 rounded text-sm text-white placeholder:text-slate-600 hover:border-cyan-500/60 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/30"
                    placeholder="Min"
                    data-testid="input-price-min"
                  />
                  <input
                    type="number"
                    max="5000000"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], Math.max(Number(e.target.value), priceRange[0])])}
                    className="flex-1 px-2 py-1.5 bg-black/50 border border-cyan-500/30 rounded text-sm text-white placeholder:text-slate-600 hover:border-cyan-500/60 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/30"
                    placeholder="Max"
                    data-testid="input-price-max"
                  />
                </div>
                <p className="text-xs text-cyan-400/70">${priceRange[0].toLocaleString()} – ${priceRange[1].toLocaleString()}</p>
              </div>
            </div>

            {/* Year */}
            <div className="border-b border-cyan-500/10 pb-6">
              <label className="block text-xs font-bold text-cyan-400/80 mb-3 uppercase tracking-wider">Year</label>
              <div className="space-y-2">
                {["2015–2018", "2019–2021", "2022+"].map(year => (
                  <button
                    key={year}
                    onClick={() => toggleFilter(year, selectedYears, setSelectedYears)}
                    className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-all ${
                      selectedYears.includes(year)
                        ? "bg-cyan-500/30 border border-cyan-500/60 text-cyan-300 shadow-lg shadow-cyan-500/20"
                        : "bg-black/30 border border-slate-600/50 text-slate-400 hover:border-cyan-500/40 hover:bg-black/40"
                    }`}
                    data-testid={`button-filter-year-${year}`}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </div>

            {/* Body Type */}
            <div className="border-b border-cyan-500/10 pb-6">
              <label className="block text-xs font-bold text-cyan-400/80 mb-3 uppercase tracking-wider">Body Type</label>
              <div className="space-y-2">
                {bodyTypes.map(type => (
                  <button
                    key={type}
                    onClick={() => toggleFilter(type, selectedBodyTypes, setSelectedBodyTypes)}
                    className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-all ${
                      selectedBodyTypes.includes(type)
                        ? "bg-cyan-500/30 border border-cyan-500/60 text-cyan-300 shadow-lg shadow-cyan-500/20"
                        : "bg-black/30 border border-slate-600/50 text-slate-400 hover:border-cyan-500/40 hover:bg-black/40"
                    }`}
                    data-testid={`button-filter-type-${type}`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Mileage */}
            <div className="border-b border-cyan-500/10 pb-6">
              <label className="block text-xs font-bold text-cyan-400/80 mb-3 uppercase tracking-wider">Mileage</label>
              <div className="space-y-2">
                {["<50k", "50–100k", "100k+"].map(m => (
                  <button
                    key={m}
                    onClick={() => toggleFilter(m, selectedMileage, setSelectedMileage)}
                    className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-all ${
                      selectedMileage.includes(m)
                        ? "bg-cyan-500/30 border border-cyan-500/60 text-cyan-300 shadow-lg shadow-cyan-500/20"
                        : "bg-black/30 border border-slate-600/50 text-slate-400 hover:border-cyan-500/40 hover:bg-black/40"
                    }`}
                    data-testid={`button-filter-mileage-${m}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Fuel Type */}
            {fuelTypes.length > 0 && (
              <div className="border-b border-cyan-500/10 pb-6">
                <label className="block text-xs font-bold text-cyan-400/80 mb-3 uppercase tracking-wider">Fuel Type</label>
                <div className="space-y-2">
                  {fuelTypes.map(fuel => (
                    <button
                      key={fuel}
                      onClick={() => toggleFilter(fuel, selectedFuelTypes, setSelectedFuelTypes)}
                      className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-all ${
                        selectedFuelTypes.includes(fuel)
                          ? "bg-cyan-500/30 border border-cyan-500/60 text-cyan-300 shadow-lg shadow-cyan-500/20"
                          : "bg-black/30 border border-slate-600/50 text-slate-400 hover:border-cyan-500/40 hover:bg-black/40"
                      }`}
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
              <div className="border-b border-cyan-500/10 pb-6">
                <label className="block text-xs font-bold text-cyan-400/80 mb-3 uppercase tracking-wider">Transmission</label>
                <div className="space-y-2">
                  {transmissions.map(trans => (
                    <button
                      key={trans}
                      onClick={() => toggleFilter(trans, selectedTransmissions, setSelectedTransmissions)}
                      className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-all ${
                        selectedTransmissions.includes(trans)
                          ? "bg-cyan-500/30 border border-cyan-500/60 text-cyan-300 shadow-lg shadow-cyan-500/20"
                          : "bg-black/30 border border-slate-600/50 text-slate-400 hover:border-cyan-500/40 hover:bg-black/40"
                      }`}
                      data-testid={`button-filter-transmission-${trans}`}
                    >
                      {trans}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Location */}
            <div className="border-b border-cyan-500/10 pb-6">
              <label className="block text-xs font-bold text-cyan-400/80 mb-3 uppercase tracking-wider">Location</label>
              <input
                type="text"
                placeholder="City, State..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 bg-black/50 border border-cyan-500/30 rounded-lg text-white text-sm placeholder:text-slate-600 hover:border-cyan-500/60 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/30 transition-all"
                data-testid="input-location"
              />
            </div>

            {/* Reset */}
            <button
              onClick={resetFilters}
              className="w-full px-4 py-2.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 hover:border-cyan-500/60 rounded-lg transition-all"
              data-testid="button-reset-filters"
            >
              Reset Filters
            </button>
            </div>
          </div>
        </div>

        {/* LISTINGS GRID - RIGHT */}
        <div className="lg:col-span-4 space-y-4 overflow-y-auto pr-2">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">
                {filteredCars.length} {filteredCars.length === 1 ? "Vehicle" : "Vehicles"}
              </h2>
              <p className="text-sm text-slate-400">
                {activeTab === "used" ? "Browse verified used vehicles" : "Discover new vehicles"}
              </p>
            </div>
            <Button
              onClick={() => navigate("/marketplace/list-car")}
              className="gap-2 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
              data-testid="button-list-car"
            >
              <Plus className="h-4 w-4" />
              {activeTab === "used" ? "List Car" : "Contact"}
            </Button>
          </div>

          {/* Grid */}
          {listingsLoading ? (
            <div className="text-center py-12">
              <p className="text-slate-400">Loading vehicles...</p>
            </div>
          ) : filteredCars.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredCars.map(car => (
                <Card
                  key={car.id}
                  className="overflow-hidden bg-black/40 border border-cyan-500/20 hover:border-cyan-500/60 hover:shadow-lg hover:shadow-cyan-500/20 transition-all cursor-pointer group"
                  onClick={() => navigate(`/car/${car.id}`)}
                  data-testid={`card-car-${car.id}`}
                >
                  {/* Image */}
                  <div className="w-full h-40 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 flex items-center justify-center overflow-hidden relative">
                    {car.photos?.[0] ? (
                      <img src={car.photos[0]} alt={`${car.year} ${car.make} ${car.model}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    ) : (
                      <Car className="h-16 w-16 text-cyan-500/30" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4 space-y-3">
                    {/* Title */}
                    <div>
                      <h3 className="font-bold text-white group-hover:text-cyan-400 transition-colors">
                        {car.year} {car.make} {car.model}
                      </h3>
                      {car.trim && <p className="text-xs text-slate-500">{car.trim}</p>}
                    </div>

                    {/* Price */}
                    <div className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                      ${(car.price / 100).toLocaleString()}
                    </div>

                    {/* Details */}
                    <div className="space-y-1 text-xs text-slate-400">
                      <div className="flex items-center gap-2">
                        <Gauge className="h-3 w-3 text-cyan-400/50" />
                        {car.mileage.toLocaleString()} miles
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3 w-3 text-cyan-400/50" />
                        {car.city}, {car.state}
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2">
                      <span className="px-2 py-1 text-xs bg-cyan-500/20 text-cyan-400 rounded border border-cyan-500/40">
                        {car.condition}
                      </span>
                      {car.fuelType && (
                        <span className="px-2 py-1 text-xs bg-blue-500/20 text-blue-400 rounded border border-blue-500/40">
                          {car.fuelType}
                        </span>
                      )}
                      {car.bodyType && (
                        <span className="px-2 py-1 text-xs bg-purple-500/20 text-purple-400 rounded border border-purple-500/40">
                          {car.bodyType}
                        </span>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 rounded-lg border border-cyan-500/20 bg-black/30 backdrop-blur-xl">
              <AlertCircle className="h-12 w-12 text-slate-500 mx-auto mb-3" />
              <p className="text-slate-400 text-lg font-semibold">No vehicles match your filters</p>
              <p className="text-slate-500 text-sm mt-2">Try adjusting your search criteria</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
