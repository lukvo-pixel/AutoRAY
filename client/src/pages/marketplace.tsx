import { useState, useMemo } from "react";
import { Search, ShoppingCart, Star, TrendingUp, Filter, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

const RETAILERS = ["AutoZone", "O'Reilly", "NAPA", "RockAuto", "Amazon", "eBay Motors", "OfferUp"];
const CATEGORIES = [
  "Oil & Filters",
  "Brakes",
  "Tires",
  "Battery",
  "Air Filters",
  "Spark Plugs",
  "Exhaust",
  "Suspension",
];

export default function Marketplace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedRetailers, setSelectedRetailers] = useState<Set<string>>(new Set(RETAILERS));
  const { toast } = useToast();

  // Fetch user vehicles
  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  // Fetch marketplace parts
  const { data: allParts = [] } = useQuery<Part[]>({
    queryKey: ["/api/marketplace/parts"],
  });

  // Fetch featured deals
  const { data: featuredDeals = [] } = useQuery<Part[]>({
    queryKey: ["/api/marketplace/featured"],
  });

  // Filter parts based on search and category
  const filteredParts = useMemo(() => {
    return allParts.filter((part) => {
      const matchesSearch =
        searchQuery === "" ||
        part.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        part.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = selectedCategory === null || part.category === selectedCategory;
      const matchesRetailer = selectedRetailers.has(part.retailer);

      return matchesSearch && matchesCategory && matchesRetailer;
    });
  }, [allParts, searchQuery, selectedCategory, selectedRetailers]);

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

  return (
    <div className="h-screen w-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Parts Marketplace</h1>
        <p className="text-slate-400">Find the best prices across AutoZone, O'Reilly, NAPA, and more</p>
      </div>

      {/* Search Bar */}
      <div className="mb-8">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
          <Input
            placeholder="Search for parts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-slate-700/50 border-slate-600 text-white h-12"
            data-testid="input-marketplace-search"
          />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {/* Sidebar - Filters */}
        <div className="col-span-1">
          <Card className="bg-slate-700/30 border-slate-600">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Categories */}
              <div>
                <h4 className="font-semibold text-white mb-3">Categories</h4>
                <div className="space-y-2">
                  <Button
                    variant={selectedCategory === null ? "default" : "ghost"}
                    onClick={() => setSelectedCategory(null)}
                    className="w-full justify-start text-sm"
                    data-testid="button-category-all"
                  >
                    All Categories
                  </Button>
                  {CATEGORIES.map((cat) => (
                    <Button
                      key={cat}
                      variant={selectedCategory === cat ? "default" : "ghost"}
                      onClick={() => setSelectedCategory(cat)}
                      className="w-full justify-start text-sm"
                      data-testid={`button-category-${cat}`}
                    >
                      {cat}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Retailers */}
              <div>
                <h4 className="font-semibold text-white mb-3">Retailers</h4>
                <div className="space-y-2">
                  {RETAILERS.map((retailer) => (
                    <div key={retailer} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`retailer-${retailer}`}
                        checked={selectedRetailers.has(retailer)}
                        onChange={() => toggleRetailer(retailer)}
                        className="rounded"
                        data-testid={`checkbox-retailer-${retailer}`}
                      />
                      <label htmlFor={`retailer-${retailer}`} className="text-sm text-slate-300 cursor-pointer">
                        {retailer}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="col-span-3 space-y-6">
          {/* Featured Deals */}
          {featuredDeals.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="h-5 w-5 text-cyan-400" />
                <h2 className="text-2xl font-bold text-white">Featured Deals</h2>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {featuredDeals.slice(0, 3).map((part) => (
                  <Card
                    key={part.id}
                    className="bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border-cyan-400/30 hover:border-cyan-400/60 cursor-pointer transition"
                    data-testid={`card-featured-${part.id}`}
                  >
                    <CardContent className="p-4">
                      <Badge className="mb-2 bg-cyan-500/20 text-cyan-300 border-cyan-400/30">
                        Featured Deal
                      </Badge>
                      <h3 className="font-semibold text-white mb-2">{part.name}</h3>
                      <p className="text-sm text-slate-400 mb-3">{part.retailer}</p>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-2xl font-bold text-cyan-400">${part.price}</span>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-400" />
                          <span className="text-sm text-slate-300">{part.rating}</span>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleShopClick(part)}
                        className="w-full bg-cyan-500 hover:bg-cyan-600"
                        data-testid={`button-shop-${part.id}`}
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Shop Now
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* All Parts */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">
              {selectedCategory ? `${selectedCategory}` : "All Parts"} ({filteredParts.length})
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {filteredParts.map((part) => (
                <Card
                  key={part.id}
                  className="bg-slate-700/30 border-slate-600 hover:border-cyan-400/50 transition cursor-pointer"
                  data-testid={`card-part-${part.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-white">{part.name}</h3>
                        <p className="text-xs text-slate-400">{part.category}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {part.retailer}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-cyan-400">${part.price}</span>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-400" />
                          <span className="text-xs text-slate-300">{part.rating}</span>
                        </div>
                      </div>
                      <Badge variant={part.inStock ? "default" : "secondary"} className="text-xs">
                        {part.inStock ? "In Stock" : "Out of Stock"}
                      </Badge>
                    </div>

                    <Button
                      onClick={() => handleShopClick(part)}
                      disabled={!part.inStock}
                      variant="outline"
                      className="w-full mt-3"
                      data-testid={`button-shop-part-${part.id}`}
                    >
                      View on {part.retailer}
                      <ChevronRight className="h-3 w-3 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredParts.length === 0 && (
              <Card className="bg-slate-700/30 border-slate-600 border-dashed">
                <CardContent className="p-8 text-center">
                  <p className="text-slate-400">No parts found matching your search</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
