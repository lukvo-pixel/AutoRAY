import { useEffect, useState } from "react";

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
      text: "🌸 Spring Check – Pollen increases air filter wear",
      bgGradient: "from-green-500/10 via-green-500/5 to-transparent",
      borderColor: "border-green-500/20",
      animation: "petals",
    },
    summer: {
      text: "☀️ Summer Heat – Higher engine temps and tire pressure",
      bgGradient: "from-yellow-500/10 via-orange-500/5 to-transparent",
      borderColor: "border-yellow-500/20",
      animation: "shimmer",
    },
    fall: {
      text: "🍂 Fall Status – Cooler temps increase tire pressure loss",
      bgGradient: "from-orange-500/10 via-red-500/5 to-transparent",
      borderColor: "border-orange-500/20",
      animation: "leaves",
    },
    winter: {
      text: "❄️ Winter Mode – Cold weather impacts engine performance",
      bgGradient: "from-blue-500/10 via-cyan-500/5 to-transparent",
      borderColor: "border-blue-500/20",
      animation: "snowflakes",
    },
  };

  const config = seasonConfig[season];

  return (
    <div className="relative mb-6 overflow-hidden">
      <style>{`
        @keyframes falling-leaves {
          0% { transform: translateY(-100px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
        @keyframes drifting-snowflakes {
          0% { transform: translateY(-100px) translateX(0); opacity: 1; }
          100% { transform: translateY(100vh) translateX(50px); opacity: 0; }
        }
        @keyframes falling-petals {
          0% { transform: translateY(-100px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        @keyframes heat-shimmer {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.1); }
        }
        .leaf { animation: falling-leaves 8s linear infinite; }
        .snowflake { animation: drifting-snowflakes 10s linear infinite; }
        .petal { animation: falling-petals 7s linear infinite; }
        .shimmer { animation: heat-shimmer 3s ease-in-out infinite; }
      `}</style>

      {/* Animated Background Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg">
        {season === "fall" && (
          <>
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="leaf absolute text-orange-400 text-2xl"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${i * 1.6}s`,
                  animationDuration: `${6 + Math.random() * 4}s`,
                }}
              >
                🍂
              </div>
            ))}
          </>
        )}

        {season === "winter" && (
          <>
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="snowflake absolute text-blue-300 text-xl"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${i * 1.25}s`,
                  animationDuration: `${8 + Math.random() * 4}s`,
                }}
              >
                ❄️
              </div>
            ))}
          </>
        )}

        {season === "spring" && (
          <>
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="petal absolute text-pink-300 text-lg"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${i * 1.2}s`,
                  animationDuration: `${7 + Math.random() * 3}s`,
                }}
              >
                🌸
              </div>
            ))}
          </>
        )}

        {season === "summer" && (
          <div className="shimmer absolute inset-0 bg-gradient-to-r from-transparent via-yellow-300/10 to-transparent" />
        )}
      </div>

      {/* Content */}
      <div className={`relative z-10 p-4 rounded-lg border ${config.borderColor} bg-gradient-to-r ${config.bgGradient} backdrop-blur-sm`}>
        <p className="text-sm font-semibold text-foreground">{config.text}</p>
      </div>
    </div>
  );
}
