interface LogoProps {
  className?: string;
  size?: number;
}

export function Logo({ className = "", size = 32 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Outer ring with tech aesthetic */}
      <circle
        cx="50"
        cy="50"
        r="45"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        opacity="0.3"
      />
      
      {/* Car silhouette */}
      <path
        d="M 25 55 L 30 45 L 40 45 L 43 40 L 57 40 L 60 45 L 70 45 L 75 55 L 75 65 L 72 68 L 70 68 L 68 66 L 32 66 L 30 68 L 28 68 L 25 65 Z"
        fill="currentColor"
        opacity="0.9"
      />
      
      {/* Windows */}
      <path
        d="M 42 42 L 44 46 L 40 46 Z"
        fill="hsl(var(--background))"
        opacity="0.6"
      />
      <path
        d="M 58 42 L 56 46 L 60 46 Z"
        fill="hsl(var(--background))"
        opacity="0.6"
      />
      
      {/* Wheels */}
      <circle cx="35" cy="66" r="5" fill="hsl(var(--background))" stroke="currentColor" strokeWidth="2" />
      <circle cx="65" cy="66" r="5" fill="hsl(var(--background))" stroke="currentColor" strokeWidth="2" />
      
      {/* AI accent dot */}
      <circle
        cx="75"
        cy="25"
        r="4"
        fill="currentColor"
        className="animate-pulse"
      />
      <circle
        cx="75"
        cy="25"
        r="2"
        fill="hsl(var(--background))"
      />
      
      {/* Tech lines */}
      <line x1="15" y1="50" x2="20" y2="50" stroke="currentColor" strokeWidth="2" opacity="0.5" />
      <line x1="80" y1="50" x2="85" y2="50" stroke="currentColor" strokeWidth="2" opacity="0.5" />
    </svg>
  );
}
