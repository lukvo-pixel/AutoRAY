import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Calculator, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function AIRepairCostEstimator() {
  const { toast } = useToast();
  const [service, setService] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [estimates, setEstimates] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const estimateCost = async () => {
    if (!service || !vehicle) {
      toast({ title: "Missing Info", description: "Enter service and vehicle details", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const response: any = await apiRequest("POST", "/api/ai/estimate-cost", { service, vehicle });
      const json = await response.json();
      if (json?.estimates) {
        setEstimates(json.estimates);
        toast({ title: "Success", description: "Cost estimate generated!" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to estimate cost", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Calculator className="h-8 w-8 text-primary" />
          AI Repair Cost Estimator
        </h1>
        <p className="text-muted-foreground">Compare costs: Local Shop vs Dealership vs DIY</p>
      </div>

      <Card className="p-6 space-y-4">
        <div>
          <label className="text-sm font-semibold mb-2 block">Service Type</label>
          <Input
            placeholder="e.g., Transmission Repair, Battery Replacement..."
            value={service}
            onChange={(e) => setService(e.target.value)}
            data-testid="input-service"
          />
        </div>

        <div>
          <label className="text-sm font-semibold mb-2 block">Vehicle</label>
          <Input
            placeholder="e.g., 2020 Tesla Model 3"
            value={vehicle}
            onChange={(e) => setVehicle(e.target.value)}
            data-testid="input-vehicle"
          />
        </div>

        <Button onClick={estimateCost} disabled={loading} className="w-full" data-testid="button-estimate">
          {loading ? "Estimating..." : "Estimate Cost"}
        </Button>
      </Card>

      {estimates && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6 space-y-3 border-orange-500/30 bg-orange-500/5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Local Shop</h3>
              <Badge variant="secondary">Recommended</Badge>
            </div>
            <div className="text-3xl font-bold text-orange-500">${estimates.localShop || 250}</div>
            <p className="text-sm text-muted-foreground">Average cost at independent shop</p>
          </Card>

          <Card className="p-6 space-y-3 border-blue-500/30 bg-blue-500/5">
            <h3 className="font-bold">Dealership</h3>
            <div className="text-3xl font-bold text-blue-500">${estimates.dealership || 450}</div>
            <p className="text-sm text-muted-foreground">OEM parts & warranty</p>
          </Card>

          <Card className="p-6 space-y-3 border-green-500/30 bg-green-500/5">
            <h3 className="font-bold">DIY</h3>
            <div className="text-3xl font-bold text-green-500">${estimates.diy || 80}</div>
            <p className="text-sm text-muted-foreground">Parts only, no labor</p>
          </Card>
        </div>
      )}
    </div>
  );
}
