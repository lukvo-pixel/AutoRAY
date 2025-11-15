// EVE AI Avatar Component - WALL-E inspired automotive assistant
import eveImage from "@assets/Eve_wall%3Fe_clipped_rev_1 (1)_1763177759250.webp";

interface EveAvatarProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  animated?: boolean;
}

export function EveAvatar({ size = "md", className = "", animated = false }: EveAvatarProps) {
  const sizeClasses = {
    sm: "h-12 w-12",
    md: "h-16 w-16",
    lg: "h-24 w-24",
    xl: "h-32 w-32",
  };

  return (
    <div className={`relative flex-shrink-0 ${sizeClasses[size]} ${className}`}>
      <img
        src={eveImage}
        alt="EVE - AI Maintenance Assistant"
        className={`h-full w-full object-contain ${animated ? "animate-pulse" : ""}`}
        data-testid="img-eve-avatar"
      />
      {animated && (
        <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping" />
      )}
    </div>
  );
}
