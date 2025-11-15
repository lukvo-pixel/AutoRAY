import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calculator, DollarSign, TrendingDown, TrendingUp } from "lucide-react";

export function CostCalculator() {
  const [partCost, setPartCost] = useState("");
  const [laborHours, setLaborHours] = useState("");
  const [laborRate, setLaborRate] = useState("100");
  
  const partAmount = parseFloat(partCost) || 0;
  const hours = parseFloat(laborHours) || 0;
  const rate = parseFloat(laborRate) || 0;
  const laborCost = hours * rate;
  const totalCost = partAmount + laborCost;
  const diyvsProSavings = laborCost;

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-background" data-testid="card-cost-calculator">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/10">
            <Calculator className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Cost Calculator</CardTitle>
            <CardDescription>Estimate your repair costs</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="part-cost">Part Cost</Label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="part-cost"
              type="number"
              placeholder="0.00"
              value={partCost}
              onChange={(e) => setPartCost(e.target.value)}
              className="pl-9"
              data-testid="input-part-cost"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="labor-hours">Labor Hours</Label>
            <Input
              id="labor-hours"
              type="number"
              placeholder="0"
              value={laborHours}
              onChange={(e) => setLaborHours(e.target.value)}
              data-testid="input-labor-hours"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="labor-rate">Rate/Hour</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="labor-rate"
                type="number"
                value={laborRate}
                onChange={(e) => setLaborRate(e.target.value)}
                className="pl-9"
                data-testid="input-labor-rate"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 space-y-3 border-t border-primary/10">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Parts:</span>
            <span className="font-medium font-mono">${partAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Labor:</span>
            <span className="font-medium font-mono">${laborCost.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-primary/10">
            <span className="font-semibold">Total:</span>
            <span className="text-2xl font-bold text-primary font-mono" data-testid="text-total-cost">
              ${totalCost.toFixed(2)}
            </span>
          </div>
        </div>

        {diyvsProSavings > 0 && totalCost > 0 && (
          <div className="p-4 rounded-lg bg-chart-2/10 border border-chart-2/20">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="h-4 w-4 text-chart-2" />
              <span className="text-sm font-medium">DIY Savings</span>
            </div>
            <p className="text-xs text-muted-foreground mb-2">
              Save ${diyvsProSavings.toFixed(2)} by doing it yourself
            </p>
            <Badge variant="outline" className="border-chart-2/50 text-chart-2">
              {((diyvsProSavings / totalCost) * 100).toFixed(0)}% savings
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
