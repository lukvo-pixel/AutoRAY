import { useState, useEffect } from "react";
import { X, ExternalLink, Heart, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import type { CarListing } from "@shared/schema";

interface CarListingDrawerProps {
  listingId: string | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CarListingDrawer({
  listingId,
  isOpen,
  onOpenChange,
}: CarListingDrawerProps) {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch listing data
  const { data: listing } = useQuery<CarListing>({
    queryKey: ["/api/listings", listingId],
    enabled: isOpen && !!listingId,
  });

  // Save car mutation
  const saveCarMutation = useMutation({
    mutationFn: async () => {
      if (!listingId) return;
      const response = await apiRequest("POST", "/api/saved-cars", {
        carListingId: listingId,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Car saved",
        description: "Added to your saved vehicles",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/saved-cars"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save car",
        variant: "destructive",
      });
    },
  });

  if (!isOpen || !listing) return null;

  const priceDisplay = listing.negotiable
    ? "Negotiable"
    : `$${(listing.price / 100).toLocaleString()}`;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/20 pointer-events-auto"
        onClick={() => onOpenChange(false)}
      />

      {/* Drawer */}
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 w-80 h-2/3 pointer-events-auto"
        style={{
          background: "rgba(0, 0, 0, 0.55)",
          backdropFilter: "blur(14px)",
          borderRadius: "20px",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          marginLeft: "-320px",
        }}
      >
        {/* Close button */}
        <button
          onClick={() => onOpenChange(false)}
          className="absolute top-3 right-3 p-1 hover:bg-white/10 rounded-lg transition-colors"
          data-testid="button-close-listing-drawer"
        >
          <X className="w-4 h-4 text-white" />
        </button>

        {/* Content */}
        <div className="p-4 h-full flex flex-col overflow-y-auto">
          {/* Main photo */}
          {listing.photos?.[0] && (
            <div className="w-full h-32 rounded-lg overflow-hidden mb-3 flex-shrink-0">
              <img
                src={listing.photos[0]}
                alt={`${listing.year} ${listing.make} ${listing.model}`}
                className="w-full h-full object-cover"
                data-testid="img-listing-photo"
              />
            </div>
          )}

          {/* Title */}
          <div className="mb-3">
            <h3
              className="font-semibold text-white text-sm"
              data-testid="text-listing-title"
            >
              {listing.year} {listing.make} {listing.model}
            </h3>
            {listing.trim && (
              <p className="text-xs text-white/60" data-testid="text-listing-trim">
                {listing.trim}
              </p>
            )}
          </div>

          {/* Key details */}
          <div className="space-y-2 text-xs mb-4">
            {listing.mileage !== null && (
              <div className="flex justify-between" data-testid="text-listing-mileage">
                <span className="text-white/60">Mileage</span>
                <span className="text-white">
                  {listing.mileage.toLocaleString()} mi
                </span>
              </div>
            )}

            {listing.condition && (
              <div className="flex justify-between" data-testid="text-listing-condition">
                <span className="text-white/60">Condition</span>
                <span className="text-white capitalize">{listing.condition}</span>
              </div>
            )}

            {listing.fuelType && (
              <div className="flex justify-between" data-testid="text-listing-fuel">
                <span className="text-white/60">Fuel</span>
                <span className="text-white">{listing.fuelType}</span>
              </div>
            )}

            {listing.drivetrain && (
              <div className="flex justify-between" data-testid="text-listing-drivetrain">
                <span className="text-white/60">Drivetrain</span>
                <span className="text-white">{listing.drivetrain}</span>
              </div>
            )}

            {listing.titleStatus && (
              <div className="flex justify-between" data-testid="text-listing-title-status">
                <span className="text-white/60">Title</span>
                <span className="text-white">{listing.titleStatus}</span>
              </div>
            )}

            <div className="flex justify-between border-t border-white/10 pt-2 mt-2">
              <span className="text-white/60">Price</span>
              <span className="text-white font-semibold">{priceDisplay}</span>
            </div>
          </div>

          {/* Location */}
          {listing.city && listing.state && (
            <div
              className="text-xs text-white/60 mb-4"
              data-testid="text-listing-location"
            >
              📍 {listing.city}, {listing.state}
            </div>
          )}

          {/* Buttons */}
          <div className="space-y-2 mt-auto flex-shrink-0">
            <Button
              className="w-full bg-white text-black hover:bg-white/90 h-8 text-xs"
              onClick={() => {
                navigate(`/car-finder/${listingId}`);
                onOpenChange(false);
              }}
              data-testid="button-view-listing"
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              View Full Listing
            </Button>

            <Button
              variant="outline"
              className="w-full h-8 text-xs border-white/20 text-white hover:bg-white/10"
              onClick={() => saveCarMutation.mutate()}
              disabled={saveCarMutation.isPending}
              data-testid="button-save-car"
            >
              <Heart className="w-3 h-3 mr-1" />
              {saveCarMutation.isPending ? "Saving..." : "Save Car"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
