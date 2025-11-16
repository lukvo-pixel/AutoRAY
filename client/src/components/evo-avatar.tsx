// EvoSync Avatar Component - Futuristic automotive intelligence
import evoImage from "@assets/evo-avatar.webp";

interface EvoAvatarProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  animated?: boolean;
}

export function EvoAvatar({ size = "md", className = "", animated = false }: EvoAvatarProps) {
  const sizeClasses = {
    xs: "h-8 w-8",
    sm: "h-12 w-12",
    md: "h-16 w-16",
    lg: "h-24 w-24",
    xl: "h-32 w-32",
  };

  return (
    <div className={`relative flex-shrink-0 ${sizeClasses[size]} ${className}`}>
      {/* Outer glow rings */}
      <div className="absolute inset-0 rounded-full bg-primary/20 blur-md animate-pulse" />
      <div className="absolute inset-0 rounded-full bg-accent/20 blur-lg animate-pulse" style={{ animationDelay: '0.5s' }} />
      
      {/* Avatar image with glow */}
      <div className="relative h-full w-full rounded-full bg-gradient-to-br from-primary/30 to-accent/30 p-1">
        <img
          src={evoImage}
          alt="EvoSync - AI Maintenance Assistant"
          className={`h-full w-full object-contain drop-shadow-[0_0_8px_rgba(0,240,255,0.6)] ${animated ? "animate-pulse" : ""}`}
          data-testid="img-evo-avatar"
        />
      </div>
      
      {/* Animated ping effect when active */}
      {animated && (
        <div className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
      )}
    </div>
  );
}
