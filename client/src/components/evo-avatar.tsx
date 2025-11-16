// EvoSync Avatar Component - Futuristic automotive intelligence
import evoImage from "@assets/Eve_wall%3Fe_clipped_rev_1 (1)_1763177759250.webp";

interface EvoAvatarProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  animated?: boolean;
}

export function EvoAvatar({ size = "md", className = "", animated = false }: EvoAvatarProps) {
  const sizeClasses = {
    sm: "h-12 w-12",
    md: "h-16 w-16",
    lg: "h-24 w-24",
    xl: "h-32 w-32",
  };

  return (
    <div className={`relative flex-shrink-0 ${sizeClasses[size]} ${className}`}>
      <img
        src={evoImage}
        alt="EvoSync - AI Maintenance Assistant"
        className={`h-full w-full object-contain ${animated ? "animate-pulse" : ""}`}
        data-testid="img-evo-avatar"
      />
      {animated && (
        <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping" />
      )}
    </div>
  );
}
