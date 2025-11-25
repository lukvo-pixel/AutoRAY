import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Zap, Loader2, ExternalLink, Star, Truck, MapPin } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Result {
  id: number;
  store: string;
  type: string;
  price: number;
  priceRange: string;
  quality: string;
  rating: number;
  deliveryDays: number;
  delivery: string;
  url: string;
  isLocal: boolean;
  pickup: boolean;
}

interface SearchResponse {
  results: Result[];
  evoScores: Array<{ id: number; evoScore: number; store: string }>;
  topPick: { id: number; evoScore: number; store: string };
  bestValue: Result;
  bestQuality: Result;
  fastestDelivery: Result;
}

export default function ExplorePartsFinder() {
  const [searchQuery, setSearchQuery] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sortBy, setSortBy] = useState("evoScore");
  const [filterType, setFilterType] = useState("all");
  const [maxPrice, setMaxPrice] = useState<string>("");

  const { data: response, isLoading, error } = useQuery({
    queryKey: ["/api/parts/search", searchQuery],
    queryFn: async () => {
      const res = await fetch(`/api/parts/search?query=${encodeURIComponent(searchQuery)}`);
      if (!res.ok) throw new Error("Failed to search parts");
      return res.json() as Promise<SearchResponse>;
    },
    enabled: submitted && !!searchQuery,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSubmitted(true);
    }
  };

  let filteredResults = response?.results || [];

  // Apply filters
  if (filterType !== "all") {
    filteredResults = filteredResults.filter(r => r.type === filterType);
  }
  if (maxPrice) {
    filteredResults = filteredResults.filter(r => r.price <= parseInt(maxPrice));
  }

  // Apply sorting
  const sortedResults = [...filteredResults].sort((a, b) => {
    switch (sortBy) {
      case "price":
        return a.price - b.price;
      case "rating":
        return b.rating - a.rating;
      case "delivery":
        return a.deliveryDays - b.deliveryDays;
      case "evoScore":
      default: {
        const scoreA = response?.evoScores?.find(s => s.id === a.id)?.evoScore || 0;
        const scoreB = response?.evoScores?.find(s => s.id === b.id)?.evoScore || 0;
        return scoreB - scoreA;
      }
    }
  });

  const getQualityColor = (quality: string) => {
    if (quality.includes("Premium")) return "text-purple-400";
    if (quality.includes("Standard")) return "text-cyan-400";
    if (quality.includes("Used")) return "text-yellow-400";
    return "text-blue-400";
  };

  return (
    <div className="min-h-screen p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
          Parts Finder
        </h1>
        <p className="text-muted-foreground text-lg">
          Compare prices across 16+ suppliers and marketplaces with AI recommendations
        </p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="space-y-3">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search for a part (e.g., brake pads, oil filter, battery...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 text-base"
              data-testid="input-part-search"
            />
          </div>
          <Button type="submit" size="lg" disabled={!searchQuery.trim()} data-testid="button-search">
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
        </div>
      </form>

      {/* Results */}
      {!submitted ? (
        <Card className="p-16 text-center space-y-4 bg-gradient-to-br from-primary/5 via-purple-500/5 to-transparent border-primary/20">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-primary/10 rounded-full">
              <Search className="h-12 w-12 text-primary" />
            </div>
          </div>
          <h2 className="text-2xl font-bold">Find Your Parts</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Search across AutoZone, O'Reilly, Amazon, RockAuto, eBay Motors, and more
          </p>
        </Card>
      ) : isLoading ? (
        <div className="flex justify-center py-16">
          <div className="text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Searching 16+ suppliers...</p>
          </div>
        </div>
      ) : error || !response?.results?.length ? (
        <Card className="p-12 text-center bg-destructive/5 border-destructive/20">
          <h2 className="text-xl font-bold text-destructive">No Results Found</h2>
          <p className="text-muted-foreground mt-2">Try refining your search or checking nearby stores.</p>
        </Card>
      ) : (
        <>
          {/* EvoSync Recommendations */}
          <Card className="p-6 bg-gradient-to-br from-cyan-500/20 via-blue-500/10 to-transparent border-cyan-500/30 space-y-4">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-cyan-400" />
              <h3 className="text-lg font-bold">EvoSync Recommendations</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {response?.topPick && (
                <div className="bg-background/50 p-4 rounded-lg border border-cyan-500/40 space-y-2">
                  <div className="text-xs font-semibold text-cyan-400">✨ Top Pick</div>
                  <div className="font-bold">{response.topPick.store}</div>
                  <div className="text-sm text-muted-foreground">Score: {response.topPick.evoScore}/100</div>
                </div>
              )}
              {response?.bestValue && (
                <div className="bg-background/50 p-4 rounded-lg border border-green-500/30 space-y-2">
                  <div className="text-xs font-semibold text-green-400">💰 Best Value</div>
                  <div className="font-bold">{response.bestValue.store}</div>
                  <div className="text-sm text-cyan-400">${response.bestValue.price}</div>
                </div>
              )}
              {response?.bestQuality && (
                <div className="bg-background/50 p-4 rounded-lg border border-purple-500/30 space-y-2">
                  <div className="text-xs font-semibold text-purple-400">⭐ Best Quality</div>
                  <div className="font-bold">{response.bestQuality.store}</div>
                  <div className="text-sm text-purple-400">{response.bestQuality.rating}/5</div>
                </div>
              )}
              {response?.fastestDelivery && (
                <div className="bg-background/50 p-4 rounded-lg border border-orange-500/30 space-y-2">
                  <div className="text-xs font-semibold text-orange-400">🚀 Fastest</div>
                  <div className="font-bold">{response.fastestDelivery.store}</div>
                  <div className="text-sm text-orange-400">{response.fastestDelivery.deliveryDays}d delivery</div>
                </div>
              )}
            </div>
          </Card>

          {/* Filters & Sort */}
          <div className="flex flex-wrap gap-3">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40" data-testid="select-sort">
                <SelectValue placeholder="Sort by..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="evoScore">AI Score (Best)</SelectItem>
                <SelectItem value="price">Price (Low to High)</SelectItem>
                <SelectItem value="rating">Rating (High to Low)</SelectItem>
                <SelectItem value="delivery">Fastest Delivery</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-40" data-testid="select-type">
                <SelectValue placeholder="Filter by type..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="retailer">Retailers</SelectItem>
                <SelectItem value="online">Online</SelectItem>
                <SelectItem value="specialty">Specialty</SelectItem>
                <SelectItem value="marketplace">Marketplaces</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex-1 flex gap-2">
              <Input
                type="number"
                placeholder="Max price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-32 h-10"
                data-testid="input-max-price"
              />
              {maxPrice && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setMaxPrice("")}
                  data-testid="button-clear-price"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedResults.map((result, idx) => {
              const evoScore = response?.evoScores?.find(s => s.id === result.id)?.evoScore || 0;
              return (
              <Card
                key={idx}
                className="p-5 space-y-3 hover-elevate transition-all flex flex-col"
                data-testid={`card-store-${idx}`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-lg">{result.store}</h3>
                    <div className="flex gap-2 mt-1 flex-wrap">
                      <Badge variant="outline" className="text-xs capitalize">
                        {result.type}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {result.condition}
                      </Badge>
                    </div>
                  </div>
                  {result.isLocal && (
                    <Badge className="bg-orange-600/80 text-white text-xs">
                      <MapPin className="h-3 w-3 mr-1" />
                      Local
                    </Badge>
                  )}
                </div>

                {/* Price & Rating */}
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-cyan-400">{result.priceRange}</div>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm text-muted-foreground">{result.rating}/5 rating</span>
                  </div>
                </div>

                {/* Quality & Delivery */}
                <div className="space-y-2 text-sm">
                  <Badge variant="outline" className={`${getQualityColor(result.quality)} text-xs w-fit`}>
                    {result.quality}
                  </Badge>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Truck className="h-4 w-4" />
                    <span>{result.delivery}</span>
                  </div>
                  {result.pickup && (
                    <div className="text-xs text-green-400 flex items-center gap-1">
                      <span>✓ Pickup available</span>
                    </div>
                  )}
                  {result.warranty && (
                    <div className="text-xs text-blue-400">
                      {result.warranty}
                    </div>
                  )}
                </div>

                {/* EvoScore */}
                <div className="bg-primary/10 p-2 rounded border border-primary/20 text-center">
                  <div className="text-xs text-muted-foreground">EvoSync Score</div>
                  <div className="font-bold text-cyan-400 text-lg">
                    {evoScore}/100
                  </div>
                </div>

                {/* Button */}
                <Button
                  className="mt-auto"
                  variant="outline"
                  onClick={() => window.open(result.url, "_blank")}
                  data-testid={`button-visit-${idx}`}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Visit Store
                </Button>
              </Card>
            );
            })}
          </div>

          {/* Summary */}
          <Card className="p-4 bg-background/50 border-muted-foreground/20 text-center text-sm text-muted-foreground">
            Showing {sortedResults.length} of {response?.totalSources || response?.results?.length} sources • EvoSync analyzed {response?.totalSources || response?.results?.length} suppliers including retailers, marketplaces, and specialty stores
          </Card>
        </>
      )}
    </div>
  );
}
