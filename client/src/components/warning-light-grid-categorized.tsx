import { useState, useMemo } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { WarningLightModal } from "./warning-light-modal";
import * as LucideIcons from "lucide-react";
import { WARNING_LIGHT_DEFINITIONS, type WarningLightDefinition } from "@shared/schema";
import { ChevronDown } from "lucide-react";

interface WarningLightGridCategorizedProps {
  selectedLightIds: string[];
  onLightToggle: (lightId: string, name: string) => void;
  className?: string;
}

type CategoryType = "critical" | "warning" | "info" | "adas" | "hybrid_ev" | "drivetrain" | "body_security" | "lighting";

const CATEGORY_CONFIG: Record<CategoryType, { label: string; color: string; count: number }> = {
  critical: { label: "Critical (Red)", color: "bg-red-500/20 border-red-400/50 hover:bg-red-500/30", count: 16 },
  warning: { label: "Warning (Yellow)", color: "bg-yellow-500/20 border-yellow-400/50 hover:bg-yellow-500/30", count: 18 },
  info: { label: "Info (Green)", color: "bg-green-500/20 border-green-400/50 hover:bg-green-500/30", count: 16 },
  adas: { label: "ADAS (Blue)", color: "bg-blue-500/20 border-blue-400/50 hover:bg-blue-500/30", count: 11 },
  hybrid_ev: { label: "Hybrid/EV (Orange)", color: "bg-orange-500/20 border-orange-400/50 hover:bg-orange-500/30", count: 9 },
  drivetrain: { label: "Drivetrain (Gray)", color: "bg-gray-500/20 border-gray-400/50 hover:bg-gray-500/30", count: 7 },
  body_security: { label: "Body/Security (Purple)", color: "bg-purple-500/20 border-purple-400/50 hover:bg-purple-500/30", count: 6 },
  lighting: { label: "Lighting (White)", color: "bg-white/10 border-white/20 hover:bg-white/20", count: 3 },
};

export function WarningLightGridCategorized({
  selectedLightIds,
  onLightToggle,
  className,
}: WarningLightGridCategorizedProps) {
  const [selectedLight, setSelectedLight] = useState<WarningLightDefinition | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Set<CategoryType>>(
    new Set<CategoryType>(["critical", "warning"])
  );

  // Group lights by category
  const lightsByCategory = useMemo(() => {
    const grouped: Record<CategoryType, WarningLightDefinition[]> = {
      critical: [],
      warning: [],
      info: [],
      adas: [],
      hybrid_ev: [],
      drivetrain: [],
      body_security: [],
      lighting: [],
    };

    WARNING_LIGHT_DEFINITIONS.forEach((light) => {
      const cat = light.category as CategoryType;
      if (cat in grouped) {
        grouped[cat].push(light);
      }
    });

    return grouped;
  }, []);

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

  const getCategoryTextColor = (category: CategoryType) => {
    switch (category) {
      case "critical":
        return "text-red-300";
      case "warning":
        return "text-yellow-300";
      case "info":
        return "text-green-300";
      case "adas":
        return "text-blue-300";
      case "hybrid_ev":
        return "text-orange-300";
      case "drivetrain":
        return "text-gray-300";
      case "body_security":
        return "text-purple-300";
      case "lighting":
        return "text-white/80";
      default:
        return "text-white/60";
    }
  };

  const getCategoryBgColor = (category: CategoryType) => {
    return CATEGORY_CONFIG[category]?.color || "bg-white/5 border-white/10 hover:bg-white/10";
  };

  const handleLightClick = (light: WarningLightDefinition) => {
    setSelectedLight(light);
    setIsModalOpen(true);
  };

  const handleSelectFromModal = (light: WarningLightDefinition) => {
    onLightToggle(light.id, light.name);
    setIsModalOpen(false);
  };

  const toggleCategory = (category: CategoryType) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  return (
    <>
      <ScrollArea className={cn("w-full", className)}>
        <div className="flex flex-col gap-6 pr-4">
          {/* Selected Lights Section */}
          {selectedLightIds.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-white/80 mb-3">Active Warning Lights ({selectedLightIds.length})</h3>
              <div className="flex flex-wrap gap-2">
                {selectedLightIds.map((lightId) => {
                  const light = WARNING_LIGHT_DEFINITIONS.find((l) => l.id === lightId);
                  if (!light) return null;
                  const Icon = getLucideIcon(light.icon);

                  return (
                    <div
                      key={lightId}
                      className={cn(
                        "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border backdrop-blur-xl transition-all",
                        getCategoryBgColor(light.category as CategoryType)
                      )}
                      data-testid={`chip-selected-warning-${lightId}`}
                    >
                      {Icon && <Icon className={cn("h-3.5 w-3.5", getCategoryTextColor(light.category as CategoryType))} />}
                      <span className="text-white/90">{light.name}</span>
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
              <div className="h-px bg-white/10 mt-4" />
            </div>
          )}

          {/* Categorized Warning Lights */}
          <div>
            <h3 className="text-sm font-medium text-white/80 mb-4">Warning Light Categories</h3>
            <div className="space-y-3">
              {(Object.keys(CATEGORY_CONFIG) as CategoryType[]).map((category) => (
                <Collapsible
                  key={category}
                  open={expandedCategories.has(category)}
                  onOpenChange={() => toggleCategory(category)}
                >
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full justify-between h-auto px-4 py-3 rounded-xl border transition-all",
                        "hover:bg-white/5 active:scale-95",
                        getCategoryBgColor(category)
                      )}
                      data-testid={`button-toggle-category-${category}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={cn("font-medium text-base", getCategoryTextColor(category))}>
                          {CATEGORY_CONFIG[category].label}
                        </span>
                        <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full", getCategoryTextColor(category), "bg-white/5")}>
                          {lightsByCategory[category].length}
                        </span>
                      </div>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform",
                          expandedCategories.has(category) ? "rotate-180" : ""
                        )}
                      />
                    </Button>
                  </CollapsibleTrigger>

                  <CollapsibleContent className="pt-3 space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 pl-1">
                      {lightsByCategory[category].map((light) => {
                        const Icon = getLucideIcon(light.icon);
                        const isSelected = selectedLightIds.includes(light.id);

                        return (
                          <Button
                            key={light.id}
                            variant="outline"
                            onClick={() => handleLightClick(light)}
                            className={cn(
                              "h-auto flex flex-col items-center justify-center gap-2 p-3 rounded-lg border transition-all",
                              "hover:shadow-lg hover:scale-105",
                              "focus:outline-none focus:ring-2 focus:ring-offset-2",
                              getCategoryBgColor(category),
                              isSelected && "ring-2 ring-cyan-400/50 bg-white/10"
                            )}
                            data-testid={`button-warning-light-${light.id}`}
                          >
                            {Icon && (
                              <Icon className={cn("h-5 w-5", getCategoryTextColor(category))} />
                            )}
                            <div className="text-center">
                              <p className="text-xs font-medium text-white/90 line-clamp-2">{light.name}</p>
                              {isSelected && (
                                <p className="text-xs text-cyan-300 mt-1">✓ Selected</p>
                              )}
                            </div>
                          </Button>
                        );
                      })}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Modal */}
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
