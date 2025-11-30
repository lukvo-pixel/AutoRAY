import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car, Plus } from "lucide-react";

type MarketplaceTab = "used" | "new";

export default function ExploreCarFinder() {
  const [activeTab, setActiveTab] = useState<MarketplaceTab>("used");

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Car Finder
        </h1>
        <p className="text-muted-foreground">Discover and compare vehicles from multiple marketplaces</p>
      </div>

      {/* Tab Toggle */}
      <div className="flex gap-3">
        <button
          onClick={() => setActiveTab("used")}
          className={`px-6 py-2 rounded-full font-medium transition-all duration-200 ${
            activeTab === "used"
              ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50 scale-105"
              : "bg-background/50 border border-primary/20 text-muted-foreground hover:text-foreground"
          }`}
          data-testid="button-used-cars-tab"
        >
          Used Cars Marketplace
        </button>
        <button
          onClick={() => setActiveTab("new")}
          className={`px-6 py-2 rounded-full font-medium transition-all duration-200 ${
            activeTab === "new"
              ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50 scale-105"
              : "bg-background/50 border border-primary/20 text-muted-foreground hover:text-foreground"
          }`}
          data-testid="button-new-cars-tab"
        >
          New Cars Marketplace
        </button>
      </div>

      {/* Hero Summary Bar */}
      <Card className="p-4 bg-gradient-to-r from-primary/10 via-purple-500/10 to-transparent border-primary/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/20 rounded-lg">
            <Car className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              {activeTab === "used"
                ? "Browse verified used vehicles or list your own car for sale."
                : "Discover brand-new vehicles from trusted dealers."}
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="text-center px-3">
            <p className="text-xs text-muted-foreground">Total Listings</p>
            <p className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              {activeTab === "used" ? "1,240" : "342"}
            </p>
          </div>
          <div className="text-center px-3">
            <p className="text-xs text-muted-foreground">Average Price</p>
            <p className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              {activeTab === "used" ? "$24.9K" : "$45.2K"}
            </p>
          </div>
          <div className="text-center px-3">
            <p className="text-xs text-muted-foreground">Top Region</p>
            <p className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              California
            </p>
          </div>
        </div>
      </Card>

      {/* Placeholder for content (Task 2 will add filters + listings) */}
      <div className="text-center py-12">
        <p className="text-muted-foreground">Marketplace content loading...</p>
      </div>
    </div>
  );
}
