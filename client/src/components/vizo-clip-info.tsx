import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, ShoppingCart } from "lucide-react";
import type { ClipMod } from "@shared/schema";

interface VizoCl ipInfoProps {
  vehicleYear?: number;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleType?: string;
  currentMileage?: number;
  mods: ClipMod[];
  onViewBuild: () => void;
}

export function VizoClipInfo({
  vehicleYear,
  vehicleMake,
  vehicleModel,
  vehicleType,
  currentMileage,
  mods,
  onViewBuild,
}: VizoClipInfoProps) {
  if (!vehicleMake) return null;

  return (
    <div className="space-y-2 mt-3 p-3 rounded-lg bg-white/5 border border-cyan-400/20">
      {/* Vehicle Info */}
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold">
          {vehicleYear} {vehicleMake} {vehicleModel}
        </div>
        <div className="flex gap-1">
          {vehicleType && (
            <Badge variant="outline" className="capitalize text-xs">
              {vehicleType}
            </Badge>
          )}
          {currentMileage !== undefined && (
            <Badge variant="outline" className="text-xs">
              {currentMileage.toLocaleString()} mi
            </Badge>
          )}
        </div>
      </div>

      {/* Mods Preview */}
      {mods.length > 0 && (
        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <div className="text-xs text-muted-foreground">
            {mods.length > 3 ? (
              <>
                {mods.slice(0, 3).map((m, i) => (
                  <div key={i} className="text-xs text-white/80">
                    • {m.brand} {m.name}
                  </div>
                ))}
                <div className="text-xs text-cyan-400 mt-1">+{mods.length - 3} more</div>
              </>
            ) : (
              mods.map((m, i) => (
                <div key={i} className="text-xs text-white/80">
                  • {m.brand} {m.name}
                </div>
              ))
            )}
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={onViewBuild}
            className="flex-shrink-0"
            data-testid="button-view-build"
          >
            <Eye className="h-3 w-3 mr-1" /> View Build
          </Button>
        </div>
      )}
    </div>
  );
}
