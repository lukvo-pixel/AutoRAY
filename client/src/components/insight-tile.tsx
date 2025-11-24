import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AlertTriangle, CheckCircle2, AlertCircle } from "lucide-react";

interface MetricItem {
  label: string;
  value: string | number;
}

interface InsightTileProps {
  title: string;
  badgeLabel?: string;
  summary: string;
  metrics?: MetricItem[];
  riskLevel?: 'low' | 'medium' | 'high' | 'critical';
  onClick?: () => void;
}

export function InsightTile({
  title,
  badgeLabel,
  summary,
  metrics = [],
  riskLevel = 'low',
  onClick
}: InsightTileProps) {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'critical': return 'border-red-500/40 bg-red-500/10 text-red-500';
      case 'high': return 'border-orange-500/40 bg-orange-500/10 text-orange-500';
      case 'medium': return 'border-yellow-500/40 bg-yellow-500/10 text-yellow-500';
      case 'low': return 'border-green-500/40 bg-green-500/10 text-green-500';
      default: return 'border-primary/30 bg-primary/10 text-primary';
    }
  };

  const getStatusIcon = (level: string) => {
    switch (level) {
      case 'low': return <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />;
      case 'medium': return <AlertCircle className="h-3.5 w-3.5 text-yellow-500" />;
      case 'high':
      case 'critical': return <AlertTriangle className="h-3.5 w-3.5 text-red-500" />;
      default: return null;
    }
  };

  return (
    <div
      onClick={onClick}
      className={`p-3 rounded-lg border backdrop-blur-sm ${getRiskColor(riskLevel)} ${onClick ? 'cursor-pointer hover-elevate' : ''}`}
      data-testid={`insight-tile-${title.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {getStatusIcon(riskLevel)}
            <p className="text-sm font-semibold">{title}</p>
          </div>
          {badgeLabel && (
            <Badge variant="outline" className="text-xs border-current">
              {badgeLabel}
            </Badge>
          )}
        </div>
      </div>

      <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
        {summary}
      </p>

      {metrics.length > 0 && (
        <div className="space-y-1 pt-2 border-t border-current/20">
          {metrics.map((metric, idx) => (
            <div key={idx} className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">{metric.label}</span>
              <span className="font-semibold">{metric.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
