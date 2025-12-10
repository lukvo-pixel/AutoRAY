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
      className="rounded-3xl bg-white/3 backdrop-blur-xl border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.35)] p-6 w-[360px] transition-all hover:shadow-[0_15px_50px_rgba(0,0,0,0.55)] hover:bg-white/5 hover:border-white/15 cursor-pointer flex flex-col h-full"
      onClick={() => navigate(`/explore/mechanics/${mechanic.id}`)}
      data-testid={`card-mechanic-${mechanic.id}`}
    >
      {/* Wrench Icon */}
      <div className="relative w-14 h-14 rounded-full bg-white/5 backdrop-blur-md border border-white/10 flex items-center justify-center text-cyan-300/80 text-2xl mx-auto mb-5 shadow-[0_0_20px_rgba(0,200,255,0.12)]">
        <Wrench className="h-6 w-6" />
        {mechanic.isVerified === 1 && (
          <div className="absolute -top-1 -right-1">
            <CheckCircle className="h-4 w-4 text-cyan-400" data-testid="icon-verified" />
          </div>
        )}
      </div>

      {/* Mechanic Name */}
      <div className="text-white/90 font-semibold text-lg text-center line-clamp-1" data-testid={`text-mechanic-name-${mechanic.id}`}>
        {mechanic.businessName}
      </div>

      {/* Rating */}
      <div className="mt-1 text-cyan-300/80 text-sm text-center">
        <MechanicRating rating={mechanic.rating} showHover={false} />
      </div>

      {/* Description */}
      <p className="mt-3 text-white/50 text-sm text-center leading-relaxed line-clamp-2">
        {descriptionPreview}
      </p>

      {/* Button Row - Glass Buttons */}
      <div className="mt-auto pt-4 flex gap-2">
        <button
          className="flex-1 px-4 py-2 rounded-xl bg-white/5 text-white/80 border border-white/10 hover:bg-white/10 hover:text-white transition text-sm"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/explore/mechanics/${mechanic.id}`);
          }}
          data-testid="button-view-profile"
        >
          View
        </button>
        <button
          className="flex-1 px-4 py-2 rounded-xl bg-white/5 text-white/80 border border-white/10 hover:bg-white/10 hover:text-white transition text-sm"
          onClick={(e) => {
            e.stopPropagation();
            apiRequest("POST", `/api/chat/start`, { mechanicId: mechanic.id, otherUserId: mechanic.userId }).then((conv) => {
              navigate(`/messages/mechanic?conversationId=${conv.id}`);
            }).catch(() => {});
          }}
          data-testid="button-message"
        >
          Message
        </button>
        <button
          className="flex-1 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-white/90 border border-cyan-400/20 hover:from-cyan-500/30 hover:to-purple-500/30 transition text-sm font-medium"
          onClick={(e) => {
            e.stopPropagation();
            apiRequest("POST", `/api/mechanics/${mechanic.id}/track-book`, {}).catch(() => {});
            navigate(`/request-service?mechanicId=${mechanic.id}`);
          }}
          data-testid="button-book"
        >
          Book
        </button>
      </div>
    </div>
  );
}
