import { Star } from "lucide-react";

interface MechanicRatingProps {
  rating: number | null | undefined;
  className?: string;
  showHover?: boolean;
}

export function MechanicRating({ rating = 5.0, className = "", showHover = true }: MechanicRatingProps) {
  const ratingValue = Number(rating) || 5.0;
  const isHalfStar = ratingValue % 1 !== 0;
  const fullStars = Math.floor(ratingValue);

  return (
    <div
      className={`flex items-center gap-1.5 ${showHover ? "group cursor-pointer transition-all duration-200" : ""} ${className}`}
      style={showHover ? {
        transitionProperty: "transform",
      } : undefined}
      onMouseEnter={(e) => {
        if (showHover) {
          const el = e.currentTarget;
          el.style.transform = "scale(1.02)";
        }
      }}
      onMouseLeave={(e) => {
        if (showHover) {
          const el = e.currentTarget;
          el.style.transform = "scale(1)";
        }
      }}
    >
      {/* Star Icon with Neon Glow */}
      <div
        className="relative flex-shrink-0 transition-all duration-200"
        style={{
          filter: showHover ? "drop-shadow(0 0 8px rgba(77, 124, 255, 0.3)) group-hover:drop-shadow(0 0 12px rgba(77, 124, 255, 0.6))" : "drop-shadow(0 0 8px rgba(77, 124, 255, 0.3))",
        }}
      >
        <Star className="h-4 w-4 fill-cyan-400 text-cyan-400" />
      </div>

      {/* Rating Number */}
      <span
        className="text-xs font-semibold leading-tight tracking-tight transition-colors duration-200"
        style={{
          color: "rgba(255, 255, 255, 0.85)",
        }}
      >
        {ratingValue.toFixed(1)}
      </span>
    </div>
  );
}
