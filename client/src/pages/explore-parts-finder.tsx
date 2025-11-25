import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Zap, Loader2, ExternalLink, Star, Truck, MapPin, AlertTriangle, Wrench, Shield } from "lucide-react";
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
  warranty?: string;
  warrantyType?: string;
  url: string;
  isLocal: boolean;
  pickup: boolean;
  reliabilityTier: "A" | "B" | "C";
  inStock: boolean;
  stockLevel: "high" | "medium" | "low" | "none";
  pickupEtaHours?: number;
  installationAvailable?: boolean;
  sellerRating?: number;
  sellerReviewCount?: number;
  avgPrice90d: number;
  belowAverage: boolean;
  condition: string;
}

interface SearchResponse {
  results: Result[];
  evoScores: Array<{ id: number; evoScore: number; store: string; riskFlags?: number }>;
  topPick?: { id: number; evoScore: number; store: string };
  bestValue: Result | null;
  bestQuality: Result | null;
  fastestDelivery: Result | null;
  bestDealSummary: string;
  totalSources: number;
  marketplaceWarning: boolean;
}

export default function ExplorePartsFinder() {
  const [searchQuery, setSearchQuery] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sortBy, setSortBy] = useState("evoScore");
  const [filterType, setFilterType] = useState("all");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [showStockOnly, setShowStockOnly] = useState(false);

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
  if (showStockOnly) {
    filteredResults = filteredResults.filter(r => r.inStock && r.stockLevel !== "none");
  }

  // Apply sorting
  const sortedResults = [...filteredResults].sort((a, b) => {
    // Sold-out items go to bottom
    if (a.stockLevel === "none" && b.stockLevel !== "none") return 1;
    if (b.stockLevel === "none" && a.stockLevel !== "none") return -1;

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
        if (scoreB !== scoreA) return scoreB - scoreA;
        if (a.reliabilityTier !== b.reliabilityTier) {
          return a.reliabilityTier.charCodeAt(0) - b.reliabilityTier.charCodeAt(0);
        }
        return a.deliveryDays - b.deliveryDays;
      }
    }
  });

  const getQualityColor = (quality: string) => {
    if (quality.includes("Premium")) return "text-purple-400";
    if (quality.includes("Standard")) return "text-cyan-400";
    if (quality.includes("Used")) return "text-yellow-400";
    return "text-blue-400";
  };

  const getStockStatus = (stockLevel: string) => {
    switch (stockLevel) {
      case "high":
        return { icon: "✔", color: "text-green-400", label: "In Stock", bgColor: "bg-green-500/10" };
      case "medium":
        return { icon: "✔", color: "text-green-400", label: "In Stock", bgColor: "bg-green-500/10" };
      case "low":
        return { icon: "⚠", color: "text-yellow-400", label: "Limited Stock", bgColor: "bg-yellow-500/10" };
      case "none":
        return { icon: "❌", color: "text-red-400", label: "Sold Out", bgColor: "bg-red-500/10" };
      default:
        return { icon: "?", color: "text-gray-400", label: "Unknown", bgColor: "bg-gray-500/10" };
    }
  };

  const isTrustedRetailer = (tier: string) => tier === "A" || tier === "B";

  return (
    <div className="min-h-screen p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
          Parts Finder
        </h1>
        <p className="text-muted-foreground text-lg">
          Compare prices across 21+ suppliers with AI-powered reliability scoring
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
            Search across AutoZone, O'Reilly, Amazon, RockAuto, eBay Motors, and 16+ other suppliers
          </p>
        </Card>
      ) : isLoading ? (
        <div className="flex justify-center py-16">
          <div className="text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Analyzing 21+ suppliers...</p>
          </div>
        </div>
      ) : error || !response?.results?.length ? (
        <Card className="p-12 text-center bg-destructive/5 border-destructive/20">
          <h2 className="text-xl font-bold text-destructive">No Results Found</h2>
          <p className="text-muted-foreground mt-2">Try refining your search or checking nearby stores.</p>
        </Card>
      ) : (
        <>
          {/* Best Deal Summary */}
          {response?.bestDealSummary && (
            <Card className="p-4 bg-gradient-to-r from-green-500/20 to-cyan-500/10 border-green-500/30 flex items-start gap-3">
              <Zap className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-green-300">{response.bestDealSummary}</p>
            </Card>
          )}

          {/* Marketplace Warning */}
          {response?.marketplaceWarning && (
            <Card className="p-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/10 border-yellow-500/30 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-yellow-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-300">Most options are from peer-to-peer marketplaces – check seller ratings carefully.</p>
            </Card>
          )}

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
                  <div className="text-sm text-purple-400">{response.bestQuality.rating}/5 • {response.bestQuality.warrantyType}</div>
                </div>
              )}
              {response?.fastestDelivery && (
                <div className="bg-background/50 p-4 rounded-lg border border-orange-500/30 space-y-2">
                  <div className="text-xs font-semibold text-orange-400">🚀 Fastest</div>
                  <div className="font-bold">{response.fastestDelivery.store}</div>
                  <div className="text-sm text-orange-400">{response.fastestDelivery.pickupEtaHours ? `${response.fastestDelivery.pickupEtaHours}h pickup` : `${response.fastestDelivery.deliveryDays}d delivery`}</div>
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
                <SelectItem value="specialty">Specialty</SelectItem>
                <SelectItem value="marketplace">Marketplaces</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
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

            <Button
              variant={showStockOnly ? "default" : "outline"}
              size="sm"
              onClick={() => setShowStockOnly(!showStockOnly)}
              data-testid="button-in-stock-only"
            >
              {showStockOnly ? "✓ In Stock Only" : "In Stock Only"}
            </Button>
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedResults.map((result, idx) => {
              const isSoldOut = result.stockLevel === "none" || !result.inStock;
              const stockStatus = getStockStatus(result.stockLevel);
              const evoScore = response?.evoScores?.find(s => s.id === result.id)?.evoScore || 0;
              const riskFlags = response?.evoScores?.find(s => s.id === result.id)?.riskFlags || 0;

              return (
              <Card
                key={idx}
                className={`p-5 space-y-3 hover-elevate transition-all flex flex-col ${isSoldOut ? "opacity-60 bg-muted/30" : ""}`}
                data-testid={`card-store-${idx}`}
              >
                {/* Header with Sold Out Badge */}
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
                      {isTrustedRetailer(result.reliabilityTier) && (
                        <Badge className="text-xs bg-green-600/80 text-white">
                          <Shield className="h-3 w-3 mr-1" />
                          Trusted
                        </Badge>
                      )}
                    </div>
                  </div>
                  {isSoldOut && (
                    <Badge className="bg-red-600/90 text-white text-xs">
                      Sold Out
                    </Badge>
                  )}
                  {result.isLocal && !isSoldOut && (
                    <Badge className="bg-orange-600/80 text-white text-xs">
                      <MapPin className="h-3 w-3 mr-1" />
                      Local
                    </Badge>
                  )}
                </div>

                {/* Stock Status */}
                <div className={`text-sm font-semibold flex items-center gap-1 ${stockStatus.color}`}>
                  <span>{stockStatus.icon}</span>
                  <span>{stockStatus.label}</span>
                </div>

                {/* Price & Rating */}
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-cyan-400">{result.priceRange}</div>
                  {result.belowAverage && (
                    <div className="text-xs text-green-400">Below 90-day average</div>
                  )}
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm text-muted-foreground">{result.rating}/5 rating</span>
                  </div>
                </div>

                {/* Warranty & Installation */}
                <div className="space-y-2 text-sm">
                  {result.warrantyType && (
                    <div className="text-xs text-blue-400 flex items-center gap-1">
                      <Shield className="h-3 w-3" />
                      Warranty: {result.warrantyType}
                    </div>
                  )}
                  {result.installationAvailable && (
                    <div className="text-xs text-purple-400 flex items-center gap-1">
                      <Wrench className="h-3 w-3" />
                      Installation available
                    </div>
                  )}
                </div>

                {/* Quality & Delivery */}
                <div className="space-y-2 text-sm">
                  <Badge variant="outline" className={`${getQualityColor(result.quality)} text-xs w-fit`}>
                    {result.quality}
                  </Badge>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Truck className="h-4 w-4" />
                    <span>
                      {result.pickupEtaHours ? `Pickup in ${result.pickupEtaHours}h` : `${result.deliveryDays}d delivery`}
                    </span>
                  </div>
                  {result.pickup && !isSoldOut && (
                    <div className="text-xs text-green-400">✓ Pickup available</div>
                  )}
                </div>

                {/* Risk Warning for Marketplaces */}
                {riskFlags > 0 && result.isLocal && (
                  <div className="text-xs text-yellow-400 p-2 bg-yellow-500/10 rounded border border-yellow-500/20 flex items-start gap-1">
                    <AlertTriangle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                    <span>Potential risk: check seller rating before buying</span>
                  </div>
                )}

                {/* EvoScore */}
                {!isSoldOut && (
                  <div className={`p-2 rounded border text-center ${
                    evoScore >= 80 ? "bg-green-500/10 border-green-500/20" :
                    evoScore >= 50 ? "bg-yellow-500/10 border-yellow-500/20" :
                    "bg-red-500/10 border-red-500/20"
                  }`}>
                    <div className="text-xs text-muted-foreground">EvoSync Score</div>
                    <div className={`font-bold text-lg ${
                      evoScore >= 80 ? "text-green-400" :
                      evoScore >= 50 ? "text-yellow-400" :
                      "text-red-400"
                    }`}>
                      {evoScore}/100
                    </div>
                  </div>
                )}

                {/* Button */}
                <Button
                  className="mt-auto"
                  variant="outline"
                  onClick={() => window.open(result.url, "_blank")}
                  disabled={isSoldOut}
                  data-testid={`button-visit-${idx}`}
                  title={isSoldOut ? "Currently unavailable – try another seller" : ""}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  {isSoldOut ? "Unavailable" : "Visit Store"}
                </Button>
                <div className="text-xs text-muted-foreground text-center">
                  {result.isLocal ? "Takes you to OfferUp/Facebook results" : `We'll open ${result.store} with "${searchQuery}" pre-searched`}
                </div>
              </Card>
            );
            })}
          </div>

          {/* Summary */}
          <Card className="p-4 bg-background/50 border-muted-foreground/20 text-center text-sm text-muted-foreground">
            Showing {sortedResults.length} of {response?.totalSources} sources • EvoSync analyzed {response?.totalSources} suppliers including retailers, marketplaces, and specialty stores
          </Card>
        </>
      )}
    </div>
  );
}
