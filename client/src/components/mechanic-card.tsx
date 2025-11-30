import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, Star, Wrench, CheckCircle, Image as ImageIcon } from "lucide-react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import type { Mechanics } from "@shared/schema";

interface MechanicCardProps {
  mechanic: Mechanics;
}

export function MechanicCard({ mechanic }: MechanicCardProps) {
  const [, navigate] = useLocation();
  const bannerImage = mechanic.photos && mechanic.photos.length > 0 ? mechanic.photos[0] : null;
  const descriptionPreview = mechanic.description
    ? mechanic.description.length > 100
      ? mechanic.description.slice(0, 100) + "…"
      : mechanic.description
    : "Professional automotive service";

  return (
    <div
      className="h-full flex flex-col cursor-pointer transition-all duration-300 hover-elevate"
      onClick={() => navigate(`/explore/mechanics/${mechanic.id}`)}
      data-testid={`card-mechanic-${mechanic.id}`}
    >
      {/* Glass-morphism Card Container */}
      <div className="h-full flex flex-col rounded-lg border border-cyan-500/30 bg-gradient-to-br from-cyan-500/5 via-purple-500/5 to-transparent backdrop-blur-sm overflow-hidden shadow-xl">
        
        {/* Banner Section - 40% */}
        <div className="relative w-full h-32 flex-shrink-0 bg-gradient-to-br from-cyan-500/20 via-purple-500/20 to-blue-600/20 overflow-hidden group">
          {bannerImage ? (
            <img
              src={bannerImage}
              alt={mechanic.businessName}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-cyan-500/30 to-purple-500/30">
              <Wrench className="h-8 w-8 text-cyan-400/50" />
            </div>
          )}
          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1F] via-transparent to-transparent opacity-40" />
        </div>

        {/* Info Section - 60% */}
        <div className="flex-1 flex flex-col p-4 space-y-3">
          
          {/* Name + Rating Row */}
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-sm leading-tight flex-1 text-white" data-testid={`text-mechanic-name-${mechanic.id}`}>
                {mechanic.businessName}
              </h3>
              {mechanic.isVerified === 1 && (
                <CheckCircle className="h-4 w-4 text-cyan-400 flex-shrink-0" data-testid="icon-verified" />
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-full px-2 py-1">
                <Star className="h-3 w-3 fill-cyan-400 text-cyan-400" />
                <span className="font-semibold text-xs text-cyan-200">{mechanic.rating || "5.0"}</span>
              </div>
              {mechanic.subscriptionTier === "premium" && (
                <Badge
                  className="text-xs bg-gradient-to-r from-cyan-500/40 to-purple-500/40 border border-cyan-400/50 text-cyan-200"
                  data-testid="badge-premium"
                >
                  Premium
                </Badge>
              )}
            </div>
          </div>

          {/* Location */}
          {(mechanic.city || mechanic.state) && (
            <div className="flex items-center gap-1 text-xs text-white/60">
              <MapPin className="h-3 w-3 flex-shrink-0 text-cyan-400/70" />
              <span>
                {mechanic.city && mechanic.state
                  ? `${mechanic.city}, ${mechanic.state}`
                  : mechanic.city || mechanic.state}
              </span>
            </div>
          )}

          {/* Description */}
          <p className="text-xs text-white/50 line-clamp-2 leading-relaxed">
            {descriptionPreview}
          </p>

          {/* Services Tags */}
          {mechanic.services && mechanic.services.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {mechanic.services.slice(0, 3).map((service, i) => (
                <Badge
                  key={i}
                  className="text-xs bg-gradient-to-r from-cyan-500/30 to-purple-500/30 border border-cyan-400/40 text-cyan-200 hover:border-cyan-400/70 transition-colors"
                  data-testid={`badge-service-${i}`}
                >
                  {service}
                </Badge>
              ))}
              {mechanic.services.length > 3 && (
                <Badge className="text-xs bg-white/10 border border-white/20 text-white/70">
                  +{mechanic.services.length - 3}
                </Badge>
              )}
            </div>
          )}

          {/* Action Button Bar */}
          <div className="flex gap-2 mt-auto pt-3 border-t border-white/10">
            <Button
              size="sm"
              className="flex-1 h-8 text-xs bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-400/50 text-cyan-200 hover:from-cyan-500/30 hover:to-purple-500/30 hover:border-cyan-400/80 hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-200"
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
                className="flex-1 h-8 text-xs bg-gradient-to-r from-cyan-500/30 to-purple-500/30 border border-cyan-400/60 text-cyan-100 hover:from-cyan-500/40 hover:to-purple-500/40 hover:border-cyan-400/90 hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-200"
                onClick={(e) => {
                  e.stopPropagation();
                  apiRequest("POST", `/api/mechanics/${mechanic.id}/track-message`, {}).catch(() => {});
                  window.location.href = `tel:${mechanic.phone}`;
                }}
                data-testid="button-call"
              >
                <Phone className="h-3 w-3 mr-1" />
                Call
              </Button>
            )}
            <Button
              size="sm"
              className="flex-1 h-8 text-xs bg-gradient-to-r from-cyan-500/40 to-purple-500/40 border border-cyan-400/70 text-cyan-50 hover:from-cyan-500/50 hover:to-purple-500/50 hover:border-cyan-400 hover:shadow-lg hover:shadow-cyan-500/40 transition-all duration-200"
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
        </div>
      </div>
    </div>
  );
}
