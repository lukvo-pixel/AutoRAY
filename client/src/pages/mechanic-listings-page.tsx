import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Store } from "lucide-react";

export default function MechanicListingsPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Store className="h-8 w-8 text-amber-400" />
          <h1 className="text-3xl font-bold">Manage Shop Listing</h1>
        </div>
        <p className="text-muted-foreground mb-6">Edit your shop profile and information</p>
        <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
          <Badge className="mb-4">Coming Soon</Badge>
          <h2 className="text-2xl font-semibold">Shop Profile Editor</h2>
          <p className="text-muted-foreground mt-2">Update your shop details, location, photos, and business information.</p>
        </Card>
      </div>
    </div>
  );
}
