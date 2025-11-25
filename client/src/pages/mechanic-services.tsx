import { Card } from "@/components/ui/card";
import { Wrench } from "lucide-react";

export default function MechanicServices() {
  return (
    <div className="p-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Services & Pricing</h1>
        <p className="text-muted-foreground">Configure your service offerings and rates</p>
      </div>

      <Card className="p-8 rounded-xl border border-primary/20 bg-muted/20 backdrop-blur-sm">
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <Wrench className="h-12 w-12 text-muted-foreground/40" />
          <p className="text-center font-medium text-muted-foreground">
            Welcome to your Mechanic Dashboard. Your business tools will appear here.
          </p>
        </div>
      </Card>
    </div>
  );
}
