import { AlertTriangle, CheckCircle2, AlertCircle, Activity, Zap } from "lucide-react";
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
  // Calculate overall health and determine severity
  const calculateSeverity = () => {
    if (!systemHealth || systemHealth.length === 0) {
      return { level: "stable", score: 100 };
    }

    const scores = systemHealth.map(s => s.healthScore || 50);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const criticalSystems = systemHealth.filter(s => (s.healthScore || 50) < 40);
    const warningSystems = systemHealth.filter(s => {
      const score = s.healthScore || 50;
      return score >= 40 && score < 70;
    });

    let level = "stable";
    if (criticalSystems.length > 0) {
      level = "critical";
    } else if (warningSystems.length >= 1) {
      level = "warning";
    }

    return { level, score: Math.round(avgScore), criticalSystems, warningSystems };
  };

  const severity = calculateSeverity();
  const isCritical = severity.level === "critical";
  const isWarning = severity.level === "warning";
  const isStable = severity.level === "stable";

  // Get border and glow colors based on severity
  const getBorderColor = () => {
    if (isCritical) return "border-l-4 border-l-red-500";
    if (isWarning) return "border-l-4 border-l-orange-500";
    return "border-l-4 border-l-green-500";
  };

  const getGradient = () => {
    if (isCritical) return "from-red-500/5 via-red-500/2 to-transparent";
    if (isWarning) return "from-orange-500/5 via-orange-500/2 to-transparent";
    return "from-green-500/5 via-green-500/2 to-transparent";
  };

  const getShadow = () => {
    if (isCritical) return "shadow-lg shadow-red-500/10";
    if (isWarning) return "shadow-lg shadow-orange-500/10";
    return "shadow-lg shadow-green-500/10";
  };

  const getAccentColor = () => {
    if (isCritical) return "text-red-400";
    if (isWarning) return "text-orange-400";
    return "text-green-400";
  };

  const getFlaggedSystems = () => {
    if (isStable) return [];
    return [...(severity.criticalSystems || []), ...(severity.warningSystems || [])];
  };

  return (
    <Card className={`bg-gradient-to-br ${getGradient()} backdrop-blur-lg border border-white/10 ${getBorderColor()} ${getShadow()} overflow-hidden`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            {isStable && (
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckCircle2 className={`h-5 w-5 ${getAccentColor()} flex-shrink-0`} />
                <span>System Status: Stable</span>
              </CardTitle>
            )}
            {isWarning && (
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertCircle className={`h-5 w-5 ${getAccentColor()} flex-shrink-0`} />
                <span>Attention Recommended</span>
              </CardTitle>
            )}
            {isCritical && (
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertTriangle className={`h-5 w-5 ${getAccentColor()} animate-pulse flex-shrink-0`} />
                <span>⚠️ Critical Maintenance Required</span>
              </CardTitle>
            )}
          </div>
          <Activity className={`h-5 w-5 ${getAccentColor()} flex-shrink-0 animate-pulse`} />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* AI Message */}
        <div className="space-y-3">
          {isStable && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your vehicle is operating within normal parameters. EvoSync did not detect any urgent maintenance needs. Continue regular maintenance intervals to keep your vehicle in top condition.
            </p>
          )}
          {isWarning && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              Please check your system health. EvoSync has detected early signs of component wear. These issues are not urgent yet, but addressing them soon can prevent future failures and save you money on repairs.
            </p>
          )}
          {isCritical && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              EvoSync has detected high-risk issues that may impact your vehicle's safety and performance. Immediate service is strongly recommended. Contact a mechanic to schedule maintenance right away.
            </p>
          )}
        </div>

        {/* Health Score Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-foreground">Overall Health</span>
            <span className={`text-sm font-bold ${getAccentColor()}`}>{severity.score}%</span>
          </div>
          <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden border border-white/5">
            <div
              className={`h-full transition-all duration-500 ${
                isCritical ? "bg-red-500" : isWarning ? "bg-orange-500" : "bg-green-500"
              }`}
              style={{ width: `${severity.score}%` }}
            />
          </div>
        </div>

        {/* Flagged Components */}
        {getFlaggedSystems().length > 0 && (
          <div className="space-y-2 pt-2 border-t border-white/5">
            <p className="text-xs font-medium text-foreground">Flagged Components:</p>
            <div className="grid grid-cols-2 gap-2">
              {getFlaggedSystems().map((system) => {
                const healthPercent = system.healthScore || 50;
                const isSystemCritical = healthPercent < 40;
                return (
                  <div
                    key={system.systemName}
                    className={`p-2 rounded-lg border ${
                      isSystemCritical
                        ? "bg-red-500/10 border-red-500/30"
                        : "bg-orange-500/10 border-orange-500/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-xs font-medium ${isSystemCritical ? "text-red-400" : "text-orange-400"}`}>
                        {system.systemName}
                      </span>
                      <span className={`text-xs font-bold ${isSystemCritical ? "text-red-400" : "text-orange-400"}`}>
                        {Math.round(healthPercent)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* EvoSync Branding */}
        <div className="flex items-center gap-1.5 pt-2 border-t border-white/5">
          <Zap className="h-3 w-3 text-purple-400" />
          <span className="text-xs text-muted-foreground">Powered by EvoSync AI Analysis</span>
        </div>
      </CardContent>
    </Card>
  );
}
