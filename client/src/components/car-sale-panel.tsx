import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useLocation } from "wouter";
import type { CarListing } from "@shared/schema";

interface CarSalePanelProps {
  carListing: CarListing | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CarSalePanel({ carListing, isOpen, onClose }: CarSalePanelProps) {
  const [, navigate] = useLocation();
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  if (!isOpen) return null;

  const photos = carListing?.photos || [];
  const currentPhoto = photos[currentPhotoIndex];

  const nextPhoto = () => {
    if (photos.length > 0) {
      setCurrentPhotoIndex((prev) => (prev + 1) % photos.length);
    }
  };

  const prevPhoto = () => {
    if (photos.length > 0) {
      setCurrentPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
    }
  };

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    });
  };

  const formatMileage = (miles: number) => {
    return miles.toLocaleString("en-US");
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300"
        onClick={onClose}
        data-testid="car-panel-backdrop"
      />

      {/* Slide-out Panel */}
      <div
        className="fixed left-0 top-0 h-full overflow-y-auto transition-transform duration-500 ease-in-out z-50"
        style={{
          width: "340px",
          height: "100%",
          background: "rgba(10,12,20,0.55)",
          backdropFilter: "blur(20px)",
          borderRight: "1px solid rgba(255,255,255,0.12)",
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
        }}
        data-testid="car-sale-panel"
      >
        <div className="p-6 flex flex-col gap-6 h-full">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="self-end text-white/60 hover:text-white transition"
            data-testid="button-close-car-panel"
          >
            <X className="h-6 w-6" />
          </button>

          {carListing ? (
            <>
              {/* Photo Carousel */}
              {photos.length > 0 ? (
                <div className="relative rounded-lg overflow-hidden bg-black/40" data-testid="car-photos-carousel">
                  <img
                    src={currentPhoto}
                    alt="Car"
                    className="w-full h-40 object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23333' width='100' height='100'/%3E%3C/svg%3E";
                    }}
                  />
                  {photos.length > 1 && (
                    <>
                      <button
                        onClick={prevPhoto}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 rounded-full p-1 transition"
                        data-testid="button-prev-photo"
                      >
                        <ChevronLeft className="h-4 w-4 text-white" />
                      </button>
                      <button
                        onClick={nextPhoto}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 rounded-full p-1 transition"
                        data-testid="button-next-photo"
                      >
                        <ChevronRight className="h-4 w-4 text-white" />
                      </button>
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-white/60">
                        {currentPhotoIndex + 1} / {photos.length}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="w-full h-40 bg-black/40 rounded-lg flex items-center justify-center text-white/40 text-sm">
                  No photos
                </div>
              )}

              {/* Car Info */}
              <div className="space-y-4 flex-1 overflow-y-auto">
                <div data-testid="car-title">
                  <h3 className="text-white text-lg font-bold">
                    {carListing.year} {carListing.make} {carListing.model}
                  </h3>
                  {carListing.trim && (
                    <p className="text-white/60 text-sm">{carListing.trim}</p>
                  )}
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div data-testid="car-mileage">
                    <p className="text-white/60">Mileage</p>
                    <p className="text-white font-semibold">{formatMileage(carListing.mileage)} mi</p>
                  </div>
                  <div data-testid="car-condition">
                    <p className="text-white/60">Condition</p>
                    <p className="text-white font-semibold capitalize">{carListing.condition}</p>
                  </div>
                  {carListing.transmission && (
                    <div data-testid="car-transmission">
                      <p className="text-white/60">Transmission</p>
                      <p className="text-white font-semibold">{carListing.transmission}</p>
                    </div>
                  )}
                  {carListing.drivetrain && (
                    <div data-testid="car-drivetrain">
                      <p className="text-white/60">Drivetrain</p>
                      <p className="text-white font-semibold">{carListing.drivetrain}</p>
                    </div>
                  )}
                </div>

                {/* Price */}
                <div className="bg-white/5 rounded-lg p-3 border border-white/10" data-testid="car-price">
                  <p className="text-white/60 text-xs">Price</p>
                  <p className="text-white text-xl font-bold">{formatPrice(carListing.price)}</p>
                </div>

                {/* Description */}
                {carListing.description && (
                  <div data-testid="car-description">
                    <p className="text-white/60 text-xs mb-1">Description</p>
                    <p className="text-white/80 text-sm line-clamp-3">{carListing.description}</p>
                  </div>
                )}
              </div>

              {/* View Listing Button */}
              <Button
                onClick={() => navigate(`/marketplace-used/${carListing.id}`)}
                className="w-full bg-cyan-500/30 hover:bg-cyan-500/50 text-white border border-cyan-400/40 transition"
                data-testid="button-view-full-listing"
              >
                View Full Listing
              </Button>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center">
              <div className="space-y-2">
                <p className="text-white/80 font-medium">Vehicle not listed for sale</p>
                <p className="text-white/50 text-sm">This vehicle is not currently available</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
