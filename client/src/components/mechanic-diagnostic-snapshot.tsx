import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, Clock, Zap } from "lucide-react";

interface DiagnosticIssue {
  id: string;
  type: "brake" | "coolant" | "oil" | "temperature" | "other";
  count: number;
  severity: "critical" | "warning" | "info";
}

interface MechanicDiagnosticSnapshotProps {
  issues?: DiagnosticIssue[] | any[];
  title?: string;
}

const typeConfig = {
  brake: { icon: AlertTriangle, label: "Brake Pad Anomalies", color: "red" },
  coolant: { icon: AlertTriangle, label: "Coolant Issues", color: "orange" },
  oil: { icon: Clock, label: "Oil Changes Overdue", color: "yellow" },
  temperature: { icon: Zap, label: "High Temperature Events", color: "red" },
  other: { icon: CheckCircle2, label: "Other Issues", color: "blue" },
};

const severityColors = {
  critical: "text-red-400",
  warning: "text-orange-400",
  info: "text-blue-400",
};

export function MechanicDiagnosticSnapshot({
  issues,
  title = "Vehicle Issues Detected Today",
}: MechanicDiagnosticSnapshotProps) {
  // Use provided issues or default demo issues
  const displayIssues = issues && issues.length > 0 ? issues : [
    { id: "1", type: "brake", count: 2, severity: "critical" },
    { id: "2", type: "coolant", count: 1, severity: "warning" },
    { id: "3", type: "oil", count: 3, severity: "warning" },
    { id: "4", type: "temperature", count: 1, severity: "critical" },
  ];
  return (
    <Card className="p-6 border-red-500/30 bg-gradient-to-br from-red-500/5 to-orange-500/5 hover-elevate">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-500/20 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-red-400" />
          </div>
          <h3 className="text-lg font-semibold">{title}</h3>
        </div>

        <div className="space-y-2 pl-11">
          {displayIssues.map((issue) => {
            const config = typeConfig[issue.type as keyof typeof typeConfig];
            const Icon = config?.icon || AlertTriangle;
            return (
              <div
                key={issue.id}
                className="flex items-center justify-between p-2 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {issue.count} {config?.label || "Issues"}
                  </span>
                </div>
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    issue.severity === "critical"
                      ? "border-red-500/50 bg-red-500/10"
                      : issue.severity === "warning"
                        ? "border-orange-500/50 bg-orange-500/10"
                        : "border-blue-500/50 bg-blue-500/10"
                  } ${severityColors[issue.severity as keyof typeof severityColors]}`}
                >
                  {issue.severity.charAt(0).toUpperCase() + issue.severity.slice(1)}
                </Badge>
              </div>
            );
          })}
        </div>

        <div className="pt-2 border-t border-muted/20">
          <p className="text-xs text-muted-foreground">
            {displayIssues.reduce((sum: number, i: any) => sum + i.count, 0)} issues require attention · Review with EvoSync AI for smart recommendations
          </p>
        </div>
      </div>
    </Card>
  );
}
