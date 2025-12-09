import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Zap, Loader2, ExternalLink, Star, Truck, MapPin, AlertTriangle, Wrench, Shield, HelpCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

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
  productUrl?: string;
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
  fitmentBadge?: string;
  distance?: number;
  locationBadge?: string;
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

const SUPPLIERS = [
  { name: "AutoZone", logo: "🏪" },
  { name: "O'Reilly", logo: "🔧" },
  { name: "NAPA", logo: "⚙️" },
  { name: "Amazon", logo: "📦" },
  { name: "RockAuto", logo: "🚗" },
  { name: "eBay", logo: "🛒" },
  { name: "OfferUp", logo: "📱" },
  { name: "Walmart", logo: "🏬" },
  { name: "Advance", logo: "🔩" },
  { name: "LKQ", logo: "♻️" },
];

const POPULAR_SEARCHES = ["brake pads", "oil filter", "battery", "spark plugs", "wiper blades", "air filter"];

export default function ExplorePartsFinder() {
  const [searchQuery, setSearchQuery] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sortBy, setSortBy] = useState("evoScore");
  const [filterType, setFilterType] = useState("all");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [showStockOnly, setShowStockOnly] = useState(false);
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [userLocation, setUserLocation] = useState<{ city: string; state: string; zip: string } | null>(null);
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [editCity, setEditCity] = useState("");
  const [editState, setEditState] = useState("");
  const [editZip, setEditZip] = useState("");

  // Fetch user data for location
  const { data: userData } = useQuery({
    queryKey: ["/api/auth/me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) throw new Error("Failed to fetch user data");
      return res.json();
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Set user location from profile
  useEffect(() => {
    if (userData?.preferredLocationName && userData?.preferredZipCode) {
      const [city, state] = userData.preferredLocationName.split(", ");
      setUserLocation({ city, state, zip: userData.preferredZipCode });
      setEditCity(city);
      setEditState(state);
      setEditZip(userData.preferredZipCode);
    }
  }, [userData]);

  const handleSetLocation = () => {
    if (editCity || editState || editZip) {
      setUserLocation({ city: editCity, state: editState, zip: editZip });
      setIsEditingLocation(false);
    }
  };

  // Rotate placeholder text
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPlaceholder((prev) => (prev + 1) % POPULAR_SEARCHES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const { data: response, isLoading, error } = useQuery({
    queryKey: ["/api/parts/search", searchQuery, userLocation],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append("query", searchQuery);
      if (userLocation) {
        params.append("zip", userLocation.zip);
        params.append("city", userLocation.city);
        params.append("state", userLocation.state);
      }
      const res = await fetch(`/api/parts/search?${params.toString()}`);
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

  const handlePopularSearch = (term: string) => {
    setSearchQuery(term);
    setSubmitted(true);
  };

  let filteredResults = response?.results || [];

  if (filterType !== "all") {
    filteredResults = filteredResults.filter(r => r.type === filterType);
  }
  if (maxPrice) {
    filteredResults = filteredResults.filter(r => r.price <= parseInt(maxPrice));
  }
  if (showStockOnly) {
    filteredResults = filteredResults.filter(r => r.inStock && r.stockLevel !== "none");
  }
  if (nearbyOnly) {
    filteredResults = filteredResults.filter(r => r.isLocal);
  }

  const sortedResults = [...filteredResults].sort((a, b) => {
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
        return { icon: "✔", color: "text-green-400", label: "In Stock" };
      case "medium":
        return { icon: "✔", color: "text-green-400", label: "In Stock" };
      case "low":
        return { icon: "⚠", color: "text-yellow-400", label: "Limited Stock" };
      case "none":
        return { icon: "❌", color: "text-red-400", label: "Sold Out" };
      default:
        return { icon: "?", color: "text-gray-400", label: "Unknown" };
    }
  };

  const isTrustedRetailer = (tier: string) => tier === "A" || tier === "B";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 md:p-6 max-w-7xl mx-auto space-y-6 relative overflow-hidden">
      {/* Vignette background */}
      <div className="fixed inset-0 bg-radial-gradient pointer-events-none" style={{
        backgroundImage: 'radial-gradient(circle at center, transparent 0%, rgba(15,23,42,0.8) 100%)'
      }} />
      
      <div className="relative z-10">
        {/* Header with Tagline */}
        <motion.div className="space-y-1 md:space-y-2" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-3xl md:text-4xl font-bold text-white/90">
            Parts Finder
          </h1>
          <p className="text-slate-400 text-sm md:text-base">
            Real-time comparison across national stores, online retailers, and local marketplaces
          </p>
        </motion.div>

        {/* Supplier Logos Carousel */}
        {!submitted && (
          <motion.div className="overflow-hidden mt-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <div className="flex gap-3 md:gap-4 pb-4 overflow-x-auto scrollbar-hide">
              {SUPPLIERS.map((supplier, idx) => (
                <motion.div
                  key={idx}
                  className="flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl backdrop-blur-md border border-white/5 bg-white/[0.03] hover:bg-white/[0.08] transition-colors"
                  whileHover={{ scale: 1.05 }}
                >
                  <span className="text-lg md:text-xl">{supplier.logo}</span>
                  <span className="text-xs md:text-sm text-slate-300 whitespace-nowrap">{supplier.name}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

      {/* Location Section */}
      <motion.div className="space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {!userLocation || isEditingLocation ? (
          <div className="p-4 rounded-xl backdrop-blur-md border border-white/10 bg-white/[0.05]">
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="h-4 w-4 text-slate-300" />
                <label className="text-sm font-semibold text-white/80">Search Location</label>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">City</label>
                  <Input
                    placeholder="San Jose"
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="text-sm bg-white/[0.05] border-white/10 text-white placeholder:text-slate-500"
                    data-testid="input-location-city"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">State</label>
                  <Input
                    placeholder="CA"
                    value={editState}
                    onChange={(e) => setEditState(e.target.value)}
                    maxLength={2}
                    className="text-sm bg-white/[0.05] border-white/10 text-white placeholder:text-slate-500"
                    data-testid="input-location-state"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">ZIP</label>
                  <Input
                    placeholder="95112"
                    value={editZip}
                    onChange={(e) => setEditZip(e.target.value)}
                    className="text-sm bg-white/[0.05] border-white/10 text-white placeholder:text-slate-500"
                    data-testid="input-location-zip"
                  />
                </div>
              </div>
              <Button
                onClick={handleSetLocation}
                disabled={!editCity.trim() || !editState.trim() || !editZip.trim()}
                size="sm"
                className="w-full"
                data-testid="button-set-location"
              >
                Set Location
              </Button>
            </div>
          </div>
        ) : (
          <motion.div className="flex items-center justify-between gap-3 px-4 py-3 backdrop-blur-md border border-white/10 bg-white/[0.05] rounded-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-slate-300" />
              <span className="text-sm text-slate-300">
                Using your location: <span className="font-semibold text-white/90">{userLocation.city}, {userLocation.state} {userLocation.zip}</span>
              </span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsEditingLocation(true)}
              className="h-8 px-2"
              data-testid="button-edit-location"
            >
              Change
            </Button>
          </motion.div>
        )}
      </motion.div>

      {/* Search Form */}
      <motion.form onSubmit={handleSearch} className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <div className="flex gap-2 md:gap-3">
          <div className="flex-1 relative group">
            <motion.div
              animate={{ scale: searchQuery ? 1.1 : 1 }}
              transition={{ duration: 0.3 }}
              className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 pointer-events-none"
            >
              <Search className="h-5 w-5" />
            </motion.div>
            <Input
              placeholder={POPULAR_SEARCHES[currentPlaceholder]}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 md:h-12 text-base border-white/10 focus:border-white/30 hover:border-white/20 transition-colors bg-white/[0.05] backdrop-blur-md text-white placeholder:text-slate-500"
              data-testid="input-part-search"
            />
          </div>
          <Button type="submit" size="lg" disabled={!searchQuery.trim()} data-testid="button-search" className="h-11 md:h-12">
            <Search className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Search</span>
          </Button>
        </div>
      </motion.form>

      {/* Results */}
      {!submitted ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          {/* Premium Empty State Card */}
          <div className="relative overflow-hidden p-8 md:p-12 text-center space-y-6 bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-2xl">
            <div className="relative space-y-6">
              <motion.div className="flex justify-center" animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity }}>
                <div className="p-6 bg-white/[0.08] rounded-full backdrop-blur-md border border-white/15">
                  <Search className="h-12 w-12 text-slate-300" />
                </div>
              </motion.div>
              <div className="space-y-2">
                <h2 className="text-2xl md:text-3xl font-bold text-white/90">Find Your Perfect Part</h2>
                <p className="text-sm md:text-base text-slate-400 max-w-md mx-auto">
                  EvoSync analyzes cost, availability, delivery speed, and store reliability across 21+ suppliers
                </p>
              </div>

              {/* Popular Searches */}
              <div className="space-y-3">
                <p className="text-xs md:text-sm text-slate-400 font-semibold">Popular Searches</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {POPULAR_SEARCHES.map((search, idx) => (
                    <motion.button
                      key={idx}
                      onClick={() => handlePopularSearch(search)}
                      className="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full bg-white/[0.05] border border-white/10 hover:border-white/20 hover:bg-white/[0.08] transition-all cursor-pointer backdrop-blur-sm text-slate-300"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      data-testid={`button-popular-${search}`}
                    >
                      {search}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* How EvoSync Scores */}
              <div className="pt-4 border-t border-white/10">
                <div className="inline-flex items-center gap-2 text-xs md:text-sm text-slate-400 mb-3">
                  <span>How EvoSync Scores</span>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-4 w-4 cursor-help text-slate-500 hover:text-slate-300 transition-colors" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <div className="space-y-2 text-xs">
                          <p><strong>35%</strong> Price - Lowest cost without sacrificing quality</p>
                          <p><strong>25%</strong> Quality - Warranty, ratings, and part condition</p>
                          <p><strong>15%</strong> Delivery - Pickup speed and shipping time</p>
                          <p><strong>25%</strong> Reliability - Trusted retailers ranked higher</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>
            </div>
          </div>

          {/* Suggested Categories */}
          <div className="p-6 md:p-8 bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-2xl space-y-4">
            <h3 className="font-semibold text-sm md:text-base text-white/90">Suggested Categories</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {["Brakes", "Oil & Filters", "Batteries", "Tires", "Spark Plugs", "Wipers", "Coolant", "Air Filters"].map((cat, idx) => (
                <motion.button
                  key={idx}
                  onClick={() => handlePopularSearch(cat.toLowerCase())}
                  className="p-3 rounded-xl bg-white/[0.05] border border-white/10 hover:bg-white/[0.08] hover:border-white/20 transition-all text-xs md:text-sm font-medium text-slate-300"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {cat}
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>
      ) : isLoading ? (
        <motion.div className="flex justify-center py-20" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="text-center space-y-4">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity }}>
              <Loader2 className="h-10 w-10 text-primary mx-auto" />
            </motion.div>
            <div className="space-y-1">
              <p className="font-semibold">Analyzing 21+ suppliers...</p>
              <p className="text-xs md:text-sm text-muted-foreground">Comparing prices, ratings, and availability</p>
            </div>
          </div>
        </motion.div>
      ) : error || !response?.results?.length ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="p-8 md:p-12 text-center bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-2xl space-y-4">
            <h2 className="text-xl md:text-2xl font-bold text-white/90">No Results Found</h2>
            <p className="text-sm md:text-base text-slate-400">This part is often model-specific. Try adding your vehicle model or refining your search.</p>
            <Button onClick={() => setSubmitted(false)} variant="outline" className="mt-4">
              Try Another Search
            </Button>
          </div>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Best Deal Summary */}
          {response?.bestDealSummary && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="p-4 bg-white/[0.05] backdrop-blur-md border border-white/10 rounded-xl flex items-start gap-3">
                <Zap className="h-5 w-5 text-slate-300 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-slate-300">{response.bestDealSummary}</p>
              </div>
            </motion.div>
          )}

          {/* Marketplace Warning */}
          {response?.marketplaceWarning && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="p-4 bg-white/[0.05] backdrop-blur-md border border-white/10 rounded-xl flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-slate-300 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-slate-300">Most options are peer-to-peer – verify seller ratings carefully.</p>
              </div>
            </motion.div>
          )}

          {/* EvoSync Recommendations */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="p-6 md:p-8 bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-2xl space-y-4">
              <div className="flex items-center gap-2">
                <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 3, repeat: Infinity }}>
                  <Zap className="h-5 w-5 text-slate-300" />
                </motion.div>
                <h3 className="text-lg font-bold text-white/90">EvoSync Recommendations</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                {response?.topPick && (
                  <motion.div className="bg-white/[0.05] p-4 rounded-xl border border-white/10 space-y-2" whileHover={{ scale: 1.02 }}>
                    <div className="text-xs font-semibold text-slate-300">Top Pick</div>
                    <div className="font-bold text-white/90">{response.topPick.store}</div>
                    <div className="text-sm text-slate-400">Score: {response.topPick.evoScore}/100</div>
                  </motion.div>
                )}
                {response?.bestValue && (
                  <motion.div className="bg-white/[0.05] p-4 rounded-xl border border-white/10 space-y-2" whileHover={{ scale: 1.02 }}>
                    <div className="text-xs font-semibold text-slate-300">Best Value</div>
                    <div className="font-bold text-white/90">{response.bestValue.store}</div>
                    <div className="text-sm text-slate-300">${response.bestValue.price}</div>
                  </motion.div>
                )}
                {response?.bestQuality && (
                  <motion.div className="bg-white/[0.05] p-4 rounded-xl border border-white/10 space-y-2" whileHover={{ scale: 1.02 }}>
                    <div className="text-xs font-semibold text-slate-300">Best Quality</div>
                    <div className="font-bold text-white/90">{response.bestQuality.store}</div>
                    <div className="text-sm text-slate-400">{response.bestQuality.rating}/5 • {response.bestQuality.warrantyType}</div>
                  </motion.div>
                )}
                {response?.fastestDelivery && (
                  <motion.div className="bg-white/[0.05] p-4 rounded-xl border border-white/10 space-y-2" whileHover={{ scale: 1.02 }}>
                    <div className="text-xs font-semibold text-slate-300">Fastest</div>
                    <div className="font-bold text-white/90">{response.fastestDelivery.store}</div>
                    <div className="text-sm text-slate-400">{response.fastestDelivery.pickupEtaHours ? `${response.fastestDelivery.pickupEtaHours}h pickup` : `${response.fastestDelivery.deliveryDays}d delivery`}</div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Filters & Sort */}
          <motion.div className="p-4 bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-xl space-y-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex flex-wrap gap-2">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40 h-10 bg-white/[0.05] border-white/10 text-white" data-testid="select-sort">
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
                <SelectTrigger className="w-40 h-10 bg-white/[0.05] border-white/10 text-white" data-testid="select-type">
                  <SelectValue placeholder="Filter by type..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  <SelectItem value="retailer">Retailers</SelectItem>
                  <SelectItem value="specialty">Specialty</SelectItem>
                  <SelectItem value="marketplace">Marketplaces</SelectItem>
                </SelectContent>
              </Select>

              <Input
                type="number"
                placeholder="Max price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-28 h-10 bg-white/[0.05] border-white/10 text-white placeholder:text-slate-500"
                data-testid="input-max-price"
              />
              {maxPrice && (
                <Button variant="ghost" size="sm" onClick={() => setMaxPrice("")} data-testid="button-clear-price">
                  Clear
                </Button>
              )}

              <Button
                variant={showStockOnly ? "default" : "outline"}
                size="sm"
                onClick={() => setShowStockOnly(!showStockOnly)}
                data-testid="button-in-stock-only"
                className="h-10"
              >
                {showStockOnly ? "✓ In Stock" : "In Stock"}
              </Button>

              <Button
                variant={nearbyOnly ? "default" : "outline"}
                size="sm"
                onClick={() => setNearbyOnly(!nearbyOnly)}
                data-testid="button-nearby"
                className="h-10"
              >
                {nearbyOnly ? "✓ Nearby" : "Nearby Deals"}
              </Button>
            </div>
          </motion.div>

          {/* Results Grid */}
          <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {sortedResults.map((result, idx) => {
              const isSoldOut = result.stockLevel === "none" || !result.inStock;
              const stockStatus = getStockStatus(result.stockLevel);
              const evoScore = response?.evoScores?.find(s => s.id === result.id)?.evoScore || 0;
              const riskFlags = response?.evoScores?.find(s => s.id === result.id)?.riskFlags || 0;

              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <div
                    className={`p-5 space-y-3 hover-elevate transition-all flex flex-col rounded-xl border border-white/10 bg-white/[0.05] backdrop-blur-md ${isSoldOut ? "opacity-60" : ""}`}
                    data-testid={`card-store-${idx}`}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-lg text-white/90">{result.store}</h3>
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
                        <Badge className="bg-slate-700 text-white text-xs">Sold Out</Badge>
                      )}
                      {result.isLocal && !isSoldOut && (
                        <Badge className="bg-slate-700 text-white text-xs">
                          <MapPin className="h-3 w-3 mr-1" />
                          Local
                        </Badge>
                      )}
                    </div>

                    {/* Stock Status */}
                    <div className="text-sm font-semibold flex items-center gap-1 text-slate-300">
                      <span>{stockStatus.icon}</span>
                      <span>{stockStatus.label}</span>
                    </div>

                    {/* Price & Rating */}
                    <div className="space-y-2">
                      <div className="text-2xl font-bold text-slate-200">{result.priceRange}</div>
                      {result.belowAverage && (
                        <div className="text-xs text-slate-400">Below 90-day average</div>
                      )}
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 fill-slate-400 text-slate-400" />
                        <span className="text-sm text-slate-400">{result.rating}/5 rating</span>
                      </div>
                    </div>

                    {/* Warranty & Installation */}
                    <div className="space-y-2 text-sm">
                      {result.warrantyType && (
                        <div className="text-xs text-slate-400 flex items-center gap-1">
                          <Shield className="h-3 w-3" />
                          Warranty: {result.warrantyType}
                        </div>
                      )}
                      {result.installationAvailable && (
                        <div className="text-xs text-slate-400 flex items-center gap-1">
                          <Wrench className="h-3 w-3" />
                          Installation available
                        </div>
                      )}
                    </div>

                    {/* Quality & Delivery */}
                    <div className="space-y-2 text-sm">
                      <Badge variant="outline" className="text-slate-300 text-xs w-fit border-white/10">
                        {result.quality}
                      </Badge>
                      <div className="flex items-center gap-2 text-slate-400">
                        <Truck className="h-4 w-4" />
                        <span>{result.pickupEtaHours ? `Pickup in ${result.pickupEtaHours}h` : `${result.deliveryDays}d delivery`}</span>
                      </div>
                      {result.pickup && !isSoldOut && (
                        <div className="text-xs text-slate-400">✓ Pickup available</div>
                      )}
                    </div>

                    {/* Risk Warning */}
                    {riskFlags > 0 && result.isLocal && (
                      <div className="text-xs text-slate-300 p-2 bg-white/[0.05] rounded border border-white/10 flex items-start gap-1">
                        <AlertTriangle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                        <span>Potential risk: check seller rating</span>
                      </div>
                    )}

                    {/* EvoScore */}
                    {!isSoldOut && (
                      <div className="p-2 rounded border border-white/10 bg-white/[0.05] text-center">
                        <div className="text-xs text-slate-400">EvoSync Score</div>
                        <div className="font-bold text-lg text-slate-300">
                          {evoScore}/100
                        </div>
                      </div>
                    )}

                    {/* Fitment & Location Badges */}
                    <div className="flex flex-wrap gap-2">
                      {result.fitmentBadge && (
                        <Badge className="bg-slate-700 text-white text-xs">
                          {result.fitmentBadge}
                        </Badge>
                      )}
                      {result.locationBadge && (
                        <Badge className="bg-slate-700 text-white text-xs">
                          {result.locationBadge}
                        </Badge>
                      )}
                    </div>

                    {/* Button */}
                    <Button
                      className="mt-auto"
                      variant="outline"
                      onClick={() => window.open(result.productUrl || result.url, "_blank")}
                      disabled={isSoldOut}
                      data-testid={`button-visit-${idx}`}
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      {isSoldOut ? "Unavailable" : "Visit Store"}
                    </Button>
                    <div className="text-xs text-slate-400 text-center">
                      {result.isLocal ? "Local results" : `Vehicle-specific search`}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Summary */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="p-4 bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-xl text-center text-sm text-slate-400">
              Showing {sortedResults.length} of {response?.totalSources} • EvoSync analyzed {response?.totalSources} suppliers
            </div>
          </motion.div>
        </motion.div>
      )}
        </div>
    </div>
  );
}
