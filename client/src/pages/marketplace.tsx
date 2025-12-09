import { useState, useMemo } from "react";
import { Search, MapPin, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Vehicle } from "@shared/schema";

interface Part {
  id: string;
  name: string;
  category: string;
  price: number;
  retailer: string;
  rating: number;
  inStock: boolean;
  link: string;
  image?: string;
}

// Sample parts for demonstration
const SAMPLE_PARTS: Part[] = [
  {
    id: "1",
    name: "Battery",
    category: "Electrical",
    price: 119,
    retailer: "AutoZone",
    rating: 4.8,
    inStock: true,
    link: "https://www.autozone.com",
  },
  {
    id: "2",
    name: "Oil Filter",
    category: "Oil & Filters",
    price: 9,
    retailer: "Walmart",
    rating: 4.5,
    inStock: true,
    link: "https://www.walmart.com",
  },
  {
    id: "3",
    name: "Brake Pads",
    category: "Brakes",
    price: 54,
    retailer: "O'Reilly",
    rating: 4.7,
    inStock: true,
    link: "https://www.oreillyauto.com",
  },
  {
    id: "4",
    name: "Air Filter",
    category: "Air Filters",
    price: 15,
    retailer: "NAPA",
    rating: 4.6,
    inStock: true,
    link: "https://www.napaonline.com",
  },
  {
    id: "5",
    name: "Spark Plugs",
    category: "Spark Plugs",
    price: 22,
    retailer: "RockAuto",
    rating: 4.4,
    inStock: true,
    link: "https://www.rockauto.com",
  },
  {
    id: "6",
    name: "Windshield Wipers",
    category: "Wipers",
    price: 18,
    retailer: "Amazon",
    rating: 4.3,
    inStock: true,
    link: "https://www.amazon.com",
  },
  {
    id: "7",
    name: "Transmission Fluid",
    category: "Fluids",
    price: 28,
    retailer: "NAPA",
    rating: 4.6,
    inStock: true,
    link: "https://www.napaonline.com",
  },
  {
    id: "8",
    name: "Cabin Air Filter",
    category: "Air Filters",
    price: 24,
    retailer: "Walmart",
    rating: 4.4,
    inStock: true,
    link: "https://www.walmart.com",
  },
  {
    id: "9",
    name: "Coolant",
    category: "Fluids",
    price: 32,
    retailer: "AutoZone",
    rating: 4.7,
    inStock: true,
    link: "https://www.autozone.com",
  },
];

const EXAMPLE_SEARCHES = ["battery", "brakes", "oil filter", "spark plugs", "air filter", "wipers"];
const FILTER_OPTIONS = [
  { id: "price", label: "Price: Low to High" },
  { id: "instock", label: "In Stock" },
  { id: "oem", label: "OEM" },
  { id: "allsources", label: "All Sources" },
  { id: "nearby", label: "Nearby Deals" },
];

export default function Marketplace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  // Fetch user vehicles
  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  // Fetch marketplace parts
  const { data: allParts = [] } = useQuery<Part[]>({
    queryKey: ["/api/marketplace/parts"],
  });

  const displayParts = allParts.length > 0 ? allParts : SAMPLE_PARTS;

  // Filter parts based on search and filters
  const filteredParts = useMemo(() => {
    let result = displayParts.filter((part) => {
      const matchesSearch =
        searchQuery === "" ||
        part.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        part.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesInStock = !selectedFilters.has("instock") || part.inStock;

      return matchesSearch && matchesInStock;
    });

    if (selectedFilters.has("price")) {
      result.sort((a, b) => a.price - b.price);
    }

    return result;
  }, [displayParts, searchQuery, selectedFilters]);

  // Find a featured part (highest rated)
  const featuredPart = displayParts.reduce((best, current) =>
    current.rating > (best?.rating || 0) ? current : best
  );

  const handleShopClick = (part: Part) => {
    window.open(part.link, "_blank");
    toast({
      title: "Opening retailer",
      description: `Redirecting to ${part.retailer}...`,
    });
  };

  const toggleFilter = (filterId: string) => {
    const newFilters = new Set(selectedFilters);
    if (newFilters.has(filterId)) {
      newFilters.delete(filterId);
    } else {
      newFilters.add(filterId);
    }
    setSelectedFilters(newFilters);
  };

  const handleExampleSearch = (example: string) => {
    setSearchQuery(example);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-3 md:p-4">
      {/* Header */}
      <div className="mb-3">
        <h1 className="text-xl font-semibold text-white">Parts Finder</h1>
        <p className="text-xs text-white/50 mt-0.5">Find the right parts at the best prices</p>
      </div>

      {/* Search & Location Bar - Compact Marketplace Style */}
      <div className="mb-3 flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 pointer-events-none" />
          <Input
            placeholder="Search parts…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-3 py-2 bg-white/8 border border-white/12 text-white placeholder-white/40 text-sm rounded-xl focus:border-white/25 focus:bg-white/12 transition-all"
            style={{ backdropFilter: "blur(20px)" }}
            data-testid="input-marketplace-search"
          />
        </div>
        <div className="relative w-32">
          <MapPin className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 pointer-events-none" />
          <Input
            placeholder="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="pl-8 pr-3 py-2 bg-white/8 border border-white/12 text-white placeholder-white/40 text-sm rounded-xl focus:border-white/25 focus:bg-white/12 transition-all"
            style={{ backdropFilter: "blur(20px)" }}
            data-testid="input-marketplace-location"
          />
        </div>
      </div>

      {/* Example Searches - Centered Chips */}
      <div className="mb-4 flex justify-center flex-wrap gap-1.5">
        {EXAMPLE_SEARCHES.map((example) => (
          <button
            key={example}
            onClick={() => handleExampleSearch(example)}
            className="px-2.5 py-1 rounded-full text-xs bg-white/6 hover:bg-white/12 border border-white/10 text-white/70 transition-colors"
            style={{ backdropFilter: "blur(12px)" }}
            data-testid={`chip-example-${example}`}
          >
            {example}
          </button>
        ))}
      </div>

      {/* Filter Chips - Compact Row */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {FILTER_OPTIONS.map((filter) => (
          <button
            key={filter.id}
            onClick={() => toggleFilter(filter.id)}
            className={`px-2.5 py-1 rounded-full text-xs transition-all ${
              selectedFilters.has(filter.id)
                ? "bg-white/15 border border-white/30 text-white"
                : "bg-white/6 border border-white/10 text-white/70 hover:bg-white/10"
            }`}
            style={{ backdropFilter: "blur(12px)" }}
            data-testid={`chip-filter-${filter.id}`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* EvoSync Recommends - Featured Card */}
      {featuredPart && (
        <div
          className="mb-4 p-3 rounded-xl border border-white/12 hover:border-white/20 transition-all group cursor-pointer"
          style={{ background: "rgba(30, 41, 59, 0.35)", backdropFilter: "blur(20px)" }}
          onClick={() => handleShopClick(featuredPart)}
          data-testid="card-evosync-featured"
        >
          <div className="flex items-start gap-3">
            {/* Icon */}
            <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center border border-white/10 group-hover:bg-white/15 transition-colors">
              <Sparkles className="w-5 h-5 text-white/70" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-white/50 font-medium">EvoSync Recommends</span>
              </div>
              <h3 className="text-sm font-semibold text-white truncate">{featuredPart.name}</h3>
              <p className="text-xs text-white/50 mb-2">{featuredPart.category}</p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-white">${featuredPart.price}</span>
                  <span className="text-xs px-1.5 py-0.5 rounded-full bg-white/10 border border-white/10 text-white/70">
                    {featuredPart.retailer}
                  </span>
                </div>
                <span className="text-xs text-white/60">★ {featuredPart.rating}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Grid - 3 Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredParts.map((part) => (
          <div
            key={part.id}
            className="rounded-xl p-3 border border-white/12 hover:border-white/20 transition-all group cursor-pointer"
            style={{ background: "rgba(30, 41, 59, 0.35)", backdropFilter: "blur(20px)" }}
            onClick={() => handleShopClick(part)}
            data-testid={`card-part-${part.id}`}
          >
            {/* Image Placeholder */}
            <div className="w-full aspect-square rounded-lg bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center mb-2 group-hover:border-white/15 transition-colors">
              <div className="text-white/30 text-2xl">⚙</div>
            </div>

            {/* Part Info */}
            <h3 className="text-sm font-semibold text-white truncate group-hover:text-white/90 transition">{part.name}</h3>
            <p className="text-xs text-white/50 mb-2 truncate">{part.category}</p>

            {/* Price & Supplier */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-base font-bold text-white">${part.price}</span>
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-white/10 border border-white/10 text-white/70 truncate">
                {part.retailer}
              </span>
            </div>

            {/* Rating & Availability */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/60">★ {part.rating}</span>
              <span className={part.inStock ? "text-emerald-400" : "text-red-400/70"}>
                {part.inStock ? "In Stock" : "Out of Stock"}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {filteredParts.length === 0 && (
        <div className="text-center py-8">
          <p className="text-white/50 text-sm">No parts found matching your search</p>
        </div>
      )}
    </div>
  );
}
