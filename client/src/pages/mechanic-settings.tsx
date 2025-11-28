import { Card } from "@/components/ui/card";
import { Settings } from "lucide-react";

export default function MechanicSettings() {
  return (
    <div className="p-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Business Settings</h1>
        <p className="text-muted-foreground">Manage your account settings and preferences</p>
      </div>

      <Card className="p-8 rounded-xl border border-primary/20 bg-muted/20 backdrop-blur-sm">
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <Settings className="h-12 w-12 text-muted-foreground/40" />
          <p className="text-center font-medium text-muted-foreground">
            Welcome to your Mechanic Dashboard. Your business tools will appear here.
          </p>
        </div>
      </Card>
    </div>
  );
}
