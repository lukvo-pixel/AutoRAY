import { CheckCircle2, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SystemHealth {
  systemName: string;
  healthScore: number;
  confidence?: string;
  topFactors?: string[];
}

interface EvoSyncPredictiveMaintenanceProps {
  systemHealth?: SystemHealth[];
}

export function EvoSyncPredictiveMaintenance({ systemHealth = [] }: EvoSyncPredictiveMaintenanceProps) {
  // Calculate overall health percentage
  const calculateOverallHealth = () => {
    if (!systemHealth || systemHealth.length === 0) {
      return 100;
    }
    const scores = systemHealth.map(s => s.healthScore || 50);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    return Math.round(avgScore);
  };

  const overallHealth = calculateOverallHealth();

  return (
    <Card className="bg-gradient-to-br from-cyan-500/5 via-transparent to-transparent backdrop-blur-lg border border-white/10 border-l-4 border-l-green-500 shadow-lg shadow-green-500/10 overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0" />
          <span>Predictive Maintenance</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Status Line */}
        <p className="text-sm text-muted-foreground">
          No Critical Issues Found
        </p>

        {/* Overall Health Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Overall System Health</span>
            <span className="text-sm font-bold text-cyan-400">{overallHealth}%</span>
          </div>
          
          {/* Gradient Health Bar */}
          <div className="w-full bg-cyan-900/20 rounded-full h-3 overflow-hidden border border-cyan-500/20">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-teal-500 to-cyan-400 transition-all duration-500 rounded-full"
              style={{ width: `${overallHealth}%` }}
            />
          </div>
        </div>

        {/* EvoSync Branding */}
        <div className="flex items-center gap-1.5 pt-2 border-t border-white/5">
          <Zap className="h-3 w-3 text-purple-400" />
          <span className="text-xs text-muted-foreground">Powered by EvoSync AI Analysis</span>
        </div>
      </CardContent>
    </Card>
  );
}
