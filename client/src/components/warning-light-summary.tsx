import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import * as LucideIcons from "lucide-react";
import { WARNING_LIGHT_DEFINITIONS, type WarningLight } from "@shared/schema";

interface WarningLightSummaryProps {
  warningLights: WarningLight[];
  groupBy?: "category" | "safetyLevel" | "system";
  maxDisplay?: number;
  compact?: boolean;
}

export function WarningLightSummary({
  warningLights,
  groupBy = "safetyLevel",
  maxDisplay = 6,
  compact = false,
}: WarningLightSummaryProps) {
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

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "critical":
        return "bg-red-500/20 border-red-400/50 text-red-300";
      case "warning":
        return "bg-yellow-500/20 border-yellow-400/50 text-yellow-300";
      case "info":
        return "bg-green-500/20 border-green-400/50 text-green-300";
      case "adas":
        return "bg-blue-500/20 border-blue-400/50 text-blue-300";
      case "hybrid_ev":
        return "bg-orange-500/20 border-orange-400/50 text-orange-300";
      case "drivetrain":
        return "bg-gray-500/20 border-gray-400/50 text-gray-300";
      case "body_security":
        return "bg-purple-500/20 border-purple-400/50 text-purple-300";
      case "lighting":
        return "bg-white/10 border-white/20 text-white/80";
      default:
        return "bg-white/5 border-white/10 text-white/60";
    }
  };

  const getSafetyLevelColor = (safetyLevel: string) => {
    switch (safetyLevel) {
      case "stop_driving":
        return "bg-red-500/20 border-red-400/50 text-red-300";
      case "service_soon":
        return "bg-yellow-500/20 border-yellow-400/50 text-yellow-300";
      case "normal":
        return "bg-green-500/20 border-green-400/50 text-green-300";
      default:
        return "bg-white/5 border-white/10 text-white/60";
    }
  };

  const getSafetyLevelLabel = (safetyLevel: string) => {
    switch (safetyLevel) {
      case "stop_driving":
        return "Stop";
      case "service_soon":
        return "Service";
      case "normal":
        return "Normal";
      default:
        return "Unknown";
    }
  };

  const groupedWarnings = useMemo(() => {
    if (warningLights.length === 0) {
      return [];
    }

    const grouped = warningLights.map((light) => {
      const definition = WARNING_LIGHT_DEFINITIONS.find((d) => d.id === light.id);
      return { ...light, definition };
    });

    if (groupBy === "category") {
      return grouped.sort((a, b) => {
        const categoryOrder: Record<string, number> = {
          critical: 0,
          warning: 1,
          info: 2,
          adas: 3,
          hybrid_ev: 4,
          drivetrain: 5,
          body_security: 6,
          lighting: 7,
        };
        return (categoryOrder[a.definition?.category || ""] || 99) - (categoryOrder[b.definition?.category || ""] || 99);
      });
    } else if (groupBy === "safetyLevel") {
      return grouped.sort((a, b) => {
        const safetyOrder: Record<string, number> = { stop_driving: 0, service_soon: 1, normal: 2 };
        return (safetyOrder[a.definition?.safetyLevel || ""] || 99) - (safetyOrder[b.definition?.safetyLevel || ""] || 99);
      });
    } else if (groupBy === "system") {
      return grouped.sort((a, b) => {
        const sysA = a.definition?.affectsSystem || "";
        const sysB = b.definition?.affectsSystem || "";
        return sysA.localeCompare(sysB);
      });
    }

    return grouped;
  }, [warningLights, groupBy]);

  if (warningLights.length === 0) {
    return (
      <div className="text-xs text-white/50">
        No active warning lights
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {groupedWarnings.slice(0, maxDisplay).map((warning) => {
        if (!warning.definition) return null;

        const Icon = getLucideIcon(warning.definition.icon);
        const colorClass = groupBy === "category" 
          ? getCategoryColor(warning.definition.category)
          : groupBy === "safetyLevel"
          ? getSafetyLevelColor(warning.definition.safetyLevel)
          : getCategoryColor(warning.definition.category);

        return (
          <div
            key={warning.id}
            className={cn(
              "inline-flex items-center gap-2 px-2 py-1 rounded-md text-xs font-medium border backdrop-blur-xl transition-all",
              colorClass,
              compact ? "mb-1" : "mb-2"
            )}
            data-testid={`badge-warning-light-${warning.id}`}
          >
            {Icon && !compact && <Icon className="h-3 w-3" />}
            <span className="text-white/90">{warning.definition.name}</span>
            {groupBy === "safetyLevel" && (
              <span className="ml-1 px-1.5 py-0.5 text-xs font-bold bg-white/10 rounded">
                {getSafetyLevelLabel(warning.definition.safetyLevel)}
              </span>
            )}
          </div>
        );
      })}

      {warningLights.length > maxDisplay && (
        <div className="text-xs text-white/50 pt-1">
          +{warningLights.length - maxDisplay} more warning light{warningLights.length - maxDisplay > 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}
