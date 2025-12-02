import { useEffect, useState } from "react";
import { Snowflake, Sprout, Sun, Leaf } from "lucide-react";

export function SeasonalHeader() {
  const [season, setSeason] = useState<"spring" | "summer" | "fall" | "winter">("summer");

  useEffect(() => {
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) setSeason("spring");
    else if (month >= 5 && month <= 7) setSeason("summer");
    else if (month >= 8 && month <= 10) setSeason("fall");
    else setSeason("winter");
  }, []);

  const seasonConfig = {
    spring: {
      icon: Sprout,
      title: "SPRING",
      text: "Pollen increases air filter wear",
      description: "Spring Check & Filter Maintenance Recommended",
      color: "text-green-400",
      glowColor: "rgba(74, 222, 128, 0.15)",
      borderColor: "border-green-500/30",
      bg: "from-green-500/5 to-green-400/5",
    },
    summer: {
      icon: Sun,
      title: "SUMMER",
      text: "Higher engine temps and tire pressure",
      description: "Heat Check & Coolant System Recommended",
      color: "text-orange-400",
      glowColor: "rgba(251, 146, 60, 0.15)",
      borderColor: "border-orange-500/30",
      bg: "from-orange-500/5 to-orange-400/5",
    },
    fall: {
      icon: Leaf,
      title: "FALL",
      text: "Cooler temps increase tire pressure loss",
      description: "Fall Check & Tire Pressure Maintenance",
      color: "text-yellow-400",
      glowColor: "rgba(250, 204, 21, 0.15)",
      borderColor: "border-yellow-500/30",
      bg: "from-yellow-500/5 to-yellow-400/5",
    },
    winter: {
      icon: Snowflake,
      title: "WINTER",
      text: "Cold weather impacts engine performance",
      description: "Brake System & Battery Check Recommended",
      color: "text-cyan-400",
      glowColor: "rgba(34, 211, 238, 0.15)",
      borderColor: "border-cyan-500/30",
      bg: "from-cyan-500/5 to-cyan-400/5",
    },
  };

  const config = seasonConfig[season];
  const SeasonIcon = config.icon;

  return (
    <div className="relative mb-6">
      {/* Premium Frosted Glass Bar */}
      <div 
        className={`backdrop-blur-xl border rounded-xl p-4 text-center transition-all duration-300 ${config.borderColor} bg-gradient-to-br ${config.bg}`}
        style={{
          boxShadow: `0 0 30px ${config.glowColor}, inset 0 1px 2px rgba(255,255,255,0.1)`,
        }}
        data-testid="seasonal-header-bar"
      >
        {/* Icon */}
        <div className="flex justify-center mb-2">
          <SeasonIcon className={`h-6 w-6 ${config.color} animate-pulse`} />
        </div>

        {/* Season Name */}
        <h3 className={`text-2xl font-bold tracking-widest ${config.color} neon-text mb-1`}>
          {config.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-muted-foreground/80 tracking-wide mb-2">
          {config.description}
        </p>

        {/* Info Text */}
        <p className="text-xs text-muted-foreground/60 tracking-wider">
          {config.text}
        </p>
      </div>

      {/* Seasonal animations based on season */}
      {season === "winter" && <SeasonalAnimationWinter />}
      {season === "spring" && <SeasonalAnimationSpring />}
      {season === "summer" && <SeasonalAnimationSummer />}
      {season === "fall" && <SeasonalAnimationFall />}
    </div>
  );
}

function SeasonalAnimationWinter() {
  const snowflakes = [...Array(8)].map((_, i) => ({
    id: i,
    left: (10 + i * 11) % 100,
    delay: (i * 0.3) % 4,
    duration: 8 + (i % 3) * 2,
    opacity: 0.3 + (i % 2) * 0.3
  }));

  return (
    <>
      <style>{`
        @keyframes gentle-snowfall {
          0% {
            transform: translateY(-30px) translateX(0);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(400px) translateX(20px);
            opacity: 0;
          }
        }
      `}</style>
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {snowflakes.map((flake) => (
          <Snowflake
            key={`winter-${flake.id}`}
            className="absolute text-cyan-300"
            style={{
              width: "18px",
              height: "18px",
              left: `${flake.left}%`,
              top: "-30px",
              animation: `gentle-snowfall ${flake.duration}s linear infinite`,
              animationDelay: `${flake.delay}s`,
              opacity: flake.opacity,
              filter: "drop-shadow(0 0 2px rgba(34, 211, 238, 0.5))"
            }}
          />
        ))}
      </div>
    </>
  );
}

function SeasonalAnimationSpring() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
      {[...Array(6)].map((_, i) => (
        <Sprout
          key={`spring-${i}`}
          className="absolute text-green-400/40"
          style={{
            width: "14px",
            height: "14px",
            left: `${10 + i * 15}%`,
            top: "-20px",
            animation: `gentle-sway ${4 + Math.random() * 2}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 2}s`,
          }}
        />
      ))}
    </div>
  );
}

function SeasonalAnimationSummer() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
      <div 
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 50% -50%, rgba(251, 146, 60, 0.15), transparent)',
          animation: 'pulse 3s ease-in-out infinite',
        }}
      />
    </div>
  );
}

function SeasonalAnimationFall() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
      {[...Array(6)].map((_, i) => (
        <Leaf
          key={`fall-${i}`}
          className="absolute text-yellow-400/40"
          style={{
            width: "14px",
            height: "14px",
            left: `${10 + i * 15}%`,
            top: "-20px",
            animation: `wind-drift ${6 + Math.random() * 4}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 2}s`,
            transform: `rotate(${Math.random() * 360}deg)`,
          }}
        />
      ))}
    </div>
  );
}
