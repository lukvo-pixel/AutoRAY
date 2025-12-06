import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car, Plus, MapPin, Gauge, AlertCircle, Store, Zap, Cog, PaletteIcon, DollarSign, MapPinIcon, RotateCcw } from "lucide-react";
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
  
  const [selectedMake, setSelectedMake] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [priceRange, setPriceRange] = useState([0, 500000]);
  const [selectedYears, setSelectedYears] = useState<string[]>([]);
  const [selectedBodyTypes, setSelectedBodyTypes] = useState<string[]>([]);
  const [selectedMileage, setSelectedMileage] = useState<string[]>([]);
  const [selectedFuelTypes, setSelectedFuelTypes] = useState<string[]>([]);
  const [selectedTransmissions, setSelectedTransmissions] = useState<string[]>([]);
  const [location, setLocation] = useState("");

  const { data: allListings = [], isLoading: listingsLoading } = useQuery({
    queryKey: ["/api/car-listings"],
    queryFn: async () => {
      const res = await fetch("/api/car-listings");
      if (!res.ok) throw new Error("Failed to fetch listings");
      return res.json();
    },
  });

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

  const FilterButton = ({ isSelected, onClick, children }: { isSelected: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button
      onClick={onClick}
      className="px-4 py-2.5 rounded-full text-sm font-light transition-all duration-200 hover:scale-105"
      style={{
        background: isSelected ? "rgba(0, 200, 255, 0.25)" : "rgba(100, 180, 255, 0.1)",
        border: isSelected ? "1px solid rgba(0, 200, 255, 0.6)" : "1px solid rgba(100, 180, 255, 0.3)",
        color: isSelected ? "#00E5FF" : "rgba(150, 200, 255, 0.8)",
        boxShadow: isSelected ? "0 0 15px rgba(0, 200, 255, 0.3)" : "none"
      }}
    >
      {children}
    </button>
  );

  return (
    <div className="min-h-screen relative overflow-hidden" style={{
      background: "linear-gradient(135deg, #0a1128 0%, #1a0f3c 50%, #0f1a35 100%)",
      backgroundAttachment: "fixed"
    }}>
      {/* Animated Gradient Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div style={{
          position: "absolute",
          width: "400px",
          height: "400px",
          background: "radial-gradient(circle, rgba(0, 200, 255, 0.12) 0%, transparent 70%)",
          borderRadius: "50%",
          top: "-100px",
          left: "-100px",
          animation: "float 8s ease-in-out infinite"
        }} />
        <div style={{
          position: "absolute",
          width: "350px",
          height: "350px",
          background: "radial-gradient(circle, rgba(150, 100, 255, 0.1) 0%, transparent 70%)",
          borderRadius: "50%",
          bottom: "50px",
          right: "100px",
          animation: "float 10s ease-in-out infinite"
        }} />
        <div style={{
          position: "absolute",
          width: "300px",
          height: "300px",
          background: "radial-gradient(circle, rgba(100, 200, 255, 0.08) 0%, transparent 70%)",
          borderRadius: "50%",
          top: "40%",
          right: "-50px",
          animation: "float 12s ease-in-out infinite"
        }} />
      </div>

      {/* Header */}
      <div className="sticky top-0 z-40" style={{
        background: "linear-gradient(90deg, rgba(10, 17, 40, 0.8) 0%, rgba(26, 15, 60, 0.8) 100%)",
        backdropFilter: "blur(25px)",
        borderBottom: "1px solid rgba(0, 200, 255, 0.15)"
      }}>
        <div className="max-w-full px-8 py-6">
          <h1 className="text-4xl font-light mb-1" style={{
            letterSpacing: "0.02em",
            background: "linear-gradient(90deg, #00E5FF 0%, #00B8E6 100%)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            color: "transparent",
            textShadow: "0 0 30px rgba(0, 200, 255, 0.3)"
          }}>
            Car Finder
          </h1>
          <p className="text-sm text-blue-200/60 font-light">Discover and compare vehicles</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{
        background: "rgba(10, 17, 40, 0.4)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(0, 200, 255, 0.1)"
      }} className="sticky top-[88px] z-40">
        <div className="max-w-full px-8 flex gap-12">
          {["used", "new", ...(isAuthenticated ? ["seller"] : [])].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as MarketplaceTab)}
              className="py-4 font-light text-sm transition-all relative"
              style={{
                color: activeTab === tab ? "#00E5FF" : "rgba(150, 200, 255, 0.6)",
                borderBottom: activeTab === tab ? "2px solid #00E5FF" : "2px solid transparent",
                boxShadow: activeTab === tab ? "0 -10px 20px rgba(0, 200, 255, 0.2)" : "none"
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

      {/* Main Content */}
      <div className="flex h-[calc(100vh-176px)] relative z-0">
        {/* LEFT PANEL - Filter (35% width) */}
        <div className="w-[520px] overflow-y-auto p-6 relative" style={{
          borderRight: "1px solid rgba(0, 200, 255, 0.1)"
        }}>
          {/* Gradient glow behind filter panel */}
          <div style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "300px",
            background: "linear-gradient(180deg, rgba(0, 200, 255, 0.1) 0%, transparent 100%)",
            pointerEvents: "none"
          }} />

          {/* Filter Container */}
          <div style={{
            background: "rgba(15, 25, 50, 0.5)",
            backdropFilter: "blur(24px)",
            border: "1px solid rgba(0, 200, 255, 0.2)",
            borderRadius: "20px",
            padding: "24px",
            boxShadow: "0 0 30px rgba(0, 200, 255, 0.1), inset 0 0 20px rgba(0, 200, 255, 0.05)",
            position: "relative",
            zIndex: 10
          }} className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-light" style={{ color: "#00E5FF" }}>Filters</h2>
                <p className="text-xs text-blue-200/50 font-light mt-0.5">{activeFilterCount} active</p>
              </div>
              {activeFilterCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="p-2 rounded-lg transition-all hover:scale-110"
                  style={{
                    background: "rgba(0, 200, 255, 0.1)",
                    border: "1px solid rgba(0, 200, 255, 0.3)",
                    color: "rgba(0, 200, 255, 0.8)"
                  }}
                  data-testid="button-reset-filters"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Make & Model */}
            <div className="space-y-3">
              <h3 className="text-sm font-light text-blue-200 flex items-center gap-2">
                <Car className="h-4 w-4 text-cyan-400" />
                Make & Model
              </h3>
              <div className="space-y-2">
                <select
                  value={selectedMake}
                  onChange={(e) => {
                    setSelectedMake(e.target.value);
                    setSelectedModel("");
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm font-light focus:outline-none transition-all"
                  style={{
                    background: "rgba(50, 100, 150, 0.2)",
                    border: "1px solid rgba(0, 200, 255, 0.3)",
                    color: "#E0E7FF"
                  }}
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
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm font-light focus:outline-none transition-all disabled:opacity-50"
                  style={{
                    background: "rgba(50, 100, 150, 0.2)",
                    border: "1px solid rgba(0, 200, 255, 0.3)",
                    color: "#E0E7FF"
                  }}
                  data-testid="select-filter-model"
                >
                  <option value="">All Models</option>
                  {availableModels.map(model => (
                    <option key={model} value={model}>{model}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: "1px", background: "rgba(0, 200, 255, 0.1)" }} />

            {/* Year & Mileage */}
            <div className="space-y-4">
              <div className="space-y-3">
                <h3 className="text-sm font-light text-blue-200">Year</h3>
                <div className="flex flex-wrap gap-2">
                  {["2015–2018", "2019–2021", "2022+"].map(year => (
                    <FilterButton
                      key={year}
                      isSelected={selectedYears.includes(year)}
                      onClick={() => toggleFilter(year, selectedYears, setSelectedYears)}
                    >
                      {year}
                    </FilterButton>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-light text-blue-200 flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-cyan-400" />
                  Mileage
                </h3>
                <div className="flex flex-wrap gap-2">
                  {["<50k", "50–100k", "100k+"].map(m => (
                    <FilterButton
                      key={m}
                      isSelected={selectedMileage.includes(m)}
                      onClick={() => toggleFilter(m, selectedMileage, setSelectedMileage)}
                    >
                      {m}
                    </FilterButton>
                  ))}
                </div>
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: "1px", background: "rgba(0, 200, 255, 0.1)" }} />

            {/* Vehicle Specs */}
            <div className="space-y-4">
              <div className="space-y-3">
                <h3 className="text-sm font-light text-blue-200 flex items-center gap-2">
                  <PaletteIcon className="h-4 w-4 text-cyan-400" />
                  Body Type
                </h3>
                <div className="flex flex-wrap gap-2">
                  {bodyTypes.map(type => (
                    <FilterButton
                      key={type}
                      isSelected={selectedBodyTypes.includes(type)}
                      onClick={() => toggleFilter(type, selectedBodyTypes, setSelectedBodyTypes)}
                    >
                      {type}
                    </FilterButton>
                  ))}
                </div>
              </div>

              {fuelTypes.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-light text-blue-200 flex items-center gap-2">
                    <Zap className="h-4 w-4 text-cyan-400" />
                    Fuel Type
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {fuelTypes.map(fuel => (
                      <FilterButton
                        key={fuel}
                        isSelected={selectedFuelTypes.includes(fuel)}
                        onClick={() => toggleFilter(fuel, selectedFuelTypes, setSelectedFuelTypes)}
                      >
                        {fuel}
                      </FilterButton>
                    ))}
                  </div>
                </div>
              )}

              {transmissions.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-light text-blue-200 flex items-center gap-2">
                    <Cog className="h-4 w-4 text-cyan-400" />
                    Transmission
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {transmissions.map(trans => (
                      <FilterButton
                        key={trans}
                        isSelected={selectedTransmissions.includes(trans)}
                        onClick={() => toggleFilter(trans, selectedTransmissions, setSelectedTransmissions)}
                      >
                        {trans}
                      </FilterButton>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Divider */}
            <div style={{ height: "1px", background: "rgba(0, 200, 255, 0.1)" }} />

            {/* Price Range */}
            <div className="space-y-4">
              <h3 className="text-sm font-light text-blue-200 flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-cyan-400" />
                Price Range
              </h3>
              <div className="space-y-3">
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    min="0"
                    value={priceRange[0]}
                    onChange={(e) => setPriceRange([Math.min(Number(e.target.value), priceRange[1]), priceRange[1]])}
                    className="flex-1 px-3 py-2.5 rounded-lg text-xs font-light focus:outline-none"
                    style={{
                      background: "rgba(50, 100, 150, 0.2)",
                      border: "1px solid rgba(0, 200, 255, 0.3)",
                      color: "#E0E7FF"
                    }}
                    placeholder="Min"
                    data-testid="input-price-min"
                  />
                  <span className="text-cyan-400/60 text-xs font-light">–</span>
                  <input
                    type="number"
                    max="500000"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], Math.max(Number(e.target.value), priceRange[0])])}
                    className="flex-1 px-3 py-2.5 rounded-lg text-xs font-light focus:outline-none"
                    style={{
                      background: "rgba(50, 100, 150, 0.2)",
                      border: "1px solid rgba(0, 200, 255, 0.3)",
                      color: "#E0E7FF"
                    }}
                    placeholder="Max"
                    data-testid="input-price-max"
                  />
                </div>
                <div className="px-3 py-2 rounded-lg" style={{ background: "rgba(0, 200, 255, 0.05)" }}>
                  <p className="text-xs text-cyan-300/70 font-light text-center">${priceRange[0].toLocaleString()} – ${priceRange[1].toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: "1px", background: "rgba(0, 200, 255, 0.1)" }} />

            {/* Location */}
            <div className="space-y-3">
              <h3 className="text-sm font-light text-blue-200 flex items-center gap-2">
                <MapPinIcon className="h-4 w-4 text-cyan-400" />
                Location
              </h3>
              <input
                type="text"
                placeholder="City, State..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg text-sm font-light focus:outline-none transition-all"
                style={{
                  background: "rgba(50, 100, 150, 0.2)",
                  border: "1px solid rgba(0, 200, 255, 0.3)",
                  color: "#E0E7FF"
                }}
                data-testid="input-location"
              />
            </div>
          </div>
        </div>

        {/* RIGHT PANEL - Results */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          {/* Spotlight effect */}
          <div style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "500px",
            height: "500px",
            background: "radial-gradient(circle, rgba(0, 200, 255, 0.15) 0%, transparent 70%)",
            filter: "blur(60px)",
            pointerEvents: "none"
          }} />

          <div className="space-y-8 relative z-10">
            {/* Header */}
            <div className="flex items-center justify-between gap-8">
              <div>
                <h2 className="text-4xl font-light" style={{ color: "#E0E7FF" }}>
                  {filteredCars.length}
                </h2>
                <p className="text-sm text-blue-200/60 font-light mt-2">
                  {filteredCars.length === 1 ? "Vehicle" : "Vehicles"} {activeTab === "used" ? "Available" : "Found"}
                </p>
              </div>
              <button
                onClick={() => navigate("/marketplace/list-car")}
                className="px-6 py-3 font-light text-sm rounded-full transition-all flex items-center gap-2 hover:scale-105"
                style={{
                  background: "rgba(0, 200, 255, 0.15)",
                  border: "1px solid rgba(0, 200, 255, 0.4)",
                  color: "#00E5FF",
                  boxShadow: "0 0 20px rgba(0, 200, 255, 0.2)"
                }}
                data-testid="button-list-car"
              >
                <Plus className="h-4 w-4" />
                {activeTab === "used" ? "List Car" : "Contact"}
              </button>
            </div>

            {/* Results */}
            {listingsLoading ? (
              <div className="text-center py-20">
                <p className="text-blue-200/60 font-light">Loading vehicles...</p>
              </div>
            ) : filteredCars.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredCars.map((car: CarListing) => (
                  <div
                    key={car.id}
                    onClick={() => navigate(`/car/${car.id}`)}
                    className="cursor-pointer group rounded-xl overflow-hidden flex flex-col h-full transition-all hover:scale-105"
                    style={{
                      background: "linear-gradient(135deg, rgba(15, 25, 50, 0.6) 0%, rgba(30, 20, 60, 0.6) 100%)",
                      border: "1px solid rgba(0, 200, 255, 0.2)",
                      backdropFilter: "blur(22px)",
                      boxShadow: "0 0 25px rgba(0, 200, 255, 0.1), inset 0 0 15px rgba(0, 200, 255, 0.05)"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "rgba(0, 200, 255, 0.5)";
                      e.currentTarget.style.boxShadow = "0 0 40px rgba(0, 200, 255, 0.25), inset 0 0 20px rgba(0, 200, 255, 0.1)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "rgba(0, 200, 255, 0.2)";
                      e.currentTarget.style.boxShadow = "0 0 25px rgba(0, 200, 255, 0.1), inset 0 0 15px rgba(0, 200, 255, 0.05)";
                    }}
                    data-testid={`card-car-${car.id}`}
                  >
                    <div className="w-full h-48 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 flex items-center justify-center overflow-hidden relative flex-shrink-0">
                      {car.photos?.[0] ? (
                        <img src={car.photos[0]} alt={`${car.year} ${car.make} ${car.model}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <Car className="h-24 w-24 text-cyan-500/20" />
                      )}
                    </div>

                    <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-light group-hover:text-cyan-300 transition-colors line-clamp-2 text-base" style={{ color: "#E0E7FF" }}>
                          {car.year} {car.make} {car.model}
                        </h3>
                        {car.trim && <p className="text-xs text-blue-200/40 mt-1 font-light">{car.trim}</p>}
                      </div>

                      <div className="space-y-2 text-xs font-light" style={{ color: "rgba(150, 200, 255, 0.7)" }}>
                        <div className="flex items-center gap-2">
                          <Gauge className="h-3 w-3 text-cyan-400/60 flex-shrink-0" />
                          <span>{car.mileage.toLocaleString()} miles</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-cyan-400/60 flex-shrink-0" />
                          <span className="truncate">{car.city}, {car.state}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2">
                        <span className="px-3 py-1 text-xs bg-cyan-500/20 text-cyan-300 rounded-full border border-cyan-500/40 font-light">
                          {car.condition}
                        </span>
                        {car.fuelType && (
                          <span className="px-3 py-1 text-xs bg-blue-500/20 text-blue-300 rounded-full border border-blue-500/40 font-light">
                            {car.fuelType}
                          </span>
                        )}
                        {car.bodyType && (
                          <span className="px-3 py-1 text-xs bg-purple-500/20 text-purple-300 rounded-full border border-purple-500/40 font-light">
                            {car.bodyType}
                          </span>
                        )}
                      </div>

                      <div className="pt-4" style={{
                        borderTop: "1px solid rgba(0, 200, 255, 0.1)"
                      }}>
                        <div className="text-2xl font-light" style={{
                          background: "linear-gradient(90deg, #00E5FF 0%, #00B8E6 100%)",
                          backgroundClip: "text",
                          WebkitBackgroundClip: "text",
                          color: "transparent"
                        }}>
                          ${(car.price / 100).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center max-w-md" style={{
                  background: "linear-gradient(135deg, rgba(15, 25, 50, 0.5) 0%, rgba(30, 20, 60, 0.5) 100%)",
                  border: "1px solid rgba(0, 200, 255, 0.2)",
                  backdropFilter: "blur(25px)",
                  borderRadius: "24px",
                  padding: "48px 32px",
                  boxShadow: "0 0 40px rgba(0, 200, 255, 0.15), inset 0 0 20px rgba(0, 200, 255, 0.05)"
                }}>
                  <div className="inline-flex items-center justify-center mb-6" style={{
                    width: "80px",
                    height: "80px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, rgba(0, 200, 255, 0.2) 0%, rgba(150, 100, 255, 0.15) 100%)",
                    border: "1px solid rgba(0, 200, 255, 0.3)",
                    boxShadow: "0 0 20px rgba(0, 200, 255, 0.2)"
                  }}>
                    <Car className="h-10 w-10 text-cyan-400/70" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-2xl font-light mb-2" style={{ color: "#E0E7FF" }}>No vehicles found</h3>
                  <p className="text-blue-200/70 font-light mb-4">We couldn't find any vehicles matching your current filters.</p>
                  <div className="space-y-2 text-sm text-blue-200/60 font-light">
                    <p>Try adjusting:</p>
                    <ul className="space-y-1 text-left">
                      <li>• Price range or budget</li>
                      <li>• Year, mileage, or body type</li>
                      <li>• Location or fuel type</li>
                    </ul>
                  </div>
                  <button
                    onClick={resetFilters}
                    className="mt-6 px-6 py-2.5 rounded-lg font-light text-sm transition-all"
                    style={{
                      background: "rgba(0, 200, 255, 0.15)",
                      border: "1px solid rgba(0, 200, 255, 0.4)",
                      color: "#00E5FF"
                    }}
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          33% { transform: translateY(-20px) translateX(10px); }
          66% { transform: translateY(10px) translateX(-10px); }
        }
      `}</style>
    </div>
  );
}
