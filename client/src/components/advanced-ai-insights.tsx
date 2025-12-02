import { Activity, Zap } from "lucide-react";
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
  
  // Determine recommendation text based on health
  const getRecommendation = () => {
    if (overallHealth < 60) {
      return "EvoSync recommends reviewing your system for potential maintenance needs.";
    }
    return "Your vehicle is operating within normal parameters.";
  };

  return (
    <Card className="bg-gradient-to-br from-cyan-500/8 via-blue-500/5 to-transparent backdrop-blur-md border border-cyan-500/30 shadow-lg shadow-cyan-500/10 overflow-hidden hover-elevate transition-all">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="h-5 w-5 text-cyan-400 flex-shrink-0 animate-pulse" />
          <span className="text-white">Predictive Maintenance</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Overall Health Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-white/80">Overall System Health</span>
            <span className={`text-sm font-bold ${
              overallHealth < 60 ? "text-orange-400" : "text-cyan-400"
            }`}>{overallHealth}%</span>
          </div>
          
          {/* Gradient Health Bar with Glow */}
          <div className="w-full bg-cyan-900/20 rounded-full h-3 overflow-hidden border border-cyan-500/20 shadow-md shadow-cyan-500/10">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                overallHealth < 60 
                  ? "bg-gradient-to-r from-orange-500 via-orange-400 to-orange-300" 
                  : "bg-gradient-to-r from-cyan-500 via-teal-500 to-cyan-400"
              }`}
              style={{ width: `${overallHealth}%` }}
            />
          </div>
        </div>

        {/* AI Recommendation Text */}
        <p className="text-xs text-white/70 leading-relaxed">
          {getRecommendation()}
        </p>

        {/* EvoSync Branding */}
        <div className="flex items-center gap-1.5 pt-2 border-t border-cyan-500/10">
          <Zap className="h-3 w-3 text-purple-400" />
          <span className="text-xs text-white/60">Powered by EvoSync AI Analysis</span>
        </div>
      </CardContent>
    </Card>
  );
}
