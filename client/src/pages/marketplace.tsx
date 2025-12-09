import { useState, useMemo } from "react";
import { Search, MapPin, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
}

// Retailer chips
const RETAILERS = [
  { name: "AutoZone", short: "AZ" },
  { name: "O'Reilly", short: "OR" },
  { name: "NAPA", short: "NA" },
  { name: "Amazon", short: "AM" },
  { name: "RockAuto", short: "RA" },
  { name: "eBay", short: "EB" },
  { name: "Walmart", short: "WM" },
  { name: "Advance Auto", short: "AA" },
  { name: "LKQ", short: "LK" },
];

// Sample parts to display immediately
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
];

const EXAMPLE_SEARCHES = ["battery", "brake pads", "oil filter", "spark plugs", "wipers", "air filter"];

export default function Marketplace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [selectedRetailers, setSelectedRetailers] = useState<Set<string>>(new Set(RETAILERS.map(r => r.name)));
  const { toast } = useToast();

  // Fetch user vehicles
  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  // Fetch marketplace parts
  const { data: allParts = [] } = useQuery<Part[]>({
    queryKey: ["/api/marketplace/parts"],
  });

  // Use sample parts if no data yet, otherwise use fetched parts
  const displayParts = allParts.length > 0 ? allParts : SAMPLE_PARTS;

  // Filter parts
  const filteredParts = useMemo(() => {
    return displayParts.filter((part) => {
      const matchesSearch =
        searchQuery === "" ||
        part.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        part.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRetailer = selectedRetailers.has(part.retailer);

      return matchesSearch && matchesRetailer;
    });
  }, [displayParts, searchQuery, selectedRetailers]);

  const handleShopClick = (part: Part) => {
    window.open(part.link, "_blank");
    toast({
      title: "Opening retailer",
      description: `Redirecting to ${part.retailer}...`,
    });
  };

  const toggleRetailer = (retailer: string) => {
    const newRetailers = new Set(selectedRetailers);
    if (newRetailers.has(retailer)) {
      newRetailers.delete(retailer);
    } else {
      newRetailers.add(retailer);
    }
    setSelectedRetailers(newRetailers);
  };

  const handleExampleSearch = (example: string) => {
    setSearchQuery(example);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-6">
      {/* Minimal Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-white">Parts Finder</h1>
      </div>

      {/* Retailer Chips - Compact Row */}
      <div className="mb-4 flex flex-wrap gap-2">
        {RETAILERS.map((retailer) => (
          <button
            key={retailer.name}
            onClick={() => toggleRetailer(retailer.name)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              selectedRetailers.has(retailer.name)
                ? "bg-cyan-500/30 border border-cyan-400/50 text-cyan-200"
                : "bg-white/5 border border-white/10 text-white/60 hover:bg-white/10"
            }`}
            style={{
              backdropFilter: "blur(12px)",
            }}
            data-testid={`chip-retailer-${retailer.name}`}
          >
            {retailer.short}
          </button>
        ))}
      </div>

      {/* Search Bar - Marketplace Style */}
      <div className="mb-3 flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-white/40" />
          <Input
            placeholder="battery, oil filter, brake pads…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-3 py-2 bg-white/5 border border-white/10 text-white placeholder-white/40 text-sm rounded-lg focus:border-cyan-400/50 focus:bg-white/10"
            style={{ backdropFilter: "blur(12px)" }}
            data-testid="input-marketplace-search"
          />
        </div>
        <div className="relative">
          <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-white/40" />
          <Input
            placeholder="City, state, or ZIP"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="pl-9 pr-3 py-2 bg-white/5 border border-white/10 text-white placeholder-white/40 text-sm rounded-lg w-48 focus:border-cyan-400/50 focus:bg-white/10"
            style={{ backdropFilter: "blur(12px)" }}
            data-testid="input-marketplace-location"
          />
        </div>
      </div>

      {/* Example Searches */}
      <div className="mb-4 flex flex-wrap gap-2">
        {EXAMPLE_SEARCHES.map((example) => (
          <button
            key={example}
            onClick={() => handleExampleSearch(example)}
            className="px-2.5 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 transition-all"
            style={{ backdropFilter: "blur(12px)" }}
            data-testid={`chip-example-${example}`}
          >
            {example}
          </button>
        ))}
      </div>

      {/* Results Grid - 3 Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredParts.map((part) => (
          <div
            key={part.id}
            className="rounded-lg p-4 border border-white/10 hover:border-cyan-400/30 transition-all group"
            style={{
              background: "rgba(15, 23, 42, 0.4)",
              backdropFilter: "blur(12px)",
            }}
            data-testid={`card-part-${part.id}`}
          >
            {/* Part Name & Category */}
            <div className="mb-2">
              <h3 className="font-semibold text-white text-sm group-hover:text-cyan-300 transition">{part.name}</h3>
              <p className="text-xs text-white/50">{part.category}</p>
            </div>

            {/* Price & Retailer */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-lg font-bold text-cyan-400">Est. ${part.price}</span>
              </div>
              <Badge variant="outline" className="text-xs bg-white/5 border-white/10 text-white/70">
                {part.retailer}
              </Badge>
            </div>

            {/* Rating & Stock */}
            <div className="flex items-center justify-between mb-3 text-xs">
              <span className="text-white/60">★ {part.rating}</span>
              <span className={part.inStock ? "text-emerald-400" : "text-red-400"}>
                {part.inStock ? "In Stock" : "Out of Stock"}
              </span>
            </div>

            {/* Shop Button */}
            <Button
              onClick={() => handleShopClick(part)}
              disabled={!part.inStock}
              size="sm"
              className="w-full h-8 text-xs bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/30 text-cyan-300 transition-all"
              data-testid={`button-shop-part-${part.id}`}
            >
              View on {part.retailer}
            </Button>
          </div>
        ))}
      </div>

      {/* No Results */}
      {filteredParts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-white/50 text-sm">No parts found matching your search</p>
        </div>
      )}
    </div>
  );
}
