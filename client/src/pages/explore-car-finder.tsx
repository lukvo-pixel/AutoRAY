import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Car, Plus, MapPin, Gauge, AlertCircle, Store, Check, X } from "lucide-react";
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

  // Filter listings based on selected filters
  const filteredCars = allListings.filter((car: CarListing) => {
    // Make filter
    if (selectedMake && car.make.toLowerCase() !== selectedMake.toLowerCase()) {
      return false;
    }

    // Model filter
    if (selectedModel && car.model.toLowerCase() !== selectedModel.toLowerCase()) {
      return false;
    }

    // Year filter
    if (selectedYears.length > 0) {
      const yearInRange = selectedYears.some(range => {
        if (range === "2015–2018") return car.year >= 2015 && car.year <= 2018;
        if (range === "2019–2021") return car.year >= 2019 && car.year <= 2021;
        if (range === "2022+") return car.year >= 2022;
        return true;
      });
      if (!yearInRange) return false;
    }

    // Body type filter
    if (selectedBodyTypes.length > 0 && !selectedBodyTypes.includes(car.bodyType)) {
      return false;
    }

    // Mileage filter
    if (selectedMileage.length > 0) {
      const mileageInRange = selectedMileage.some(range => {
        if (range === "<50k") return car.mileage < 50000;
        if (range === "50–100k") return car.mileage >= 50000 && car.mileage <= 100000;
        if (range === "100k+") return car.mileage > 100000;
        return true;
      });
      if (!mileageInRange) return false;
    }

    // Price filter
    if (car.price < priceRange[0] || car.price > priceRange[1]) {
      return false;
    }

    // Location filter
    if (location && !`${car.city}, ${car.state}`.toLowerCase().includes(location.toLowerCase())) {
      return false;
    }

    return true;
  });

  const toggleFilter = (item: string, current: string[], setter: (v: string[]) => void) => {
    setter(current.includes(item) ? current.filter(i => i !== item) : [...current, item]);
  };

  const toggleCarSelection = (carId: string) => {
    const newSelected = new Set(selectedCars);
    if (newSelected.has(carId)) {
      newSelected.delete(carId);
    } else {
      newSelected.add(carId);
    }
    setSelectedCars(newSelected);
  };

  const getSelectedCarsData = () => {
    return filteredCars.filter(car => selectedCars.has(car.id));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Car Finder
        </h1>
        <p className="text-muted-foreground">Discover and compare vehicles from multiple marketplaces</p>
      </div>

      {/* Tab Toggle */}
      <div className="flex gap-3 flex-wrap">
        <button
          onClick={() => setActiveTab("used")}
          className={`px-6 py-2 rounded-full font-medium transition-all duration-200 ${
            activeTab === "used"
              ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50"
              : "bg-background/50 border border-primary/20 text-muted-foreground hover:text-foreground"
          }`}
          data-testid="button-used-cars-tab"
        >
          Used Cars Marketplace
        </button>
        <button
          onClick={() => setActiveTab("new")}
          className={`px-6 py-2 rounded-full font-medium transition-all duration-200 ${
            activeTab === "new"
              ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50"
              : "bg-background/50 border border-primary/20 text-muted-foreground hover:text-foreground"
          }`}
          data-testid="button-new-cars-tab"
        >
          New Cars Marketplace
        </button>
        {isAuthenticated && (
          <button
            onClick={() => setActiveTab("seller")}
            className={`px-6 py-2 rounded-full font-medium transition-all duration-200 flex items-center gap-2 ${
              activeTab === "seller"
                ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50"
                : "bg-background/50 border border-primary/20 text-muted-foreground hover:text-foreground"
            }`}
            data-testid="button-seller-dashboard-tab"
          >
            <Store className="h-4 w-4" />
            Seller Dashboard
          </button>
        )}
      </div>

      {/* Show Hero & Filters only for marketplace tabs */}
      {activeTab !== "seller" && (
        <>
          {/* Hero Summary Bar */}
          <Card className="p-4 bg-gradient-to-r from-primary/10 via-purple-500/10 to-transparent border-primary/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-lg">
                <Car className="h-5 w-5 text-cyan-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {activeTab === "used"
                    ? "Browse verified used vehicles or list your own car for sale."
                    : "Discover brand-new vehicles from trusted dealers."}
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="text-center px-3">
                <p className="text-xs text-muted-foreground">Total Listings</p>
                <p className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  {filteredCars.length}
                </p>
              </div>
              {filteredCars.length > 0 && (
                <div className="text-center px-3">
                  <p className="text-xs text-muted-foreground">Avg Price</p>
                  <p className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                    ${(filteredCars.reduce((sum, c) => sum + c.price, 0) / filteredCars.length / 100).toFixed(0)}K
                  </p>
                </div>
              )}
            </div>
          </Card>
        </>
      )}

      {/* Show Filters + Listings only for marketplace tabs */}
      {activeTab !== "seller" ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Panel - Left */}
          <Card className="lg:col-span-1 p-4 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 h-fit lg:sticky lg:top-4">
            <div className="space-y-4">
              <p className="font-semibold text-sm">Filters</p>

              {/* Make */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Make</p>
                <select
                  value={selectedMake}
                  onChange={(e) => {
                    setSelectedMake(e.target.value);
                    setSelectedModel(""); // Reset model when make changes
                  }}
                  className="w-full px-2 py-1 text-xs bg-background/50 border border-primary/10 rounded text-foreground"
                  data-testid="select-filter-make"
                >
                  <option value="">All Makes</option>
                  {availableMakes.map(make => (
                    <option key={make} value={make}>{make}</option>
                  ))}
                </select>
              </div>

              {/* Model */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Model</p>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  disabled={!selectedMake}
                  className={`w-full px-2 py-1 text-xs bg-background/50 border border-primary/10 rounded text-foreground ${!selectedMake ? 'opacity-50 cursor-not-allowed' : ''}`}
                  data-testid="select-filter-model"
                >
                  <option value="">All Models</option>
                  {availableModels.map(model => (
                    <option key={model} value={model}>{model}</option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Price Range</p>
                <div className="space-y-2">
                  <div className="flex gap-2 text-xs">
                    <input
                      type="number"
                      min="0"
                      max="5000000"
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([Math.min(Number(e.target.value), priceRange[1]), priceRange[1]])}
                      className="flex-1 px-2 py-1 bg-background/50 border border-primary/20 rounded text-xs"
                      placeholder="Min"
                      data-testid="input-price-min"
                    />
                    <input
                      type="number"
                      min="0"
                      max="5000000"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], Math.max(Number(e.target.value), priceRange[0])])}
                      className="flex-1 px-2 py-1 bg-background/50 border border-primary/20 rounded text-xs"
                      placeholder="Max"
                      data-testid="input-price-max"
                    />
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="5000000"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                    className="w-full accent-cyan-500"
                    data-testid="slider-price"
                  />
                </div>
                <p className="text-xs mt-1 text-muted-foreground">${priceRange[0].toLocaleString()} - ${priceRange[1].toLocaleString()}</p>
              </div>

              {/* Year */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Year</p>
                <div className="space-y-2">
                  {yearOptions.map(year => (
                    <button
                      key={year}
                      onClick={() => toggleFilter(year, selectedYears, setSelectedYears)}
                      className={`w-full text-left px-2 py-1 text-xs rounded transition-all ${
                        selectedYears.includes(year)
                          ? "bg-cyan-500/30 border border-cyan-500/50 text-cyan-300"
                          : "bg-background/50 border border-primary/10 text-muted-foreground"
                      }`}
                      data-testid={`button-filter-year-${year}`}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>

              {/* Body Type */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Body Type</p>
                <div className="space-y-1">
                  {bodyTypeOptions.map(type => (
                    <button
                      key={type}
                      onClick={() => toggleFilter(type, selectedBodyTypes, setSelectedBodyTypes)}
                      className={`w-full text-left px-2 py-1 text-xs rounded transition-all ${
                        selectedBodyTypes.includes(type)
                          ? "bg-cyan-500/30 border border-cyan-500/50 text-cyan-300"
                          : "bg-background/50 border border-primary/10 text-muted-foreground"
                      }`}
                      data-testid={`button-filter-type-${type}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mileage */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Mileage</p>
                <div className="space-y-1">
                  {mileageOptions.map(m => (
                    <button
                      key={m}
                      onClick={() => toggleFilter(m, selectedMileage, setSelectedMileage)}
                      className={`w-full text-left px-2 py-1 text-xs rounded transition-all ${
                        selectedMileage.includes(m)
                          ? "bg-cyan-500/30 border border-cyan-500/50 text-cyan-300"
                          : "bg-background/50 border border-primary/10 text-muted-foreground"
                      }`}
                      data-testid={`button-filter-mileage-${m}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Location */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Location</p>
                <input
                  type="text"
                  placeholder="Search city..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-2 py-1 text-xs bg-background/50 border border-primary/10 rounded text-foreground placeholder:text-muted-foreground"
                  data-testid="input-location"
                />
              </div>

              {/* Reset Filters */}
              <button
                onClick={() => {
                  setSelectedMake("");
                  setSelectedModel("");
                  setSelectedYears([]);
                  setSelectedBodyTypes([]);
                  setSelectedMileage([]);
                  setLocation("");
                  setPriceRange([0, 5000000]);
                }}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
                data-testid="button-reset-filters"
              >
                Reset Filters
              </button>
            </div>
          </Card>

          {/* Listings Grid - Right */}
          <div className="lg:col-span-3 space-y-4">
            {/* CTA Buttons */}
            <div className="flex justify-end gap-2 flex-wrap">
              {selectedCars.size >= 2 && (
                <Button
                  onClick={() => setShowComparison(true)}
                  className="gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  data-testid="button-compare-cars"
                >
                  <Check className="h-4 w-4" />
                  Compare {selectedCars.size} Cars
                </Button>
              )}
              <Button
                onClick={() => navigate("/marketplace/list-car")}
                className="gap-2 bg-gradient-to-r from-cyan-500 to-blue-500"
                data-testid="button-list-car"
              >
                <Plus className="h-4 w-4" />
                {activeTab === "used" ? "List Your Car for Sale" : "Contact Sales"}
              </Button>
            </div>

            {/* Listings Grid */}
            {listingsLoading || metaLoading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Loading listings...</p>
              </div>
            ) : filteredCars.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCars.map(car => (
                  <Card
                    key={car.id}
                    className={`overflow-hidden bg-gradient-to-br from-card/80 to-card/40 border-primary/20 transition-all cursor-pointer relative ${
                      selectedCars.has(car.id)
                        ? "border-purple-500/50 ring-2 ring-purple-500/30 hover-elevate"
                        : "hover-elevate"
                    }`}
                    data-testid={`card-car-${car.id}`}
                  >
                    {/* Checkbox */}
                    <div
                      className="absolute top-2 right-2 z-10"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCarSelection(car.id);
                      }}
                    >
                      <div
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                          selectedCars.has(car.id)
                            ? "bg-purple-500 border-purple-600"
                            : "border-slate-400 bg-slate-700/30 hover:border-purple-400"
                        }`}
                        data-testid={`checkbox-car-${car.id}`}
                      >
                        {selectedCars.has(car.id) && <Check className="h-3 w-3 text-white" />}
                      </div>
                    </div>

                    {/* Image - click to navigate */}
                    <div
                      className="w-full h-40 bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center overflow-hidden"
                      onClick={() => navigate(`/car/${car.id}`)}
                    >
                      {car.photos?.[0] ? (
                        <img src={car.photos[0]} alt={`${car.year} ${car.make} ${car.model}`} className="w-full h-full object-cover" />
                      ) : (
                        <Car className="h-12 w-12 text-primary/50" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4 space-y-3" onClick={() => navigate(`/car/${car.id}`)}>
                      {/* Title */}
                      <div>
                        <h3 className="font-bold text-white">
                          {car.year} {car.make} {car.model}
                        </h3>
                        {car.trim && <p className="text-xs text-muted-foreground">{car.trim}</p>}
                      </div>

                      {/* Price */}
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                          ${(car.price / 100).toLocaleString()}
                        </span>
                        {car.negotiable && (
                          <span className="text-xs px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded">
                            Negotiable
                          </span>
                        )}
                      </div>

                      {/* Details */}
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Gauge className="h-3 w-3" />
                          {car.mileage.toLocaleString()} miles
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3" />
                          {car.city}, {car.state}
                        </div>
                      </div>

                      {/* Condition Badge */}
                      <div className="flex gap-2">
                        <span className="text-xs px-2 py-1 bg-primary/20 text-cyan-300 rounded capitalize">
                          {car.condition}
                        </span>
                      </div>

                      {/* Share Button */}
                      <div className="flex gap-2 mt-3 pt-3 border-t border-slate-700/50">
                        <SocialShare
                          title={`${car.year} ${car.make} ${car.model}`}
                          description={`${car.mileage.toLocaleString()} miles • ${car.city}, ${car.state}`}
                          url={`${typeof window !== "undefined" ? window.location.origin : ""}/car/${car.id}`}
                          itemType="car"
                          itemId={car.id}
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/car/${car.id}`);
                          }}
                          data-testid={`button-view-details-${car.id}`}
                        >
                          View Details
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center border-primary/20">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  {allListings.length === 0 
                    ? "No cars listed yet. Be the first to sell on EvoSync."
                    : "No listings found matching your filters."}
                </p>
              </Card>
            )}
          </div>
        </div>
      ) : (
        <CarSellerDashboard />
      )}

      {/* Comparison Modal */}
      <Dialog open={showComparison} onOpenChange={setShowComparison}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-auto bg-slate-900 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-2xl bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Compare {selectedCars.size} Cars
            </DialogTitle>
          </DialogHeader>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left p-3 text-slate-300 font-semibold w-32">Spec</th>
                  {getSelectedCarsData().map(car => (
                    <th key={car.id} className="text-left p-3 text-cyan-300 font-semibold min-w-48 border-l border-slate-700">
                      <div className="space-y-2">
                        <p className="font-bold text-white">
                          {car.year} {car.make} {car.model}
                        </p>
                        {car.photos?.[0] && (
                          <img src={car.photos[0]} alt={`${car.year} ${car.make}`} className="w-full h-20 object-cover rounded" />
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Price */}
                <tr className="border-b border-slate-700/50 hover:bg-slate-800/30">
                  <td className="p-3 text-slate-400 font-medium">Price</td>
                  {getSelectedCarsData().map(car => (
                    <td key={car.id} className="p-3 border-l border-slate-700/30">
                      <span className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                        ${(car.price / 100).toLocaleString()}
                      </span>
                    </td>
                  ))}
                </tr>

                {/* Mileage */}
                <tr className="border-b border-slate-700/50 hover:bg-slate-800/30">
                  <td className="p-3 text-slate-400 font-medium">Mileage</td>
                  {getSelectedCarsData().map(car => (
                    <td key={car.id} className="p-3 text-slate-200 border-l border-slate-700/30">
                      {car.mileage.toLocaleString()} mi
                    </td>
                  ))}
                </tr>

                {/* Condition */}
                <tr className="border-b border-slate-700/50 hover:bg-slate-800/30">
                  <td className="p-3 text-slate-400 font-medium">Condition</td>
                  {getSelectedCarsData().map(car => (
                    <td key={car.id} className="p-3 border-l border-slate-700/30">
                      <span className="px-2 py-1 bg-primary/20 text-cyan-300 rounded text-xs capitalize font-medium">
                        {car.condition}
                      </span>
                    </td>
                  ))}
                </tr>

                {/* Body Type */}
                <tr className="border-b border-slate-700/50 hover:bg-slate-800/30">
                  <td className="p-3 text-slate-400 font-medium">Body Type</td>
                  {getSelectedCarsData().map(car => (
                    <td key={car.id} className="p-3 text-slate-200 border-l border-slate-700/30">
                      {car.bodyType}
                    </td>
                  ))}
                </tr>

                {/* Transmission */}
                <tr className="border-b border-slate-700/50 hover:bg-slate-800/30">
                  <td className="p-3 text-slate-400 font-medium">Transmission</td>
                  {getSelectedCarsData().map(car => (
                    <td key={car.id} className="p-3 text-slate-200 border-l border-slate-700/30">
                      {car.transmission || "—"}
                    </td>
                  ))}
                </tr>

                {/* Drivetrain */}
                <tr className="border-b border-slate-700/50 hover:bg-slate-800/30">
                  <td className="p-3 text-slate-400 font-medium">Drivetrain</td>
                  {getSelectedCarsData().map(car => (
                    <td key={car.id} className="p-3 text-slate-200 border-l border-slate-700/30">
                      {car.drivetrain || "—"}
                    </td>
                  ))}
                </tr>

                {/* Fuel Type */}
                <tr className="border-b border-slate-700/50 hover:bg-slate-800/30">
                  <td className="p-3 text-slate-400 font-medium">Fuel Type</td>
                  {getSelectedCarsData().map(car => (
                    <td key={car.id} className="p-3 text-slate-200 border-l border-slate-700/30">
                      {car.fuelType || "—"}
                    </td>
                  ))}
                </tr>

                {/* Color */}
                <tr className="border-b border-slate-700/50 hover:bg-slate-800/30">
                  <td className="p-3 text-slate-400 font-medium">Color</td>
                  {getSelectedCarsData().map(car => (
                    <td key={car.id} className="p-3 text-slate-200 border-l border-slate-700/30">
                      {car.color || "—"}
                    </td>
                  ))}
                </tr>

                {/* Title Status */}
                <tr className="border-b border-slate-700/50 hover:bg-slate-800/30">
                  <td className="p-3 text-slate-400 font-medium">Title Status</td>
                  {getSelectedCarsData().map(car => (
                    <td key={car.id} className="p-3 text-slate-200 border-l border-slate-700/30">
                      {car.titleStatus || "—"}
                    </td>
                  ))}
                </tr>

                {/* Location */}
                <tr className="border-b border-slate-700/50 hover:bg-slate-800/30">
                  <td className="p-3 text-slate-400 font-medium">Location</td>
                  {getSelectedCarsData().map(car => (
                    <td key={car.id} className="p-3 text-slate-200 border-l border-slate-700/30">
                      {car.city}, {car.state}
                    </td>
                  ))}
                </tr>

                {/* Negotiable */}
                <tr className="hover:bg-slate-800/30">
                  <td className="p-3 text-slate-400 font-medium">Negotiable</td>
                  {getSelectedCarsData().map(car => (
                    <td key={car.id} className="p-3 border-l border-slate-700/30">
                      {car.negotiable ? (
                        <Check className="h-5 w-5 text-green-400" />
                      ) : (
                        <X className="h-5 w-5 text-red-400" />
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <DialogFooter className="pt-4">
            <Button
              variant="outline"
              onClick={() => setShowComparison(false)}
              data-testid="button-close-comparison"
            >
              Close
            </Button>
            <Button
              className="gap-2 bg-gradient-to-r from-cyan-500 to-blue-500"
              onClick={() => {
                const carIds = Array.from(selectedCars);
                navigate(`/marketplace?compare=${carIds.join(',')}`);
              }}
              data-testid="button-view-details"
            >
              View Details
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
