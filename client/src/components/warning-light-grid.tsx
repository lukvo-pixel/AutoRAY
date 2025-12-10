import { useState, useMemo } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { WarningLightModal } from "./warning-light-modal";
import * as LucideIcons from "lucide-react";
import { WARNING_LIGHT_DEFINITIONS, type WarningLightDefinition } from "@shared/schema";

interface WarningLightGridProps {
  selectedLightIds: string[];
  onLightToggle: (lightId: string, name: string) => void;
  className?: string;
}

export function WarningLightGrid({ selectedLightIds, onLightToggle, className }: WarningLightGridProps) {
  const [selectedLight, setSelectedLight] = useState<WarningLightDefinition | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "critical":
        return "bg-red-500/20 border-red-400/50 hover:bg-red-500/30 hover:border-red-400/70 shadow-[0_0_12px_rgba(239,68,68,0.3)]";
      case "warning":
        return "bg-yellow-500/20 border-yellow-400/50 hover:bg-yellow-500/30 hover:border-yellow-400/70 shadow-[0_0_12px_rgba(234,179,8,0.3)]";
      case "info":
        return "bg-green-500/20 border-green-400/50 hover:bg-green-500/30 hover:border-green-400/70 shadow-[0_0_12px_rgba(34,197,94,0.3)]";
      default:
        return "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20";
    }
  };

  const getIconColor = (category: string) => {
    switch (category) {
      case "critical":
        return "text-red-300";
      case "warning":
        return "text-yellow-300";
      case "info":
        return "text-green-300";
      default:
        return "text-white/60";
    }
  };

  const handleLightClick = (light: WarningLightDefinition) => {
    setSelectedLight(light);
    setIsModalOpen(true);
  };

  const handleSelectFromModal = (light: WarningLightDefinition) => {
    onLightToggle(light.id, light.name);
    setIsModalOpen(false);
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
    };
    return icons[iconName] || null;
  };

  return (
    <>
      <ScrollArea className={cn("w-full", className)}>
        <div className="flex flex-col gap-4 pr-4">
          {/* Selected Lights Section */}
          {selectedLightIds.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-white/80 mb-2">Selected Warning Lights</h3>
              <div className="flex flex-wrap gap-2">
                {selectedLightIds.map((lightId) => {
                  const light = WARNING_LIGHT_DEFINITIONS.find((l) => l.id === lightId);
                  if (!light) return null;
                  const Icon = getLucideIcon(light.icon);
                  
                  return (
                    <div
                      key={lightId}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border",
                        getCategoryColor(light.category),
                        "text-white/90"
                      )}
                      data-testid={`chip-selected-warning-${lightId}`}
                    >
                      {Icon && <Icon className={cn("h-3.5 w-3.5", getIconColor(light.category))} />}
                      {light.name}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onLightToggle(lightId, light.name);
                        }}
                        className="ml-1 hover:text-white/60 transition-colors"
                        data-testid={`button-remove-warning-${lightId}`}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Available Lights Grid */}
          <div>
            <h3 className="text-sm font-medium text-white/80 mb-2">Available Warning Lights</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {WARNING_LIGHT_DEFINITIONS.map((light) => {
                const Icon = getLucideIcon(light.icon);
                const isSelected = selectedLightIds.includes(light.id);
                
                return (
                  <button
                    key={light.id}
                    type="button"
                    onClick={() => handleLightClick(light)}
                    className={cn(
                      "relative flex flex-col items-center gap-2 p-3 rounded-lg border transition-all duration-200",
                      "focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:ring-offset-1 focus:ring-offset-transparent",
                      getCategoryColor(light.category),
                      "hover:scale-105 hover:shadow-lg",
                      isSelected && "ring-2 ring-cyan-400/60 scale-105"
                    )}
                    data-testid={`button-warning-light-${light.id}`}
                  >
                    {Icon && (
                      <div className={cn("h-8 w-8 flex items-center justify-center", getIconColor(light.category))}>
                        <Icon className="h-6 w-6" />
                      </div>
                    )}
                    <div className="text-center">
                      <p className="text-xs font-semibold text-white truncate max-w-full">{light.name}</p>
                      <p className="text-[10px] text-white/60 capitalize">{light.category}</p>
                    </div>
                    {isSelected && (
                      <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-cyan-400 rounded-full" data-testid={`indicator-selected-${light.id}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </ScrollArea>

      {selectedLight && (
        <WarningLightModal
          light={selectedLight}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSelect={() => handleSelectFromModal(selectedLight)}
          isSelected={selectedLightIds.includes(selectedLight.id)}
        />
      )}
    </>
  );
}
