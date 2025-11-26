// EvoSync Avatar Component - Futuristic automotive intelligence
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
      
      {/* Avatar with gradient background */}
      <div className="relative h-full w-full rounded-full bg-gradient-to-br from-primary/30 to-accent/30 p-1 flex items-center justify-center overflow-hidden">
        {/* SVG Logo */}
        <svg viewBox="0 0 100 100" className="w-full h-full" data-testid="svg-evo-avatar">
          {/* Animated gradient defs */}
          <defs>
            <linearGradient id="evoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="currentColor" className="text-primary" />
              <stop offset="100%" stopColor="currentColor" className="text-accent" />
            </linearGradient>
          </defs>
          
          {/* Central AI core circle */}
          <circle cx="50" cy="50" r="25" fill="url(#evoGradient)" opacity="0.3" />
          <circle cx="50" cy="50" r="20" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-accent opacity-60" />
          
          {/* AI nodes */}
          <circle cx="50" cy="30" r="3" fill="currentColor" className="text-accent" />
          <circle cx="65" cy="50" r="3" fill="currentColor" className="text-primary" />
          <circle cx="50" cy="70" r="3" fill="currentColor" className="text-accent" />
          <circle cx="35" cy="50" r="3" fill="currentColor" className="text-primary" />
          
          {/* Connection lines */}
          <line x1="50" y1="30" x2="65" y2="50" stroke="currentColor" strokeWidth="1" className="text-accent/50" />
          <line x1="65" y1="50" x2="50" y2="70" stroke="currentColor" strokeWidth="1" className="text-primary/50" />
          <line x1="50" y1="70" x2="35" y2="50" stroke="currentColor" strokeWidth="1" className="text-accent/50" />
          <line x1="35" y1="50" x2="50" y2="30" stroke="currentColor" strokeWidth="1" className="text-primary/50" />
        </svg>
      </div>
      
      {/* Animated ping effect when active */}
      {animated && (
        <div className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
      )}
    </div>
  );
}
