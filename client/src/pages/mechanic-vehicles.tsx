import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Car } from "lucide-react";

export default function MechanicVehiclesPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Car className="h-8 w-8 text-rose-400" />
          <h1 className="text-3xl font-bold">Vehicles In Service</h1>
        </div>
        <p className="text-muted-foreground mb-6">Track vehicles currently under maintenance</p>
        <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
          <Badge className="mb-4">Coming Soon</Badge>
          <h2 className="text-2xl font-semibold">Active Work Orders</h2>
          <p className="text-muted-foreground mt-2">Monitor all vehicles currently in your shop with detailed status and progress tracking.</p>
        </Card>
      </div>
    </div>
  );
}
