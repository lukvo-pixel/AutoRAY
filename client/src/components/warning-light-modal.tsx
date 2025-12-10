import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { AlertTriangle, Check, X } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { type WarningLightDefinition } from "@shared/schema";

interface WarningLightModalProps {
  light: WarningLightDefinition;
  isOpen: boolean;
  onClose: () => void;
  onSelect: () => void;
  isSelected: boolean;
}

export function WarningLightModal({ light, isOpen, onClose, onSelect, isSelected }: WarningLightModalProps) {
  const getCategoryColor = (category: string) => {
    switch (category) {
      case "critical":
        return "bg-red-500/20 border-red-400/50 text-red-300";
      case "warning":
        return "bg-yellow-500/20 border-yellow-400/50 text-yellow-300";
      case "info":
        return "bg-green-500/20 border-green-400/50 text-green-300";
      default:
        return "bg-white/5 border-white/10 text-white/60";
    }
  };

  const getLucideIcon = (iconName: string): React.ComponentType<any> | null => {
    const icons: Record<string, React.ComponentType<any>> = {
      AlertTriangle: LucideIcons.AlertTriangle,
      Battery: LucideIcons.Battery,
      AlertCircle: LucideIcons.AlertCircle,
      Droplets: LucideIcons.Droplets,
      Thermometer: LucideIcons.Thermometer,
      Gauge: LucideIcons.Gauge,
      Shield: LucideIcons.Shield,
      Zap: LucideIcons.Zap,
      Wrench: LucideIcons.Wrench,
      Leaf: LucideIcons.Leaf,
      Lock: LucideIcons.Lock,
      Cloud: LucideIcons.Cloud,
      Lightbulb: LucideIcons.Lightbulb,
      Key: LucideIcons.Key,
      Power: LucideIcons.Power,
      Plug: LucideIcons.Plug,
    };
    return icons[iconName] || null;
  };

  const getSeverityColor = (severity: number) => {
    if (severity <= 2) return "text-green-400";
    if (severity <= 3) return "text-yellow-400";
    return "text-red-400";
  };

  const getSeverityLabel = (severity: number) => {
    switch (severity) {
      case 1:
        return "Low";
      case 2:
        return "Moderate";
      case 3:
        return "High";
      case 4:
        return "Critical";
      case 5:
        return "Severe";
      default:
        return "Unknown";
    }
  };

  const Icon = getLucideIcon(light.icon);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={cn(
        "w-full max-w-2xl max-h-[90vh] overflow-auto",
        "bg-gradient-to-b from-slate-900 to-slate-950",
        "border border-white/10 backdrop-blur-xl"
      )}>
        <DialogHeader className={cn("space-y-4", getCategoryColor(light.category), "p-4 -m-6 mb-4 border-b border-white/10")}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {Icon && <Icon className="h-10 w-10" />}
              <div>
                <DialogTitle className="text-2xl">{light.name}</DialogTitle>
                <DialogDescription className="text-sm mt-1 text-white/70">
                  {light.affectsSystem}
                </DialogDescription>
              </div>
            </div>
            <Badge className={cn("text-xs font-semibold capitalize", getCategoryColor(light.category))}>
              {light.category}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-4 px-6 pb-6">
          {/* Meaning Card */}
          <Card className="border-white/10 bg-white/5 backdrop-blur">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">What This Means</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-white/80 leading-relaxed">{light.meaning}</p>
            </CardContent>
          </Card>

          {/* Safety Level Card */}
          <Card className={cn(
            "border-2 backdrop-blur",
            light.safetyLevel === "stop_driving"
              ? "bg-red-500/25 border-red-400/70"
              : light.safetyLevel === "service_soon"
              ? "bg-yellow-500/25 border-yellow-400/70"
              : "bg-green-500/25 border-green-400/70"
          )}>
            <CardHeader>
              <CardTitle className={cn(
                "text-lg font-bold",
                light.safetyLevel === "stop_driving"
                  ? "text-red-300"
                  : light.safetyLevel === "service_soon"
                  ? "text-yellow-300"
                  : "text-green-300"
              )}>
                {light.safetyLevel === "stop_driving"
                  ? "STOP DRIVING"
                  : light.safetyLevel === "service_soon"
                  ? "SERVICE SOON"
                  : "NORMAL OPERATION"}
              </CardTitle>
            </CardHeader>
          </Card>

          {/* Severity & System Info */}
          <div className="grid grid-cols-2 gap-4">
            {/* Severity Card */}
            <Card className="border-white/10 bg-white/5 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Severity Level</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div
                        key={i}
                        className={cn(
                          "h-2 w-2 rounded-full",
                          i < light.severity ? getSeverityColor(light.severity) : "bg-white/20"
                        )}
                      />
                    ))}
                  </div>
                  <span className={cn("text-sm font-semibold", getSeverityColor(light.severity))}>
                    {getSeverityLabel(light.severity)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* System Affected */}
            <Card className="border-white/10 bg-white/5 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Affected System</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-white/80">{light.affectsSystem}</p>
              </CardContent>
            </Card>
          </div>

          {/* Common Causes */}
          <Card className="border-white/10 bg-white/5 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-sm">Common Causes</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {light.commonCauses.map((cause, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-white/80">
                    <span className="text-cyan-400 font-bold">•</span>
                    <span>{cause}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Recommended Action */}
          <Card className={cn(
            "border-white/10 backdrop-blur",
            light.category === "critical" ? "bg-red-500/10" : light.category === "warning" ? "bg-yellow-500/10" : "bg-green-500/10"
          )}>
            <CardHeader>
              <CardTitle className="text-sm">What You Should Do</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-white/80 leading-relaxed">{light.recommendedAction}</p>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-white/10">
            <Button
              onClick={onSelect}
              className={cn(
                "flex-1 gap-2",
                isSelected
                  ? "bg-cyan-500/80 hover:bg-cyan-500 text-white"
                  : "bg-cyan-500 hover:bg-cyan-400 text-white"
              )}
              data-testid="button-select-warning-light"
            >
              {isSelected ? (
                <>
                  <Check className="h-4 w-4" />
                  Selected
                </>
              ) : (
                "Add to Vehicle"
              )}
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
              data-testid="button-close-warning-modal"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
