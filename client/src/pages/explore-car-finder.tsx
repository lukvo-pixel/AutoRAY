import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car, Plus } from "lucide-react";
import { lazy } from "react";

const CarSellerDashboard = lazy(() => import("@/pages/car-seller-dashboard"));

type MarketplaceTab = "used" | "new" | "seller";

interface CarListing {
  id: string;
  year: number;
  make: string;
  model: string;
  price: number;
  mileage: number;
  city: string;
  state: string;
}

export default function ExploreCarFinder() {
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<MarketplaceTab>("used");

  const { data: allListings = [] } = useQuery({
    queryKey: ["/api/listings"],
    queryFn: async () => {
      const res = await fetch("/api/listings");
      if (!res.ok) return [];
      return res.json();
    },
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Car Finder
        </h1>
        <p className="text-muted-foreground">Discover and compare vehicles from multiple marketplaces</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <button
          onClick={() => setActiveTab("used")}
          className={`px-6 py-2 rounded-full font-medium transition-all ${
            activeTab === "used"
              ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
              : "bg-background/50 border border-primary/20 text-muted-foreground"
          }`}
          data-testid="button-used-cars-tab"
        >
          Used Cars
        </button>
        <button
          onClick={() => setActiveTab("new")}
          className={`px-6 py-2 rounded-full font-medium transition-all ${
            activeTab === "new"
              ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
              : "bg-background/50 border border-primary/20 text-muted-foreground"
          }`}
          data-testid="button-new-cars-tab"
        >
          New Cars
        </button>
      </div>

      {activeTab !== "seller" ? (
        <div className="space-y-4">
          <Card className="p-4 bg-gradient-to-r from-primary/10 to-transparent border-primary/20 flex items-center justify-between">
            <p className="text-sm font-medium">
              {activeTab === "used" ? "Browse used vehicles or list your car for sale" : "Discover new vehicles"}
            </p>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Total Listings</p>
              <p className="text-lg font-bold text-cyan-400">{allListings.length}</p>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button onClick={() => navigate("/marketplace/list-car")} className="gap-2 bg-gradient-to-r from-cyan-500 to-blue-500" data-testid="button-list-car">
              <Plus className="h-4 w-4" />
              List Your Car for Sale
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allListings.length === 0 ? (
              <Card className="col-span-full p-8 text-center border-primary/20">
                <p className="text-muted-foreground">No listings found</p>
              </Card>
            ) : (
              allListings.map((car: CarListing) => (
                <Card key={car.id} className="overflow-hidden bg-gradient-to-br from-card/80 to-card/40 border-primary/20 hover:shadow-lg transition-all cursor-pointer" data-testid={`card-car-${car.id}`}>
                  <div className="p-4 space-y-2">
                    <h3 className="font-bold text-white">
                      {car.year} {car.make} {car.model}
                    </h3>
                    <p className="text-lg font-bold text-cyan-400">${(car.price / 100).toLocaleString()}</p>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>{car.mileage.toLocaleString()} miles</p>
                      <p>{car.city}, {car.state}</p>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      ) : (
        <CarSellerDashboard />
      )}
    </div>
  );
}
