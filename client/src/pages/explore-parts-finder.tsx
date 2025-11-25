import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Wrench } from "lucide-react";

export default function ExplorePartsFinder() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Parts Finder
        </h1>
        <p className="text-muted-foreground">Find and compare automotive parts from multiple suppliers</p>
      </div>

      <Card className="p-12 text-center space-y-4 bg-gradient-to-br from-primary/5 via-purple-500/5 to-transparent">
        <div className="flex justify-center">
          <div className="p-4 bg-primary/10 rounded-full">
            <Search className="h-12 w-12 text-primary" />
          </div>
        </div>
        <h2 className="text-2xl font-bold">Parts Finder Coming Soon</h2>
        <p className="text-muted-foreground max-w-sm mx-auto">
          Search and compare automotive parts across multiple suppliers with our intelligent price finder.
        </p>
        <Button disabled data-testid="button-parts-finder">
          <Wrench className="h-4 w-4 mr-2" />
          Coming Soon
        </Button>
      </Card>
    </div>
  );
}
