import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, Wrench, CheckCircle, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { MechanicRating } from "@/components/mechanic-rating";
import type { Mechanics } from "@shared/schema";

interface MechanicCardProps {
  mechanic: Mechanics;
}

export function MechanicCard({ mechanic }: MechanicCardProps) {
  const [, navigate] = useLocation();
  const descriptionPreview = mechanic.description
    ? mechanic.description.length > 80
      ? mechanic.description.slice(0, 80) + "…"
      : mechanic.description
    : "Professional automotive service";

  return (
    <div
      className="flex flex-col cursor-pointer transition-all duration-300 h-full"
      onClick={() => navigate(`/explore/mechanics/${mechanic.id}`)}
      data-testid={`card-mechanic-${mechanic.id}`}
    >
      {/* Card Container - Soft Dark Gradient */}
      <div className="flex flex-col rounded-lg border border-cyan-400/15 bg-gradient-to-br from-slate-900/60 via-slate-950/40 to-slate-950/60 backdrop-blur-md overflow-hidden shadow-md hover:shadow-lg hover:shadow-cyan-500/10 hover:border-cyan-400/25 transition-all duration-300 h-full">
        
        {/* Icon Section - Centered at Top */}
        <div className="relative w-full h-28 flex-shrink-0 flex items-center justify-center bg-gradient-to-b from-slate-800/40 to-slate-900/60 border-b border-cyan-400/10">
          <div className="p-3 rounded-full bg-slate-800/50 border border-cyan-400/20">
            <Wrench className="h-6 w-6 text-cyan-400/70" />
          </div>
          {mechanic.isVerified === 1 && (
            <div className="absolute top-2 right-2">
              <CheckCircle className="h-4 w-4 text-cyan-400" data-testid="icon-verified" />
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="flex-1 flex flex-col p-4 space-y-3">
          
          {/* Name + Rating */}
          <div className="space-y-2">
            <h3 className="font-semibold text-sm text-white line-clamp-1" data-testid={`text-mechanic-name-${mechanic.id}`}>
              {mechanic.businessName}
            </h3>
            <div className="flex items-center justify-between">
              <MechanicRating rating={mechanic.rating} showHover={false} />
              {mechanic.subscriptionTier === "premium" && (
                <Badge className="text-xs bg-cyan-500/20 border border-cyan-400/30 text-cyan-300" data-testid="badge-premium">
                  Premium
                </Badge>
              )}
            </div>
          </div>

          {/* Location */}
          {(mechanic.city || mechanic.state) && (
            <div className="flex items-center gap-1.5 text-xs text-slate-300">
              <MapPin className="h-3 w-3 flex-shrink-0 text-cyan-400/60" />
              <span>
                {mechanic.city && mechanic.state
                  ? `${mechanic.city}, ${mechanic.state}`
                  : mechanic.city || mechanic.state}
              </span>
            </div>
          )}

          {/* Description */}
          <p className="text-xs text-slate-400 line-clamp-2">
            {descriptionPreview}
          </p>

          {/* Services Tags */}
          {(mechanic.servicesDetail && mechanic.servicesDetail.length > 0) || (mechanic.services && mechanic.services.length > 0) && (
            <div className="flex flex-wrap gap-1">
              {mechanic.servicesDetail && mechanic.servicesDetail.length > 0 ? (
                <>
                  {(mechanic.servicesDetail as any[]).slice(0, 2).map((service: any, i: number) => (
                    <Badge
                      key={i}
                      className="text-xs bg-cyan-500/15 border border-cyan-400/25 text-cyan-300"
                      data-testid={`badge-service-${i}`}
                    >
                      {service.name}
                    </Badge>
                  ))}
                  {mechanic.servicesDetail.length > 2 && (
                    <Badge className="text-xs bg-slate-700/30 border border-slate-600/50 text-slate-300">
                      +{mechanic.servicesDetail.length - 2}
                    </Badge>
                  )}
                </>
              ) : (
                <>
                  {mechanic.services.slice(0, 2).map((service: string, i: number) => (
                    <Badge
                      key={i}
                      className="text-xs bg-cyan-500/15 border border-cyan-400/25 text-cyan-300"
                      data-testid={`badge-service-${i}`}
                    >
                      {service}
                    </Badge>
                  ))}
                  {mechanic.services.length > 2 && (
                    <Badge className="text-xs bg-slate-700/30 border border-slate-600/50 text-slate-300">
                      +{mechanic.services.length - 2}
                    </Badge>
                  )}
                </>
              )}
            </div>
          )}

          {/* Buttons - Evenly Spaced */}
          <div className="flex gap-2 mt-auto pt-3 border-t border-slate-700/50">
            <Button
              size="sm"
              className="flex-1 h-8 text-xs bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 hover:bg-cyan-500/25 hover:border-cyan-400/50 hover:shadow-md hover:shadow-cyan-500/15 transition-all"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/explore/mechanics/${mechanic.id}`);
              }}
              data-testid="button-view-profile"
            >
              View
            </Button>
            <Button
              size="sm"
              className="flex-1 h-8 text-xs bg-blue-500/15 border border-blue-400/30 text-blue-200 hover:bg-blue-500/25 hover:border-blue-400/50 hover:shadow-md hover:shadow-blue-500/15 transition-all"
              onClick={(e) => {
                e.stopPropagation();
                const mechanicUserId = mechanic.userId;
                apiRequest("POST", `/api/chat/start`, { mechanicId: mechanic.id }).then((conv) => {
                  navigate(`/messages/mechanic?conversationId=${conv.id}`);
                }).catch(() => {});
              }}
              data-testid="button-message"
            >
              <MessageCircle className="h-3 w-3 mr-0.5" />
              Message
            </Button>
            {mechanic.phone && (
              <Button
                size="sm"
                className="flex-1 h-8 text-xs bg-slate-700/30 border border-slate-600/50 text-slate-200 hover:bg-slate-700/50 hover:border-slate-600/70 transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  apiRequest("POST", `/api/mechanics/${mechanic.id}/track-message`, {}).catch(() => {});
                  window.location.href = `tel:${mechanic.phone}`;
                }}
                data-testid="button-call"
              >
                <Phone className="h-3 w-3 mr-0.5" />
                Call
              </Button>
            )}
            <Button
              size="sm"
              className="flex-1 h-8 text-xs bg-purple-500/15 border border-purple-400/30 text-purple-200 hover:bg-purple-500/25 hover:border-purple-400/50 hover:shadow-md hover:shadow-purple-500/15 transition-all"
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
