import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { ShoppingCart, ExternalLink, Plus } from "lucide-react";
import { useLocation } from "wouter";
import type { ClipMod } from "@shared/schema";

interface BuildViewerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mods: ClipMod[];
  vehicleId?: string;
  vehicleYear?: number;
  vehicleMake?: string;
  vehicleModel?: string;
}

export function BuildViewerModal({
  open,
  onOpenChange,
  mods,
  vehicleId,
  vehicleYear,
  vehicleMake,
  vehicleModel,
}: BuildViewerModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const addToVehicleMutation = useMutation({
    mutationFn: async (modItem: ClipMod) => {
      if (!vehicleId) throw new Error("No vehicle ID");
      const response = await apiRequest("POST", `/api/vehicles/${vehicleId}/mods`, {
        type: modItem.type,
        brand: modItem.brand,
        name: modItem.name,
        link: modItem.link,
      });
      return response.json();
    },
    onSuccess: (_, modItem) => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      toast({
        title: "Added to Build",
        description: `${modItem.brand} ${modItem.name} added to your ${vehicleYear} ${vehicleMake}.`,
      });
    },
  });

  const handleFindPart = (mod: ClipMod) => {
    const query = encodeURIComponent(`${mod.brand} ${mod.name} ${vehicleMake} ${vehicleModel}`.trim());
    navigate(`/explore/parts?query=${query}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Build Details</DialogTitle>
          <DialogDescription>
            {vehicleYear} {vehicleMake} {vehicleModel} • {mods.length} mods
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {mods.map((mod, idx) => (
            <div
              key={idx}
              className="flex items-start justify-between gap-3 p-4 rounded-lg bg-white/5 border border-cyan-400/20 hover:bg-white/8 transition-colors"
              data-testid={`build-mod-${idx}`}
            >
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">
                  {mod.brand} {mod.name}
                </div>
                <Badge variant="outline" className="mt-1 text-xs capitalize">
                  {mod.type}
                </Badge>
                {mod.link && (
                  <a
                    href={mod.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300 text-xs mt-2 inline-flex items-center gap-1"
                    data-testid={`link-mod-${idx}`}
                  >
                    View Original <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <div className="flex gap-2 flex-shrink-0">
                {vehicleId && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => addToVehicleMutation.mutate(mod)}
                    disabled={addToVehicleMutation.isPending}
                    data-testid={`button-add-mod-${idx}`}
                  >
                    <Plus className="h-3 w-3 mr-1" /> Add
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleFindPart(mod)}
                  data-testid={`button-find-part-${idx}`}
                >
                  <ShoppingCart className="h-3 w-3 mr-1" /> Find
                </Button>
              </div>
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
