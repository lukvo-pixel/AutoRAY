import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wrench } from "lucide-react";

export default function MechanicServicesPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Wrench className="h-8 w-8 text-orange-400" />
          <h1 className="text-3xl font-bold">Manage Services & Pricing</h1>
        </div>
        <p className="text-muted-foreground mb-6">Add, edit, and price your services</p>
        <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
          <Badge className="mb-4">Coming Soon</Badge>
          <h2 className="text-2xl font-semibold">Service Catalog</h2>
          <p className="text-muted-foreground mt-2">Manage your service offerings with AI-powered pricing recommendations.</p>
        </Card>
      </div>
    </div>
  );
}
