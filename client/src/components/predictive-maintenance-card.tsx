import { Badge } from "@/components/ui/badge";
import { Clock, DollarSign, TrendingUp, Flame } from "lucide-react";

interface Risk {
  type?: string;
  title?: string;
  severity?: string;
  riskLevel?: string;
  dueMileage?: number;
  dueTime?: string;
  timeLeft?: string;
  riskPercent?: number;
  failureRiskPercent?: number;
  dealershipCostRange?: [number, number] | null;
  localCostRange?: [number, number] | null;
  nationalAverage?: [number, number] | null;
  userCostRange?: [number, number] | null;
  estimatedSavings?: number;
  earlySavings?: string;
  onClick?: () => void;
}

interface PredictiveMaintenanceContainerProps {
  predictiveMaintenance?: {
    risks?: Risk[];
    items?: Risk[];
  };
}

interface PredictiveMaintenanceCardProps extends Risk {
  title: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  riskPercent: number;
  timeLeft?: string;
  dealershipCostRange?: [number, number] | null;
  localCostRange?: [number, number] | null;
  nationalAverage?: [number, number] | null;
  userCostRange?: [number, number] | null;
  estimatedSavings?: number;
  earlySavings?: string;
  onClick?: () => void;
}

// Wrapper component that handles multiple risks
export function PredictiveMaintenanceContainer({ predictiveMaintenance }: PredictiveMaintenanceContainerProps) {
  const risks = predictiveMaintenance?.risks || predictiveMaintenance?.items || [];

  if (!risks || risks.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-muted-foreground">No predictive maintenance items found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {risks.map((risk, idx) => (
        <div key={idx} className="text-sm">
          <p className="font-semibold">{risk.type || risk.title || 'Maintenance'}</p>
          <ul className="text-xs text-muted-foreground mt-1 space-y-1">
            <li>
              Due: {risk.dueMileage ? `${risk.dueMileage.toLocaleString()} miles` : risk.dueTime || 'TBD'}
            </li>
            <li>Severity: {risk.severity || risk.riskLevel || 'Medium'}</li>
          </ul>
        </div>
      ))}
    </div>
  );
}

// Individual card component
export function PredictiveMaintenanceCard({
  title,
  riskLevel,
  riskPercent,
  timeLeft,
  dealershipCostRange,
  localCostRange,
  nationalAverage,
  userCostRange,
  estimatedSavings,
  earlySavings,
  onClick
}: PredictiveMaintenanceCardProps) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'border-red-500/40 bg-red-500/10';
      case 'high': return 'border-orange-500/40 bg-orange-500/10';
      case 'medium': return 'border-yellow-500/40 bg-yellow-500/10';
      case 'low': return 'border-green-500/40 bg-green-500/10';
      default: return 'border-primary/30 bg-primary/10';
    }
  };

  const getSeverityTextColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-500';
      case 'high': return 'text-orange-500';
      case 'medium': return 'text-yellow-500';
      case 'low': return 'text-green-500';
      default: return 'text-primary';
    }
  };

  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-xl border backdrop-blur-lg transition-all duration-300 ${getSeverityColor(riskLevel)} ${onClick ? 'cursor-pointer hover-elevate' : ''} glass-neon-card`}
      data-testid={`predictive-maintenance-${title.toLowerCase().replace(/\s+/g, '-')}`}
      style={{
        boxShadow: riskLevel === 'critical' ? '0 0 20px rgba(239, 68, 68, 0.15), inset 0 1px 2px rgba(255,255,255,0.1)' :
                   riskLevel === 'high' ? '0 0 20px rgba(249, 115, 22, 0.15), inset 0 1px 2px rgba(255,255,255,0.1)' :
                   riskLevel === 'medium' ? '0 0 20px rgba(234, 179, 8, 0.15), inset 0 1px 2px rgba(255,255,255,0.1)' :
                   '0 0 20px rgba(34, 197, 94, 0.15), inset 0 1px 2px rgba(255,255,255,0.1)'
      }}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <Flame className={`h-4 w-4 ${getSeverityTextColor(riskLevel)} animate-pulse`} />
            <p className="text-sm font-bold tracking-wide">{title}</p>
          </div>
          <span className={`text-xs font-bold ${getSeverityTextColor(riskLevel)} neon-text`}>
            {riskPercent}% Risk
          </span>
        </div>
        <Badge 
          className={`capitalize text-xs ${getSeverityTextColor(riskLevel)} border-current bg-transparent`}
          variant="outline"
        >
          {riskLevel}
        </Badge>
      </div>

      <div className="space-y-1 text-xs text-muted-foreground">
        {timeLeft && (
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{timeLeft}</span>
          </div>
        )}
        
        {localCostRange && (
          <div className="flex items-center gap-1">
            <DollarSign className="h-3 w-3 text-green-500" />
            <span className="text-green-500">Local: ${localCostRange[0]}-${localCostRange[1]}</span>
          </div>
        )}

        {dealershipCostRange && (
          <div className="flex items-center gap-1">
            <DollarSign className="h-3 w-3 text-yellow-500" />
            <span className="text-yellow-500">Dealer: ${dealershipCostRange[0]}-${dealershipCostRange[1]}</span>
          </div>
        )}

        {nationalAverage && (
          <div className="flex items-center gap-1">
            <DollarSign className="h-3 w-3 text-blue-500" />
            <span className="text-blue-500">National Avg: ${nationalAverage[0]}-${nationalAverage[1]}</span>
          </div>
        )}

        {userCostRange && (
          <div className="flex items-center gap-1">
            <DollarSign className="h-3 w-3 text-cyan-500" />
            <span className="text-cyan-500">You Pay: ${userCostRange[0]}</span>
          </div>
        )}

        {estimatedSavings && estimatedSavings > 0 && (
          <div className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3 text-green-500" />
            <span className="text-green-500">Save ~${estimatedSavings}</span>
          </div>
        )}

        {earlySavings && !estimatedSavings && (
          <div className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            <span className="text-green-500/80">{earlySavings}</span>
          </div>
        )}
      </div>
    </div>
  );
}
