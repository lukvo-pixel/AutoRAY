import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, ExternalLink } from "lucide-react";
import type { PartOffer } from "@shared/types/parts";

interface PartOfferCardProps {
  offer: PartOffer;
  evoScore?: number;
  isRecommended?: boolean;
}

export function PartOfferCard({ offer, evoScore, isRecommended }: PartOfferCardProps) {
  const getQualityColor = (tier: string) => {
    const colors: Record<string, string> = {
      OEM: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
      Premium: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      Midrange: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      Budget: "bg-gray-500/20 text-gray-400 border-gray-500/30",
    };
    return colors[tier] || colors.Midrange;
  };

  const getDeliveryLabel = (offer: PartOffer) => {
    if (offer.delivery.availability === "In-Store") {
      return "Ready in-store";
    }
    if (offer.delivery.availability === "Same-Day") {
      return "Same-day available";
    }
    const shipping = offer.delivery.shippingCost > 0 ? ` + $${offer.delivery.shippingCost}` : "";
    return `${offer.delivery.estimatedDays}-${offer.delivery.estimatedDays + 1} days${shipping}`;
  };

  return (
    <Card
      className={`p-4 space-y-3 hover-elevate transition-all h-full flex flex-col ${
        isRecommended ? "border-cyan-500/50 bg-cyan-500/5" : ""
      }`}
      data-testid={`card-offer-${offer.id}`}
    >
      {/* Header */}
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 space-y-1">
          <h3 className="font-bold text-sm leading-tight">{offer.brand}</h3>
          <p className="text-xs text-muted-foreground line-clamp-2">{offer.title}</p>
        </div>
        {isRecommended && (
          <Badge variant="default" className="bg-cyan-600 text-white shrink-0">
            Recommended
          </Badge>
        )}
      </div>

      {/* Store Rating */}
      <div className="flex items-center gap-2 text-xs">
        <div className="flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
          <span className="font-semibold">{offer.store.rating.toFixed(1)}</span>
        </div>
        <span className="text-muted-foreground">({offer.store.reviewCount} reviews)</span>
      </div>

      {/* Quality Tier Badge */}
      <Badge variant="outline" className={`w-fit text-xs ${getQualityColor(offer.qualityTier)}`}>
        {offer.qualityTier}
      </Badge>

      {/* Price - Large */}
      <div className="text-xl font-bold text-cyan-400">${offer.price.toFixed(2)}</div>

      {/* EvoScore if provided */}
      {evoScore !== undefined && (
        <div className="flex items-center gap-2 bg-primary/10 rounded px-2 py-1.5">
          <div className="text-xs font-semibold text-primary">EvoScore</div>
          <div className="text-sm font-bold">{evoScore}/100</div>
        </div>
      )}

      {/* Delivery Info */}
      <div className="text-xs text-muted-foreground space-y-0.5">
        <div className="flex items-center gap-1.5">
          <span className="text-cyan-400">✓</span>
          <span>{getDeliveryLabel(offer)}</span>
        </div>
        {offer.distanceMiles !== undefined && (
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3 w-3 text-muted-foreground" />
            <span>{offer.distanceMiles} mi away</span>
          </div>
        )}
      </div>

      {/* Store Name */}
      <div className="text-xs font-semibold text-muted-foreground">{offer.store.name}</div>

      {/* Action Button */}
      <Button
        size="sm"
        variant="outline"
        className="w-full mt-auto"
        onClick={() => window.open(offer.url, "_blank")}
        data-testid={`button-view-offer-${offer.id}`}
      >
        <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
        View Offer
      </Button>
    </Card>
  );
}
