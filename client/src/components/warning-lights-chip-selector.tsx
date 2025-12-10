import { cn } from "@/lib/utils";
import { WARNING_LIGHT_DEFINITIONS, type WarningLight } from "@shared/schema";
import * as LucideIcons from "lucide-react";

interface WarningLightsChipSelectorProps {
  value?: WarningLight[];
  onChange?: (value: WarningLight[]) => void;
  className?: string;
  readOnly?: boolean;
}

export function WarningLightsChipSelector({ 
  value = [], 
  onChange, 
  className,
  readOnly = false
}: WarningLightsChipSelectorProps) {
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
      default:
        return "bg-white/5 border-white/10 text-white/60";
    }
  };

  const toggleLight = (light: WarningLight) => {
    if (readOnly || !onChange) return;
    
    const newValue = value.some(l => l.id === light.id)
      ? value.filter(l => l.id !== light.id)
      : [...value, light];
    
    onChange(newValue);
  };

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {value.map((light) => {
        const definition = WARNING_LIGHT_DEFINITIONS.find(d => d.id === light.id);
        if (!definition) return null;
        
        const Icon = getLucideIcon(definition.icon);
        
        return (
          <button
            key={light.id}
            type="button"
            onClick={() => toggleLight(light)}
            disabled={readOnly}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200",
              "border focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:ring-offset-1 focus:ring-offset-transparent",
              getCategoryColor(definition.category),
              readOnly && "cursor-not-allowed opacity-75"
            )}
            data-testid={`chip-warning-light-${light.id}`}
          >
            {Icon && <Icon className="h-3.5 w-3.5" />}
            {definition.name}
            {!readOnly && (
              <span className="ml-1 opacity-60 hover:opacity-100">×</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
