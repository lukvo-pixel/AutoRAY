import { useEffect, useState } from "react";
import { Leaf, Snowflake, Flower2, Flame } from "lucide-react";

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
      text: "Spring Check – Pollen increases air filter wear",
      icon: Flower2,
      lineGradient: "from-green-500 via-emerald-400 to-green-500",
      glowColor: "text-green-400",
      particleColor: "text-green-300",
      particleEmoji: "🌸",
    },
    summer: {
      text: "Summer Heat – Higher engine temps and tire pressure",
      icon: Flame,
      lineGradient: "from-yellow-500 via-orange-400 to-yellow-500",
      glowColor: "text-yellow-400",
      particleColor: "text-orange-300",
      particleEmoji: "🔥",
    },
    fall: {
      text: "Fall Mode – Cooler temps increase tire pressure loss",
      icon: Leaf,
      lineGradient: "from-orange-500 via-red-400 to-orange-500",
      glowColor: "text-orange-400",
      particleColor: "text-orange-300",
      particleEmoji: "🍁",
    },
    winter: {
      text: "Winter Mode – Cold weather impacts engine performance",
      icon: Snowflake,
      lineGradient: "from-cyan-400 via-blue-400 to-cyan-400",
      glowColor: "text-cyan-400",
      particleColor: "text-cyan-300",
      particleEmoji: "❄️",
    },
  };

  const config = seasonConfig[season];
  const Icon = config.icon;

  return (
    <div className="relative mb-4">
      <style>{`
        @keyframes neon-glow {
          0%, 100% { text-shadow: 0 0 10px currentColor, 0 0 20px currentColor; }
          50% { text-shadow: 0 0 15px currentColor, 0 0 30px currentColor, 0 0 40px currentColor; }
        }
        @keyframes neon-line-glow {
          0%, 100% { 
            box-shadow: 0 0 10px currentColor, 0 0 20px currentColor inset;
          }
          50% { 
            box-shadow: 0 0 20px currentColor, 0 0 40px currentColor inset, 0 0 60px currentColor;
          }
        }
        @keyframes drift-left {
          0% { transform: translateX(0) translateY(0); }
          100% { transform: translateX(-30px) translateY(20px); }
        }
        @keyframes drift-right {
          0% { transform: translateX(0) translateY(0); }
          100% { transform: translateX(30px) translateY(20px); }
        }
        @keyframes float-up {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes rotate-gentle {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(15deg); }
        }
        .neon-icon {
          animation: neon-glow 2s ease-in-out infinite;
        }
        .neon-line {
          animation: neon-line-glow 2.5s ease-in-out infinite;
        }
        .particle-fall {
          animation: drift-left 6s ease-in infinite;
        }
        .particle-rise {
          animation: drift-right 7s ease-in infinite;
        }
        .particle-float {
          animation: float-up 4s ease-in-out infinite;
        }
        .particle-rotate {
          animation: rotate-gentle 3s ease-in-out infinite;
        }
      `}</style>

      {/* Particle Layer - Parallax Neon Leaves/Snowflakes */}
      <div className="absolute -inset-y-6 inset-x-0 pointer-events-none overflow-hidden">
        {season === "fall" && (
          <>
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute particle-fall"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `-${Math.random() * 20}px`,
                  animationDelay: `${i * 1}s`,
                  opacity: 0.4 + Math.random() * 0.3,
                }}
              >
                <span className="text-2xl filter drop-shadow-lg drop-shadow-[0_0_8px_rgba(251,146,60,0.6)]">
                  🍁
                </span>
              </div>
            ))}
          </>
        )}
        {season === "winter" && (
          <>
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="absolute particle-rise"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `-${Math.random() * 25}px`,
                  animationDelay: `${i * 0.8}s`,
                  opacity: 0.35 + Math.random() * 0.35,
                }}
              >
                <span className="text-xl filter drop-shadow-lg drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]">
                  ❄️
                </span>
              </div>
            ))}
          </>
        )}
        {season === "spring" && (
          <>
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="absolute particle-float"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `-${Math.random() * 15}px`,
                  animationDelay: `${i * 0.9}s`,
                  opacity: 0.4 + Math.random() * 0.3,
                }}
              >
                <span className="text-lg filter drop-shadow-lg drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]">
                  🌸
                </span>
              </div>
            ))}
          </>
        )}
        {season === "summer" && (
          <>
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="absolute particle-rotate"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `-${Math.random() * 12}px`,
                  animationDelay: `${i * 1.2}s`,
                  opacity: 0.3 + Math.random() * 0.3,
                }}
              >
                <span className="text-xl filter drop-shadow-lg drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]">
                  ✨
                </span>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Thin Neon Gradient Line Top */}
      <div className={`h-0.5 bg-gradient-to-r ${config.lineGradient} neon-line mb-2`} />

      {/* Season Label with Icon */}
      <div className="flex items-center justify-center gap-2 py-2">
        <Icon className={`h-4 w-4 ${config.glowColor} neon-icon`} />
        <p className="text-xs font-semibold text-foreground/70 tracking-widest uppercase">
          {config.text}
        </p>
        <Icon className={`h-4 w-4 ${config.glowColor} neon-icon`} />
      </div>

      {/* Thin Neon Gradient Line Bottom */}
      <div className={`h-0.5 bg-gradient-to-r ${config.lineGradient} neon-line`} />
    </div>
  );
}
