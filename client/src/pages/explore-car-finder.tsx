import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Car, Plus, MapPin, Gauge, Store, Zap, Cog, PaletteIcon, DollarSign, MapPinIcon, RotateCcw } from "lucide-react";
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

  return (
    <div className="min-h-screen" style={{
      background: "linear-gradient(180deg, #0E0E0F 0%, #0A0A0B 50%, #050506 100%)",
      backgroundAttachment: "fixed"
    }}>
      {/* Soft radial highlight at top */}
      <div style={{
        position: "fixed",
        top: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "600px",
        height: "400px",
        background: "radial-gradient(circle, rgba(255, 255, 255, 0.04) 0%, transparent 70%)",
        pointerEvents: "none",
        zIndex: 0
      }} />

      <div className="relative z-10">
        {/* Header Section */}
        <div className="px-8 pt-8 pb-4">
          <h1 className="text-5xl font-light mb-6" style={{ color: "rgba(255, 255, 255, 0.92)" }}>
            Car Finder
          </h1>

          {/* Clean Tabs Under Title */}
          <div className="flex gap-8">
            {["used", "new", ...(isAuthenticated ? ["seller"] : [])].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as MarketplaceTab)}
                className="py-3 font-light text-sm transition-all relative"
                style={{
                  color: activeTab === tab ? "rgba(255, 255, 255, 0.92)" : "rgba(255, 255, 255, 0.55)",
                  borderBottom: activeTab === tab ? "1.5px solid #0A84FF" : "1.5px solid transparent"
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
        <div className="flex gap-8 px-8 pb-8 h-[calc(100vh-220px)]">
          {/* LEFT - Filters Panel */}
          <div className="w-[480px] flex-shrink-0" style={{
            background: "rgba(255, 255, 255, 0.04)",
            backdropFilter: "blur(24px)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "20px",
            padding: "28px",
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)"
          }} className="overflow-y-auto">
            <div className="space-y-7">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-light" style={{ color: "rgba(255, 255, 255, 0.92)" }}>Filters</h2>
                {activeFilterCount > 0 && (
                  <button
                    onClick={resetFilters}
                    className="p-2 rounded-lg transition-all"
                    style={{
                      background: "rgba(255, 255, 255, 0.06)",
                      color: "rgba(255, 255, 255, 0.55)",
                      border: "1px solid rgba(255, 255, 255, 0.1)"
                    }}
                    data-testid="button-reset-filters"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Make & Model */}
              <div className="space-y-3">
                <h3 className="text-sm font-light" style={{ color: "rgba(255, 255, 255, 0.92)" }}>Make & Model</h3>
                <div className="space-y-2.5">
                  <select
                    value={selectedMake}
                    onChange={(e) => {
                      setSelectedMake(e.target.value);
                      setSelectedModel("");
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg text-sm font-light focus:outline-none"
                    style={{
                      background: "rgba(255, 255, 255, 0.06)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      color: "rgba(255, 255, 255, 0.92)"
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
                    className="w-full px-3.5 py-2.5 rounded-lg text-sm font-light focus:outline-none disabled:opacity-50"
                    style={{
                      background: "rgba(255, 255, 255, 0.06)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      color: "rgba(255, 255, 255, 0.92)"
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
              <div style={{ height: "1px", background: "rgba(255, 255, 255, 0.06)" }} />

              {/* Year */}
              <div className="space-y-3">
                <h3 className="text-sm font-light" style={{ color: "rgba(255, 255, 255, 0.92)" }}>Year</h3>
                <div className="flex flex-wrap gap-2">
                  {["2015–2018", "2019–2021", "2022+"].map(year => (
                    <button
                      key={year}
                      onClick={() => toggleFilter(year, selectedYears, setSelectedYears)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-light transition-all"
                      style={{
                        background: selectedYears.includes(year) ? "rgba(10, 132, 255, 0.12)" : "rgba(255, 255, 255, 0.06)",
                        border: selectedYears.includes(year) ? "1px solid rgba(10, 132, 255, 0.3)" : "1px solid rgba(255, 255, 255, 0.1)",
                        color: selectedYears.includes(year) ? "#0A84FF" : "rgba(255, 255, 255, 0.7)"
                      }}
                      data-testid={`button-filter-year-${year}`}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mileage */}
              <div className="space-y-3">
                <h3 className="text-sm font-light" style={{ color: "rgba(255, 255, 255, 0.92)" }}>Mileage</h3>
                <div className="flex flex-wrap gap-2">
                  {["<50k", "50–100k", "100k+"].map(m => (
                    <button
                      key={m}
                      onClick={() => toggleFilter(m, selectedMileage, setSelectedMileage)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-light transition-all"
                      style={{
                        background: selectedMileage.includes(m) ? "rgba(10, 132, 255, 0.12)" : "rgba(255, 255, 255, 0.06)",
                        border: selectedMileage.includes(m) ? "1px solid rgba(10, 132, 255, 0.3)" : "1px solid rgba(255, 255, 255, 0.1)",
                        color: selectedMileage.includes(m) ? "#0A84FF" : "rgba(255, 255, 255, 0.7)"
                      }}
                      data-testid={`button-filter-mileage-${m}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div style={{ height: "1px", background: "rgba(255, 255, 255, 0.06)" }} />

              {/* Body Type */}
              <div className="space-y-3">
                <h3 className="text-sm font-light flex items-center gap-2" style={{ color: "rgba(255, 255, 255, 0.92)" }}>
                  <PaletteIcon className="h-4 w-4" style={{ color: "rgba(255, 255, 255, 0.55)" }} />
                  Body Type
                </h3>
                <div className="flex flex-wrap gap-2">
                  {bodyTypes.map(type => (
                    <button
                      key={type}
                      onClick={() => toggleFilter(type, selectedBodyTypes, setSelectedBodyTypes)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-light transition-all"
                      style={{
                        background: selectedBodyTypes.includes(type) ? "rgba(10, 132, 255, 0.12)" : "rgba(255, 255, 255, 0.06)",
                        border: selectedBodyTypes.includes(type) ? "1px solid rgba(10, 132, 255, 0.3)" : "1px solid rgba(255, 255, 255, 0.1)",
                        color: selectedBodyTypes.includes(type) ? "#0A84FF" : "rgba(255, 255, 255, 0.7)"
                      }}
                      data-testid={`button-filter-type-${type}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fuel Type */}
              {fuelTypes.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-light flex items-center gap-2" style={{ color: "rgba(255, 255, 255, 0.92)" }}>
                    <Zap className="h-4 w-4" style={{ color: "rgba(255, 255, 255, 0.55)" }} />
                    Fuel Type
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {fuelTypes.map(fuel => (
                      <button
                        key={fuel}
                        onClick={() => toggleFilter(fuel, selectedFuelTypes, setSelectedFuelTypes)}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-light transition-all"
                        style={{
                          background: selectedFuelTypes.includes(fuel) ? "rgba(10, 132, 255, 0.12)" : "rgba(255, 255, 255, 0.06)",
                          border: selectedFuelTypes.includes(fuel) ? "1px solid rgba(10, 132, 255, 0.3)" : "1px solid rgba(255, 255, 255, 0.1)",
                          color: selectedFuelTypes.includes(fuel) ? "#0A84FF" : "rgba(255, 255, 255, 0.7)"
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
                <div className="space-y-3">
                  <h3 className="text-sm font-light flex items-center gap-2" style={{ color: "rgba(255, 255, 255, 0.92)" }}>
                    <Cog className="h-4 w-4" style={{ color: "rgba(255, 255, 255, 0.55)" }} />
                    Transmission
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {transmissions.map(trans => (
                      <button
                        key={trans}
                        onClick={() => toggleFilter(trans, selectedTransmissions, setSelectedTransmissions)}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-light transition-all"
                        style={{
                          background: selectedTransmissions.includes(trans) ? "rgba(10, 132, 255, 0.12)" : "rgba(255, 255, 255, 0.06)",
                          border: selectedTransmissions.includes(trans) ? "1px solid rgba(10, 132, 255, 0.3)" : "1px solid rgba(255, 255, 255, 0.1)",
                          color: selectedTransmissions.includes(trans) ? "#0A84FF" : "rgba(255, 255, 255, 0.7)"
                        }}
                        data-testid={`button-filter-transmission-${trans}`}
                      >
                        {trans}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Divider */}
              <div style={{ height: "1px", background: "rgba(255, 255, 255, 0.06)" }} />

              {/* Price Range */}
              <div className="space-y-3">
                <h3 className="text-sm font-light flex items-center gap-2" style={{ color: "rgba(255, 255, 255, 0.92)" }}>
                  <DollarSign className="h-4 w-4" style={{ color: "rgba(255, 255, 255, 0.55)" }} />
                  Price Range
                </h3>
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    min="0"
                    value={priceRange[0]}
                    onChange={(e) => setPriceRange([Math.min(Number(e.target.value), priceRange[1]), priceRange[1]])}
                    className="flex-1 px-3 py-2 rounded-lg text-xs font-light focus:outline-none"
                    style={{
                      background: "rgba(255, 255, 255, 0.06)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      color: "rgba(255, 255, 255, 0.92)"
                    }}
                    placeholder="Min"
                    data-testid="input-price-min"
                  />
                  <span style={{ color: "rgba(255, 255, 255, 0.55)" }}>–</span>
                  <input
                    type="number"
                    max="500000"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], Math.max(Number(e.target.value), priceRange[0])])}
                    className="flex-1 px-3 py-2 rounded-lg text-xs font-light focus:outline-none"
                    style={{
                      background: "rgba(255, 255, 255, 0.06)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      color: "rgba(255, 255, 255, 0.92)"
                    }}
                    placeholder="Max"
                    data-testid="input-price-max"
                  />
                </div>
                <p className="text-xs font-light" style={{ color: "rgba(255, 255, 255, 0.55)" }}>
                  ${priceRange[0].toLocaleString()} – ${priceRange[1].toLocaleString()}
                </p>
              </div>

              {/* Divider */}
              <div style={{ height: "1px", background: "rgba(255, 255, 255, 0.06)" }} />

              {/* Location */}
              <div className="space-y-3">
                <h3 className="text-sm font-light flex items-center gap-2" style={{ color: "rgba(255, 255, 255, 0.92)" }}>
                  <MapPinIcon className="h-4 w-4" style={{ color: "rgba(255, 255, 255, 0.55)" }} />
                  Location
                </h3>
                <input
                  type="text"
                  placeholder="City, State..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm font-light focus:outline-none"
                  style={{
                    background: "rgba(255, 255, 255, 0.06)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    color: "rgba(255, 255, 255, 0.92)"
                  }}
                  data-testid="input-location"
                />
              </div>
            </div>
          </div>

          {/* RIGHT - Results */}
          <div className="flex-1 flex flex-col" style={{
            background: "rgba(255, 255, 255, 0.04)",
            backdropFilter: "blur(22px)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "20px",
            padding: "28px",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.05)"
          }}>
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-4xl font-light" style={{ color: "rgba(255, 255, 255, 0.92)" }}>
                  {filteredCars.length}
                </h2>
                <p className="text-sm font-light mt-1" style={{ color: "rgba(255, 255, 255, 0.55)" }}>
                  {filteredCars.length === 1 ? "Vehicle" : "Vehicles"} {activeTab === "used" ? "available" : "found"}
                </p>
              </div>
              <button
                onClick={() => navigate("/marketplace/list-car")}
                className="px-6 py-2.5 rounded-lg font-light text-sm transition-all flex items-center gap-2"
                style={{
                  background: "rgba(10, 132, 255, 0.1)",
                  border: "1px solid rgba(10, 132, 255, 0.3)",
                  color: "#0A84FF"
                }}
                data-testid="button-list-car"
              >
                <Plus className="h-4 w-4" />
                List Car
              </button>
            </div>

            {/* Results Grid */}
            <div className="flex-1 overflow-y-auto">
              {listingsLoading ? (
                <div className="flex items-center justify-center h-full">
                  <p className="font-light" style={{ color: "rgba(255, 255, 255, 0.55)" }}>Loading vehicles...</p>
                </div>
              ) : filteredCars.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pr-2">
                  {filteredCars.map((car: CarListing) => (
                    <button
                      key={car.id}
                      onClick={() => navigate(`/car/${car.id}`)}
                      className="text-left rounded-lg overflow-hidden transition-all"
                      style={{
                        background: "rgba(255, 255, 255, 0.04)",
                        border: "1px solid rgba(255, 255, 255, 0.08)",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
                        e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.12)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "rgba(255, 255, 255, 0.04)";
                        e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                      }}
                      data-testid={`card-car-${car.id}`}
                    >
                      <div className="w-full h-40 bg-gradient-to-br from-white/5 to-white/2 flex items-center justify-center overflow-hidden">
                        {car.photos?.[0] ? (
                          <img src={car.photos[0]} alt={`${car.year} ${car.make} ${car.model}`} className="w-full h-full object-cover" />
                        ) : (
                          <Car className="h-16 w-16" style={{ color: "rgba(255, 255, 255, 0.1)" }} />
                        )}
                      </div>

                      <div className="p-4 space-y-3">
                        <div>
                          <h3 className="font-light" style={{ color: "rgba(255, 255, 255, 0.92)" }}>
                            {car.year} {car.make} {car.model}
                          </h3>
                          {car.trim && <p className="text-xs font-light mt-0.5" style={{ color: "rgba(255, 255, 255, 0.55)" }}>{car.trim}</p>}
                        </div>

                        <div className="space-y-1 text-xs font-light" style={{ color: "rgba(255, 255, 255, 0.55)" }}>
                          <div className="flex items-center gap-2">
                            <Gauge className="h-3 w-3 flex-shrink-0" />
                            <span>{car.mileage.toLocaleString()} miles</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3 w-3 flex-shrink-0" />
                            <span className="truncate">{car.city}, {car.state}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-2">
                          <span className="px-2.5 py-1 text-xs rounded-md font-light" style={{
                            background: "rgba(10, 132, 255, 0.1)",
                            border: "1px solid rgba(10, 132, 255, 0.2)",
                            color: "rgba(10, 132, 255, 0.8)"
                          }}>
                            {car.condition}
                          </span>
                          {car.fuelType && (
                            <span className="px-2.5 py-1 text-xs rounded-md font-light" style={{
                              background: "rgba(255, 255, 255, 0.05)",
                              border: "1px solid rgba(255, 255, 255, 0.1)",
                              color: "rgba(255, 255, 255, 0.7)"
                            }}>
                              {car.fuelType}
                            </span>
                          )}
                        </div>

                        <div className="pt-2" style={{ borderTop: "1px solid rgba(255, 255, 255, 0.06)" }}>
                          <p className="font-light text-lg" style={{ color: "rgba(255, 255, 255, 0.92)" }}>
                            ${(car.price / 100).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center max-w-sm">
                    <div className="inline-flex items-center justify-center mb-4" style={{
                      width: "64px",
                      height: "64px",
                      borderRadius: "50%",
                      background: "rgba(255, 255, 255, 0.06)",
                      border: "1px solid rgba(255, 255, 255, 0.1)"
                    }}>
                      <Car className="h-8 w-8" style={{ color: "rgba(255, 255, 255, 0.3)" }} />
                    </div>
                    <h3 className="text-lg font-light mb-2" style={{ color: "rgba(255, 255, 255, 0.92)" }}>No vehicles found</h3>
                    <p className="text-sm font-light mb-4" style={{ color: "rgba(255, 255, 255, 0.55)" }}>
                      Try adjusting your filters to find what you're looking for.
                    </p>
                    <button
                      onClick={resetFilters}
                      className="px-4 py-2 rounded-lg font-light text-sm transition-all"
                      style={{
                        background: "rgba(10, 132, 255, 0.1)",
                        border: "1px solid rgba(10, 132, 255, 0.3)",
                        color: "#0A84FF"
                      }}
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
