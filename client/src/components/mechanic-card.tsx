import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, Globe, Star, Wrench, CheckCircle, Image as ImageIcon } from "lucide-react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import type { Mechanics } from "@shared/schema";

interface MechanicCardProps {
  mechanic: Mechanics;
}

export function MechanicCard({ mechanic }: MechanicCardProps) {
  const [, navigate] = useLocation();
  const bannerImage = mechanic.photos && mechanic.photos.length > 0 ? mechanic.photos[0] : null;
  const thumbnailImages = mechanic.photos?.slice(1, 5) || [];
  const descriptionPreview = mechanic.description
    ? mechanic.description.length > 140
      ? mechanic.description.slice(0, 140) + "…"
      : mechanic.description
    : "This shop hasn't added a description yet.";

  return (
    <Card
      className="overflow-hidden hover-elevate cursor-pointer transition-all h-full flex flex-col"
      onClick={() => navigate(`/explore/mechanics/${mechanic.id}`)}
      data-testid={`card-mechanic-${mechanic.id}`}
    >
      {/* Banner Image */}
      <div className="relative w-full bg-gradient-to-br from-primary/20 to-accent/20 h-40">
        {bannerImage ? (
          <img
            src={bannerImage}
            alt={mechanic.businessName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col space-y-3">
        {/* Header: Name, Rating, Badge */}
        <div>
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-bold text-base leading-tight flex-1">{mechanic.businessName}</h3>
            {mechanic.isVerified === 1 && (
              <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" data-testid="icon-verified" />
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold text-xs">{mechanic.rating || "5.0"}</span>
            </div>
            {mechanic.subscriptionTier === "premium" && (
              <Badge
                variant="default"
                className="text-xs"
                data-testid="badge-premium"
              >
                Premium
              </Badge>
            )}
            {mechanic.subscriptionTier === "pro" && (
              <Badge
                variant="secondary"
                className="text-xs"
                data-testid="badge-pro"
              >
                Featured
              </Badge>
            )}
          </div>
        </div>

        {/* Location */}
        {(mechanic.city || mechanic.state) && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3 flex-shrink-0" />
            <span>
              {mechanic.city && mechanic.state
                ? `${mechanic.city}, ${mechanic.state}`
                : mechanic.city || mechanic.state}
            </span>
          </div>
        )}

        {/* Description Preview */}
        <div className="text-xs text-muted-foreground line-clamp-2">
          {descriptionPreview}
        </div>

        {/* Photo Thumbnails */}
        {thumbnailImages.length > 0 && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {thumbnailImages.map((photo, i) => (
              <div
                key={i}
                className="w-16 h-16 rounded flex-shrink-0 bg-muted overflow-hidden"
              >
                <img
                  src={photo}
                  alt={`Shop ${i + 2}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        )}

        {/* Services */}
        {mechanic.services && mechanic.services.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {mechanic.services.slice(0, 2).map((service, i) => (
              <Badge
                key={i}
                variant="outline"
                className="text-xs"
                data-testid={`badge-service-${i}`}
              >
                {service}
              </Badge>
            ))}
            {mechanic.services.length > 2 && (
              <Badge variant="outline" className="text-xs">
                +{mechanic.services.length - 2}
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 p-3 border-t">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 h-8"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/mechanic/${mechanic.id}`);
          }}
          data-testid="button-view-profile"
        >
          View
        </Button>
        {mechanic.phone && (
          <Button
            size="sm"
            className="flex-1 h-8"
            onClick={(e) => {
              e.stopPropagation();
              apiRequest("POST", `/api/mechanics/${mechanic.id}/track-message`, {}).catch(() => {});
              window.location.href = `tel:${mechanic.phone}`;
            }}
            data-testid="button-call"
          >
            Call
          </Button>
        )}
        <Button
          size="sm"
          className="flex-1 h-8"
          onClick={(e) => {
            e.stopPropagation();
            apiRequest("POST", `/api/mechanics/${mechanic.id}/track-book`, {}).catch(() => {});
            navigate(`/request-service?mechanicId=${mechanic.id}`);
          }}
          data-testid="button-book"
        >
          Book
        </Button>
      </div>
    </Card>
  );
}
