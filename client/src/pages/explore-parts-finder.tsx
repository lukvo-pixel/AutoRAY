import { useState, useMemo, useEffect } from "react";
import { Search, MapPin, Sparkles, ShoppingCart, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Vehicle, MaintenanceRecord } from "@shared/schema";
import { generatePartRecommendations } from "@/lib/recommendations";
import { getStoreURL } from "@/lib/urlBuilders";

interface Part {
  id: string;
  name: string;
  category: string;
  price: number;
  retailer: string;
  rating: number;
  inStock: boolean;
  link: string;
}

const SAMPLE_PARTS: Part[] = [
  { id: "1", name: "Battery", category: "Electrical", price: 119, retailer: "AutoZone", rating: 4.8, inStock: true, link: "#" },
  { id: "2", name: "Oil Filter", category: "Filters", price: 9, retailer: "Walmart", rating: 4.5, inStock: true, link: "#" },
  { id: "3", name: "Brake Pads", category: "Brakes", price: 54, retailer: "O'Reilly", rating: 4.7, inStock: true, link: "#" },
  { id: "4", name: "Air Filter", category: "Filters", price: 15, retailer: "NAPA", rating: 4.6, inStock: true, link: "#" },
  { id: "5", name: "Spark Plugs", category: "Ignition", price: 22, retailer: "RockAuto", rating: 4.4, inStock: true, link: "#" },
  { id: "6", name: "Windshield Wipers", category: "Wipers", price: 18, retailer: "Amazon", rating: 4.3, inStock: true, link: "#" },
  { id: "7", name: "Transmission Fluid", category: "Fluids", price: 28, retailer: "NAPA", rating: 4.6, inStock: true, link: "#" },
  { id: "8", name: "Cabin Air Filter", category: "Filters", price: 24, retailer: "Walmart", rating: 4.4, inStock: true, link: "#" },
  { id: "9", name: "Coolant", category: "Fluids", price: 32, retailer: "AutoZone", rating: 4.7, inStock: true, link: "#" },
  { id: "10", name: "Brake Fluid", category: "Fluids", price: 12, retailer: "O'Reilly", rating: 4.5, inStock: true, link: "#" },
  { id: "11", name: "Power Steering Fluid", category: "Fluids", price: 14, retailer: "NAPA", rating: 4.6, inStock: true, link: "#" },
  { id: "12", name: "Engine Oil", category: "Oil", price: 35, retailer: "Walmart", rating: 4.6, inStock: true, link: "#" },
];

const SUPPLIERS = [
  { id: "autozone", name: "AutoZone", icon: "AZ" },
  { id: "oreilly", name: "O'Reilly", icon: "OR" },
  { id: "napa", name: "NAPA", icon: "NA" },
  { id: "amazon", name: "Amazon", icon: "AM" },
  { id: "rockauto", name: "RockAuto", icon: "RA" },
  { id: "walmart", name: "Walmart", icon: "WM" },
];

const FILTERS = [
  { id: "price", label: "Price" },
  { id: "instock", label: "In Stock" },
  { id: "oem", label: "OEM Only" },
  { id: "allsources", label: "All Sources" },
  { id: "deals", label: "Deals" },
];

export default function ExplorePartsFinder() {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [activeSuppliers, setActiveSuppliers] = useState<Set<string>>(new Set(SUPPLIERS.map(s => s.id)));
  const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  // Read search from URL params on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const searchParam = params.get("search");
    if (searchParam) {
      setSearchQuery(decodeURIComponent(searchParam));
    }
  }, []);

  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const { data: allMaintenance = [] } = useQuery<MaintenanceRecord[]>({
    queryKey: ["/api/maintenance"],
  });

  const { data: allParts = [] } = useQuery<Part[]>({
    queryKey: ["/api/marketplace/parts"],
  });

  const displayParts = allParts.length > 0 ? allParts : SAMPLE_PARTS;

  const filteredParts = useMemo(() => {
    let result = displayParts.filter((part) => {
      const matchesSearch = !searchQuery || 
        part.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        part.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesSupplier = activeSuppliers.has(part.retailer.toLowerCase().replace(/[']/g, "").replace(/\s+/g, ""));
      
      const matchesInStock = !activeFilters.has("instock") || part.inStock;

      return matchesSearch && matchesSupplier && matchesInStock;
    });

    if (activeFilters.has("price")) {
      result.sort((a, b) => a.price - b.price);
    }

    return result;
  }, [displayParts, searchQuery, activeSuppliers, activeFilters]);

  // Generate AI recommendations from dashboard data
  const activeVehicle = vehicles[0];
  const vehicleMaintenance = allMaintenance.filter(m => activeVehicle && m.vehicleId === activeVehicle.id);
  const aiRecommendations = activeVehicle ? generatePartRecommendations(activeVehicle, vehicleMaintenance) : [];

  const topPick = displayParts.reduce((best, current) => 
    current.rating > (best?.rating || 0) ? current : best
  );

  const handleShopClick = (part: Part) => {
    toast({
      title: "Opening retailer",
      description: `${part.name} from ${part.retailer}`,
    });
  };

  const toggleSupplier = (supplierId: string) => {
    const newSuppliers = new Set(activeSuppliers);
    if (newSuppliers.has(supplierId)) {
      newSuppliers.delete(supplierId);
    } else {
      newSuppliers.add(supplierId);
    }
    setActiveSuppliers(newSuppliers);
  };

  const toggleFilter = (filterId: string) => {
    const newFilters = new Set(activeFilters);
    if (newFilters.has(filterId)) {
      newFilters.delete(filterId);
    } else {
      newFilters.add(filterId);
    }
    setActiveFilters(newFilters);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-950 via-slate-920 to-slate-950 p-4 md:p-6">
      {/* Compact Header */}
      <div className="mb-5">
        <h1 className="text-lg font-semibold text-white">Parts Finder</h1>
      </div>

      {/* Unified Search Bar - 70-80% width, pill shape, height ~52px */}
      <div className="mb-4 flex justify-center">
        <div className="w-full max-w-2xl flex gap-2 items-center">
          <div
            className="flex-1 flex items-center gap-2 px-4 py-3 rounded-full border border-white/7 transition-all hover:border-white/12 focus-within:border-white/15"
            style={{
              background: "rgba(255, 255, 255, 0.05)",
              backdropFilter: "blur(12px)",
              boxShadow: "inset 0 1px 2px rgba(59, 130, 246, 0.1)",
            }}
            data-testid="search-bar-container"
          >
            <Search className="w-4 h-4 text-white/40 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search parts…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-white placeholder-white/40 text-sm outline-none"
              data-testid="input-search-parts"
            />
          </div>

          <div
            className="flex items-center gap-2 px-4 py-3 rounded-full border border-white/7 w-40 transition-all hover:border-white/12 focus-within:border-white/15"
            style={{
              background: "rgba(255, 255, 255, 0.05)",
              backdropFilter: "blur(12px)",
            }}
            data-testid="location-bar-container"
          >
            <MapPin className="w-4 h-4 text-white/40 flex-shrink-0" />
            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="flex-1 bg-transparent text-white placeholder-white/40 text-sm outline-none"
              data-testid="input-location"
            />
          </div>
        </div>
      </div>

      {/* Filter Chips Row */}
      <div className="mb-4 flex justify-center">
        <div className="flex flex-wrap gap-2 justify-center">
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              onClick={() => toggleFilter(filter.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeFilters.has(filter.id)
                  ? "bg-white/15 border border-white/25 text-white"
                  : "bg-white/5 border border-white/8 text-white/70 hover:bg-white/10 hover:border-white/12"
              }`}
              style={{ backdropFilter: "blur(12px)" }}
              data-testid={`filter-chip-${filter.id}`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Supplier Pills - Compact Horizontal Row (40-48px height) */}
      <div className="mb-4 flex justify-center">
        <div className="flex gap-2 flex-wrap justify-center">
          {SUPPLIERS.map((supplier) => (
            <button
              key={supplier.id}
              onClick={() => toggleSupplier(supplier.id)}
              className={`w-12 h-12 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-200 ${
                activeSuppliers.has(supplier.id)
                  ? "border border-white/20 text-white scale-105"
                  : "border border-white/8 text-white/60 hover:scale-105 hover:border-white/12"
              }`}
              style={{
                background: activeSuppliers.has(supplier.id) 
                  ? "rgba(255, 255, 255, 0.12)" 
                  : "rgba(255, 255, 255, 0.05)",
                backdropFilter: "blur(12px)",
              }}
              title={supplier.name}
              data-testid={`supplier-pill-${supplier.id}`}
            >
              {supplier.icon}
            </button>
          ))}
        </div>
      </div>

      {/* EvoSync Recommendations - Compact Horizontal Card */}
      {topPick && (
        <div
          className="mb-4 mx-auto max-w-2xl p-3 rounded-xl border border-white/8 transition-all hover:border-white/15"
          style={{
            background: "rgba(255, 255, 255, 0.05)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
          }}
          data-testid="evosync-recommendations"
        >
          <div className="flex items-center gap-3">
            <Sparkles className="w-4 h-4 text-white/60 flex-shrink-0" />
            <span className="text-xs text-white/50 font-medium">EvoSync Recommendations</span>
            <div className="flex-1 h-px bg-gradient-to-r from-white/5 to-transparent"></div>
            <div className="text-right">
              <p className="text-xs text-white/70 font-medium">{topPick.name}</p>
              <p className="text-sm font-semibold text-white">${topPick.price}</p>
              <div className="flex items-center justify-end gap-2 mt-1">
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-white/70">
                  {topPick.retailer}
                </span>
                <span className="text-xs text-white/60">★ {topPick.rating}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Grid - 3-4 Columns, Compact Cards (230-250px) */}
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredParts.map((part) => (
            <div
              key={part.id}
              onClick={() => handleShopClick(part)}
              className="rounded-lg p-3 border border-white/8 transition-all hover:border-white/15 cursor-pointer group"
              style={{
                background: "rgba(255, 255, 255, 0.05)",
                backdropFilter: "blur(12px)",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
                minHeight: "280px",
              }}
              data-testid={`part-card-${part.id}`}
            >
              {/* Image Placeholder */}
              <div className="w-full aspect-square rounded-md bg-gradient-to-br from-white/10 to-white/5 border border-white/8 flex items-center justify-center mb-3 group-hover:from-white/15 group-hover:to-white/10 transition-colors">
                <ShoppingCart className="w-6 h-6 text-white/30" />
              </div>

              {/* Part Name */}
              <h3 className="text-sm font-semibold text-white mb-1 truncate group-hover:text-white/90 transition">
                {part.name}
              </h3>
              <p className="text-xs text-white/50 mb-2 truncate">{part.category}</p>

              {/* Price */}
              <p className="text-base font-bold text-white mb-2">${part.price}</p>

              {/* Supplier & Rating */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 border border-white/12 text-white/70 truncate">
                  {part.retailer}
                </span>
                <span className="text-xs text-white/60 flex-shrink-0">★ {part.rating}</span>
              </div>

              {/* Stock Status */}
              <span className={`text-xs font-medium ${part.inStock ? "text-emerald-400" : "text-red-400/70"}`}>
                {part.inStock ? "In Stock" : "Out of Stock"}
              </span>

              {/* Visit Store Button */}
              <a
                href={getStoreURL(part.retailer, part.name, activeVehicle ? { year: activeVehicle.year, make: activeVehicle.make, model: activeVehicle.model } : undefined)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="mt-3 w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-all bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 hover:bg-cyan-500/25 hover:border-cyan-400/50"
                data-testid={`button-visit-store-${part.id}`}
              >
                <ExternalLink className="w-3 h-3" />
                Visit Store
              </a>
            </div>
          ))}
        </div>

        {filteredParts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-white/50 text-sm">No parts found</p>
          </div>
        )}
      </div>
    </div>
  );
}
