import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, Globe, Star, Wrench, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import type { Mechanics } from "@shared/schema";

interface MechanicCardProps {
  mechanic: Mechanics;
}

export function MechanicCard({ mechanic }: MechanicCardProps) {
  const [, navigate] = useLocation();

  return (
    <Card
      className="p-5 hover-elevate cursor-pointer transition-all h-full flex flex-col space-y-4"
      onClick={() => navigate(`/explore/mechanics/${mechanic.id}`)}
      data-testid={`card-mechanic-${mechanic.id}`}
    >
      {/* Header */}
      <div className="flex-1 space-y-3">
        <div>
          <div className="flex items-start justify-between">
            <h3 className="font-bold text-lg leading-tight">{mechanic.businessName}</h3>
            {mechanic.isVerified === 1 && (
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" data-testid="icon-verified" />
            )}
          </div>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold text-sm">{mechanic.rating || "5.0"}</span>
            </div>
            {mechanic.reviewCount > 0 && (
              <span className="text-xs text-muted-foreground">({mechanic.reviewCount} reviews)</span>
            )}
            {mechanic.subscriptionTier === "premium" && (
              <Badge variant="default" data-testid="badge-premium">
                Premium
              </Badge>
            )}
            {mechanic.subscriptionTier === "pro" && (
              <Badge variant="secondary" data-testid="badge-pro">
                Featured
              </Badge>
            )}
          </div>
        </div>

        {/* Description */}
        {mechanic.description && (
          <div className="text-sm text-muted-foreground line-clamp-2">
            {mechanic.description}
          </div>
        )}

        {/* Location */}
        {(mechanic.city || mechanic.state) && (
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
            <span className="text-muted-foreground">
              {mechanic.city && mechanic.state ? `${mechanic.city}, ${mechanic.state}` : mechanic.city || mechanic.state}
            </span>
          </div>
        )}
        {mechanic.address && !mechanic.city && (
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
            <span className="text-muted-foreground line-clamp-2">{mechanic.address}</span>
          </div>
        )}

        {/* Services */}
        {mechanic.services && mechanic.services.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-muted-foreground">Services</div>
            <div className="flex flex-wrap gap-1">
              {mechanic.services.slice(0, 3).map((service, i) => (
                <Badge
                  key={i}
                  variant="outline"
                  className="text-xs"
                  data-testid={`badge-service-${i}`}
                >
                  {service}
                </Badge>
              ))}
              {mechanic.services.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{mechanic.services.length - 3}
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Years in Business */}
        {mechanic.yearsInBusiness && (
          <div className="text-xs text-muted-foreground">
            In business for {mechanic.yearsInBusiness} years
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2 border-t">
        {mechanic.phone && (
          <Button
            size="sm"
            variant="ghost"
            className="flex-1"
            onClick={(e) => {
              e.stopPropagation();
              apiRequest("POST", `/api/mechanics/${mechanic.id}/track-message`, {}).catch(() => {});
              window.location.href = `tel:${mechanic.phone}`;
            }}
            data-testid="button-call"
          >
            <Phone className="h-4 w-4" />
            <span className="hidden sm:inline ml-1">Call</span>
          </Button>
        )}
        {mechanic.website && (
          <Button
            size="sm"
            variant="ghost"
            className="flex-1"
            onClick={(e) => {
              e.stopPropagation();
              window.open(mechanic.website, "_blank");
            }}
            data-testid="button-website"
          >
            <Globe className="h-4 w-4" />
            <span className="hidden sm:inline ml-1">Website</span>
          </Button>
        )}
        <Button
          size="sm"
          className="flex-1"
          onClick={(e) => {
            e.stopPropagation();
            apiRequest("POST", `/api/mechanics/${mechanic.id}/track-book`, {}).catch(() => {});
            navigate(`/request-service?mechanicId=${mechanic.id}`);
          }}
          data-testid="button-book"
        >
          <Wrench className="h-4 w-4" />
          <span className="hidden sm:inline ml-1">Book</span>
        </Button>
      </div>
    </Card>
  );
}
