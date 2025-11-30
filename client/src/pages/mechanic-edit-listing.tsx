import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Loader2, ArrowLeft, AlertCircle, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Mechanics } from "@shared/schema";

export default function MechanicEditListing() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isNegotiable, setIsNegotiable] = useState<boolean>(false);

  const { data: mechanic, isLoading } = useQuery<Mechanics | null>({
    queryKey: ["current-mechanic"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/mechanics/me");
      return await res.json();
    },
    staleTime: 0,
    gcTime: 0,
  });

  const mutation = useMutation({
    mutationFn: async (formData: any) => {
      if (!mechanic?.id) throw new Error("No mechanic found");
      const response = await apiRequest("PUT", `/api/mechanics/${mechanic.id}`, formData);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Listing updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["current-mechanic"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/my-listing"] });
      navigate("/mechanic-dashboard");
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update listing", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!mechanic?.id) throw new Error("No mechanic found");
      const response = await apiRequest("DELETE", `/api/mechanics/${mechanic.id}`);
      return response.json();
    },
    onSuccess: () => {
      setShowDeleteConfirm(false);
      toast({ title: "Success", description: "Shop deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ["current-mechanic"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/my-listing"] });
      queryClient.clear();
      navigate("/");
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to delete shop", variant: "destructive" });
    },
  });

  // Sync negotiable state when mechanic loads - MUST be called on every render
  useEffect(() => {
    if (mechanic) {
      setIsNegotiable(mechanic.isNegotiable === 1);
    }
  }, [mechanic?.id]);

  // All hooks called - now render conditionally
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!mechanic) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card className="p-12 text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto" />
          <h2 className="text-2xl font-bold">No Mechanic Listing</h2>
          <p className="text-muted-foreground">You need to create a mechanic shop first.</p>
          <Button onClick={() => navigate("/mechanic-dashboard")} data-testid="button-back-dashboard">
            Go to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      businessName: formData.get("businessName"),
      phone: formData.get("phone"),
      address: formData.get("address"),
      website: formData.get("website"),
      yearsInBusiness: parseInt(formData.get("yearsInBusiness") as string) || 0,
      specialDealTitle: formData.get("specialDealTitle") || undefined,
      specialDealDescription: formData.get("specialDealDescription") || undefined,
      isNegotiable: isNegotiable ? 1 : 0,
      negotiationNotes: isNegotiable ? formData.get("negotiationNotes") || undefined : undefined,
    };
    mutation.mutate(data);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => navigate("/mechanic-dashboard")} data-testid="button-back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold">Edit Listing</h1>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-semibold mb-2 block">Business Name</label>
            <Input
              name="businessName"
              defaultValue={mechanic.businessName}
              required
              data-testid="input-business-name"
            />
          </div>

          <div>
            <label className="text-sm font-semibold mb-2 block">Phone</label>
            <Input name="phone" defaultValue={mechanic.phone || ""} type="tel" data-testid="input-phone" />
          </div>

          <div>
            <label className="text-sm font-semibold mb-2 block">Address</label>
            <Input name="address" defaultValue={mechanic.address} required data-testid="input-address" />
          </div>

          <div>
            <label className="text-sm font-semibold mb-2 block">Website</label>
            <Input name="website" defaultValue={mechanic.website || ""} type="url" data-testid="input-website" />
          </div>

          <div>
            <label className="text-sm font-semibold mb-2 block">Years in Business</label>
            <Input
              name="yearsInBusiness"
              defaultValue={mechanic.yearsInBusiness || 0}
              type="number"
              min="0"
              data-testid="input-years"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/mechanic-dashboard")}
              className="flex-1"
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="flex-1"
              data-testid="button-save"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>

          <div className="pt-6 space-y-4 border-t">
            {/* Deals & Negotiable Pricing Section */}
            <div className="space-y-4 p-4 bg-card/50 rounded-lg border border-primary/20">
              <h3 className="font-semibold flex items-center gap-2">
                Pricing Deals & Negotiable Options
              </h3>

              <div>
                <label className="text-sm font-semibold mb-2 block">Special Deal Title (Optional)</label>
                <Input
                  name="specialDealTitle"
                  defaultValue={mechanic.specialDealTitle || ""}
                  placeholder="Holiday Brake Deal"
                  maxLength={150}
                  data-testid="input-deal-title"
                />
              </div>

              <div>
                <label className="text-sm font-semibold mb-2 block">Deal Description (Optional)</label>
                <Textarea
                  name="specialDealDescription"
                  defaultValue={mechanic.specialDealDescription || ""}
                  placeholder="20% off brake pads for new customers"
                  maxLength={500}
                  rows={3}
                  data-testid="textarea-deal-description"
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold">Are prices negotiable?</label>
                <Switch
                  checked={isNegotiable}
                  onCheckedChange={setIsNegotiable}
                  data-testid="toggle-negotiable"
                />
              </div>

              {isNegotiable && (
                <div>
                  <label className="text-sm font-semibold mb-2 block">Negotiation Notes (Optional)</label>
                  <Textarea
                    name="negotiationNotes"
                    defaultValue={mechanic.negotiationNotes || ""}
                    placeholder="Willing to lower price depending on parts cost or returning customers."
                    maxLength={500}
                    rows={3}
                    data-testid="textarea-negotiation-notes"
                  />
                </div>
              )}
            </div>

            <Button
              type="button"
              variant="destructive"
              onClick={() => setShowDeleteConfirm(true)}
              disabled={deleteMutation.isPending}
              className="w-full gap-2"
              data-testid="button-delete-shop"
            >
              <Trash2 className="h-4 w-4" />
              {deleteMutation.isPending ? "Deleting..." : "Delete Shop"}
            </Button>
          </div>
        </form>
      </Card>

      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Shop</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete your mechanic shop? This action cannot be undone. All shop data, services, and listings will be removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(false)}
              data-testid="button-cancel-delete"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
