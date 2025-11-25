import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Zap, AlertCircle, Loader2 } from "lucide-react";
import { PartOfferCard } from "@/components/part-offer-card";
import type { PartsSearchResponse, PartOffer } from "@shared/types/parts";

type SortBy = "evoScore" | "price" | "delivery" | "rating" | "quality";

export default function ExplorePartsFinder() {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("evoScore");
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [qualityFilter, setQualityFilter] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["/api/parts/search", searchQuery, location],
    enabled: submitted && !!searchQuery,
    staleTime: 5 * 60 * 1000,
  });

  const response = data as PartsSearchResponse | undefined;
  const bestOfferId = response?.evoScore?.bestOfferId;

  let filteredOffers = response?.offers || [];

  // Apply filters
  if (maxPrice) {
    filteredOffers = filteredOffers.filter((o) => o.price <= maxPrice);
  }
  if (qualityFilter) {
    filteredOffers = filteredOffers.filter((o) => o.qualityTier === qualityFilter);
  }

  // Apply sorting
  const sortedOffers = [...filteredOffers].sort((a, b) => {
    switch (sortBy) {
      case "price":
        return a.price - b.price;
      case "delivery":
        return a.delivery.estimatedDays - b.delivery.estimatedDays;
      case "rating":
        return b.store.rating - a.store.rating;
      case "quality": {
        const tiers: Record<string, number> = { OEM: 4, Premium: 3, Midrange: 2, Budget: 1 };
        return (tiers[b.qualityTier] || 0) - (tiers[a.qualityTier] || 0);
      }
      case "evoScore":
      default: {
        const scoreA = response?.evoScore?.scores?.find((s) => s.offerId === a.id)?.evoScore || 0;
        const scoreB = response?.evoScore?.scores?.find((s) => s.offerId === b.id)?.evoScore || 0;
        return scoreB - scoreA;
      }
    }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
          Parts Finder
        </h1>
        <p className="text-muted-foreground">
          Search and compare automotive parts from multiple suppliers with EvoSync AI recommendations
        </p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="space-y-3">
        <div className="flex gap-3 flex-wrap items-end">
          <div className="flex-1 min-w-64 space-y-2">
            <label className="text-sm font-medium text-muted-foreground">What part are you looking for?</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="e.g., brake pads, oil filter, spark plugs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-part-search"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Location (optional)</label>
            <Input
              placeholder="ZIP code or city..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-40"
              data-testid="input-location"
            />
          </div>

          <Button type="submit" size="lg" disabled={!searchQuery.trim()} data-testid="button-search-parts">
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
        </div>
      </form>

      {/* Results */}
      {!submitted ? (
        <Card className="p-12 text-center space-y-4 bg-gradient-to-br from-primary/5 via-purple-500/5 to-transparent">
          <div className="flex justify-center">
            <div className="p-4 bg-primary/10 rounded-full">
              <Search className="h-12 w-12 text-primary" />
            </div>
          </div>
          <h2 className="text-2xl font-bold">Find Your Perfect Part</h2>
          <p className="text-muted-foreground max-w-sm mx-auto">
            Enter a part name above to search and compare prices, delivery, and quality across multiple suppliers
          </p>
        </Card>
      ) : isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Searching parts and calculating EvoScore...</p>
          </div>
        </div>
      ) : error ? (
        <Card className="p-12 text-center space-y-4 bg-destructive/5 border-destructive/20">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <h2 className="text-xl font-bold">Search Error</h2>
          <p className="text-muted-foreground">Unable to search for parts. Please try again.</p>
          <Button onClick={() => setSubmitted(false)} variant="outline">
            Try Another Search
          </Button>
        </Card>
      ) : !sortedOffers.length ? (
        <Card className="p-12 text-center space-y-4 bg-gradient-to-br from-primary/5 via-purple-500/5 to-transparent">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto" />
          <h2 className="text-xl font-bold">No parts found</h2>
          <p className="text-muted-foreground">Try searching with a different term</p>
          <Button onClick={() => setSubmitted(false)} variant="outline">
            Search Again
          </Button>
        </Card>
      ) : (
        <>
          {/* AI Recommendation Card */}
          {response?.evoScore && (
            <Card className="p-6 bg-gradient-to-br from-cyan-500/20 via-blue-500/10 to-transparent border-cyan-500/30 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-cyan-400" />
                    <h2 className="text-lg font-bold">EvoSync AI Recommendation</h2>
                  </div>

                  {bestOfferId && response.offers.find((o) => o.id === bestOfferId) && (
                    <div className="space-y-2">
                      <p className="text-muted-foreground text-sm leading-relaxed">{response.evoScore.summary}</p>
                      <div className="flex gap-2 flex-wrap">
                        {response.evoScore.scores.map((score) => (
                          <Badge key={score.offerId} variant="outline" className="text-xs">
                            {score.reasoning}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <Badge className="bg-cyan-600 text-white shrink-0" data-testid="badge-powered-by">
                  Powered by EvoSync
                </Badge>
              </div>
            </Card>
          )}

          {/* Sort & Filter Controls */}
          <div className="flex gap-3 flex-wrap items-center">
            <div className="text-sm text-muted-foreground">
              Sort by:
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortBy)}
                className="ml-2 px-2 py-1 bg-background border rounded text-sm cursor-pointer"
                data-testid="select-sort"
              >
                <option value="evoScore">Best EvoScore</option>
                <option value="price">Lowest Price</option>
                <option value="delivery">Fastest Delivery</option>
                <option value="rating">Highest Rating</option>
                <option value="quality">Best Quality</option>
              </select>
            </div>

            <div className="text-sm text-muted-foreground">
              Quality:
              <select
                value={qualityFilter || ""}
                onChange={(e) => setQualityFilter(e.target.value || null)}
                className="ml-2 px-2 py-1 bg-background border rounded text-sm cursor-pointer"
                data-testid="select-quality"
              >
                <option value="">All Tiers</option>
                <option value="OEM">OEM Only</option>
                <option value="Premium">Premium+</option>
                <option value="Midrange">Midrange+</option>
              </select>
            </div>

            <div className="text-sm text-muted-foreground">
              Max Price:
              <input
                type="number"
                min="0"
                step="5"
                placeholder="No limit"
                value={maxPrice || ""}
                onChange={(e) => setMaxPrice(e.target.value ? parseFloat(e.target.value) : null)}
                className="ml-2 px-2 py-1 bg-background border rounded text-sm w-24"
                data-testid="input-max-price"
              />
            </div>

            <div className="text-xs text-muted-foreground ml-auto">
              {sortedOffers.length} offer{sortedOffers.length !== 1 ? "s" : ""} found
            </div>
          </div>

          {/* Offers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {sortedOffers.map((offer: PartOffer) => {
              const score = response?.evoScore?.scores?.find((s) => s.offerId === offer.id);
              return (
                <PartOfferCard
                  key={offer.id}
                  offer={offer}
                  evoScore={score?.evoScore}
                  isRecommended={offer.id === bestOfferId}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
