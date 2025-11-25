import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Car } from "lucide-react";

export default function ExploreCarFinder() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Car Finder
        </h1>
        <p className="text-muted-foreground">Discover and compare vehicles from multiple marketplaces</p>
      </div>

      <Card className="p-12 text-center space-y-4 bg-gradient-to-br from-primary/5 via-purple-500/5 to-transparent">
        <div className="flex justify-center">
          <div className="p-4 bg-primary/10 rounded-full">
            <ShoppingCart className="h-12 w-12 text-primary" />
          </div>
        </div>
        <h2 className="text-2xl font-bold">Car Finder Coming Soon</h2>
        <p className="text-muted-foreground max-w-sm mx-auto">
          Search and compare vehicles across multiple marketplaces with intelligent filtering and recommendations.
        </p>
        <Button disabled data-testid="button-car-finder">
          <Car className="h-4 w-4 mr-2" />
          Coming Soon
        </Button>
      </Card>
    </div>
  );
}
