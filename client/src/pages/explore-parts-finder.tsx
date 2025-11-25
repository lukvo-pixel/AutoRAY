import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Zap, Loader2, ExternalLink } from "lucide-react";

interface Store {
  store: string;
  price: string;
  quality: string;
  delivery: string;
  url: string;
  recommendation?: string | null;
}

export default function ExplorePartsFinder() {
  const [searchQuery, setSearchQuery] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const { data: stores, isLoading, error } = useQuery({
    queryKey: ["/api/parts/search", searchQuery],
    queryFn: async () => {
      const response = await fetch(`/api/parts/search?query=${encodeURIComponent(searchQuery)}`);
      if (!response.ok) throw new Error("Failed to search parts");
      return response.json();
    },
    enabled: submitted && !!searchQuery,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSubmitted(true);
    }
  };

  const storeList = (stores as Store[]) || [];
  const bestValue = storeList?.find((s) => s.recommendation === "Best value");
  const bestPrice = storeList?.find((s) => s.recommendation === "Lowest price");
  const premiumOption = storeList?.find((s) => s.recommendation === "Premium quality");

  return (
    <div className="min-h-screen p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
          Parts Finder
        </h1>
        <p className="text-muted-foreground text-lg">
          Search auto parts across multiple suppliers and compare prices instantly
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
            Enter a car part name to see prices and availability from major auto suppliers
          </p>
        </Card>
      ) : isLoading ? (
        <div className="flex justify-center py-16">
          <div className="text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Searching for parts...</p>
          </div>
        </div>
      ) : error || !storeList?.length ? (
        <Card className="p-12 text-center bg-destructive/5 border-destructive/20">
          <h2 className="text-xl font-bold text-destructive">Search Error</h2>
          <p className="text-muted-foreground mt-2">Unable to find results. Please try another search.</p>
        </Card>
      ) : (
        <>
          {/* AI Recommendation */}
          {(bestValue || bestPrice || premiumOption) && (
            <Card className="p-6 bg-gradient-to-br from-cyan-500/20 via-blue-500/10 to-transparent border-cyan-500/30 space-y-3">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-cyan-400" />
                <h3 className="text-lg font-bold">EvoSync Recommendations</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {bestValue && (
                  <div className="bg-background/50 p-3 rounded-lg border border-primary/20">
                    <div className="text-xs font-semibold text-muted-foreground mb-1">Best Value</div>
                    <div className="font-bold text-primary">{bestValue.store}</div>
                    <div className="text-sm text-muted-foreground">{bestValue.price}</div>
                  </div>
                )}
                {bestPrice && (
                  <div className="bg-background/50 p-3 rounded-lg border border-cyan-500/20">
                    <div className="text-xs font-semibold text-muted-foreground mb-1">Lowest Price</div>
                    <div className="font-bold text-cyan-400">{bestPrice.store}</div>
                    <div className="text-sm text-muted-foreground">{bestPrice.price}</div>
                  </div>
                )}
                {premiumOption && (
                  <div className="bg-background/50 p-3 rounded-lg border border-purple-500/20">
                    <div className="text-xs font-semibold text-muted-foreground mb-1">Premium Quality</div>
                    <div className="font-bold text-purple-400">{premiumOption.store}</div>
                    <div className="text-sm text-muted-foreground">{premiumOption.price}</div>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Store Results Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {storeList.map((store, idx) => (
              <Card key={idx} className="p-5 space-y-3 hover-elevate transition-all flex flex-col" data-testid={`card-store-${idx}`}>
                {/* Store Name */}
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-lg">{store.store}</h3>
                  {store.recommendation && (
                    <Badge variant="default" className="bg-cyan-600 text-white shrink-0 text-xs">
                      {store.recommendation}
                    </Badge>
                  )}
                </div>

                {/* Price */}
                <div className="text-2xl font-bold text-cyan-400">{store.price}</div>

                {/* Quality */}
                <Badge variant="outline" className="w-fit text-xs">
                  {store.quality} Quality
                </Badge>

                {/* Delivery */}
                <div className="text-sm text-muted-foreground space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-cyan-400">✓</span>
                    <span>{store.delivery}</span>
                  </div>
                </div>

                {/* Button */}
                <Button
                  className="mt-auto"
                  variant="outline"
                  onClick={() => window.open(store.url, "_blank")}
                  data-testid={`button-visit-${idx}`}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Visit Store
                </Button>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
