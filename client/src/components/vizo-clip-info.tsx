import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, ShoppingCart } from "lucide-react";

interface VizoClipInfoProps {
  vehicleYear?: number;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleType?: string;
  currentMileage?: number;
  mods: any[];
  carListing?: any;
  hashtags?: string[];
  onViewBuild: () => void;
}

export function VizoClipInfo({
  vehicleYear,
  vehicleMake,
  vehicleModel,
  vehicleType,
  currentMileage,
  mods,
  carListing,
  hashtags,
  onViewBuild,
}: VizoClipInfoProps) {
  if (!vehicleMake && !carListing && (!hashtags || hashtags.length === 0)) return null;

  return (
    <div className="space-y-2 mt-3 p-3 rounded-lg bg-white/5 border border-cyan-400/20">
      {/* Car Listing Info */}
      {carListing && (
        <div className="space-y-2 pb-2 border-b border-white/10">
          <div className="text-sm font-semibold">For Sale</div>
          <div className="text-lg font-bold text-green-400">${carListing.price?.toLocaleString()}</div>
          {carListing.negotiable && (
            <Badge variant="outline" className="text-xs">Negotiable</Badge>
          )}
          <div className="text-xs text-muted-foreground">
            {carListing.mileage?.toLocaleString()} miles • {carListing.condition}
          </div>
          {carListing.city && (
            <div className="text-xs text-muted-foreground">{carListing.city}, {carListing.state}</div>
          )}
          {carListing.description && (
            <p className="text-xs text-white/70">{carListing.description}</p>
          )}
        </div>
      )}

      {/* Vehicle Info */}
      {vehicleMake && (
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
      )}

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

      {/* Hashtags */}
      {hashtags && hashtags.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
          {hashtags.map((tag, idx) => (
            <Badge key={idx} variant="outline" className="text-xs">
              #{tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
