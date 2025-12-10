import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, Wrench, CheckCircle, MessageCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { MechanicRating } from "@/components/mechanic-rating";
import type { Mechanics } from "@shared/schema";

interface MechanicCardProps {
  mechanic: Mechanics;
}

export function MechanicCard({ mechanic }: MechanicCardProps) {
  const [, navigate] = useLocation();
  const [carouselIndex, setCarouselIndex] = useState(0);
  const descriptionPreview = mechanic.description
    ? mechanic.description.length > 80
      ? mechanic.description.slice(0, 80) + "…"
      : mechanic.description
    : "Professional automotive service";

  const gallery = (mechanic.gallery as string[]) || [];
  const tags = (mechanic.tags as string[]) || ["Brakes", "Oil Change", "Suspension", "Diagnostics"];
  const distance = mechanic.distance || "2.4 miles away";

  return (
    <div
      className="rounded-3xl bg-white/3 backdrop-blur-xl border border-white/10 shadow-[0_10px_50px_rgba(0,0,0,0.5)] overflow-hidden w-[360px] transition-all hover:shadow-[0_20px_70px_rgba(0,0,0,0.65)] hover:bg-white/5 hover:border-white/20 cursor-pointer flex flex-col h-full"
      onClick={() => navigate(`/explore/mechanics/${mechanic.id}`)}
      data-testid={`card-mechanic-${mechanic.id}`}
    >
      {/* Cover Image */}
      <div className="relative w-full h-40 overflow-hidden bg-white/5">
        <img
          src={mechanic.coverImageUrl || "/placeholder-mechanic.jpg"}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          alt="Mechanic shop cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "/placeholder-mechanic.jpg";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/5 to-black/40"></div>
      </div>

      {/* Gallery Carousel */}
      {gallery.length > 0 && (
        <div className="relative px-3 py-3">
          <div className="flex overflow-x-auto gap-2 scrollbar-hide">
            {gallery.map((img, idx) => (
              <img
                key={idx}
                src={img}
                className="w-20 h-16 object-cover rounded-xl border border-white/10 shadow-[0_0_15px_rgba(0,0,0,0.3)] flex-shrink-0"
                alt={`Gallery ${idx}`}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/placeholder-mechanic.jpg";
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Content Section */}
      <div className="flex-1 flex flex-col p-5 space-y-3">
        {/* Wrench Icon */}
        <div className="relative w-12 h-12 rounded-full bg-white/5 backdrop-blur-md border border-white/10 flex items-center justify-center text-cyan-300/80 mx-auto shadow-[0_0_20px_rgba(0,200,255,0.12)]">
          <Wrench className="h-5 w-5" />
          {mechanic.isVerified === 1 && (
            <div className="absolute -top-1 -right-1">
              <CheckCircle className="h-3.5 w-3.5 text-cyan-400" data-testid="icon-verified" />
            </div>
          )}
        </div>

        {/* Mechanic Name */}
        <div className="text-white/90 font-semibold text-lg text-center line-clamp-1" data-testid={`text-mechanic-name-${mechanic.id}`}>
          {mechanic.businessName}
        </div>

        {/* Rating */}
        <div className="text-cyan-300/80 text-sm text-center">
          <MechanicRating rating={mechanic.rating} showHover={false} />
        </div>

        {/* Distance */}
        <div className="flex items-center justify-center gap-1 text-white/50 text-sm mt-1">
          <span>📍</span>
          <span>{distance}</span>
        </div>

        {/* Description */}
        <p className="text-white/50 text-sm text-center leading-relaxed line-clamp-2">
          {descriptionPreview}
        </p>

        {/* Shop Tags */}
        <div className="flex flex-wrap gap-2 mt-3 justify-center">
          {tags.map((tag) => (
            <span
              key={tag}
              className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-white/70 text-xs backdrop-blur-md"
            >
              {tag}
            </span>
          ))}
        </div>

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
    </div>
  );
}
