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
      text: "Spring Check – Pollen increases air filter wear",
      particleEmoji: "🌸",
      windDirection: "left-to-right",
    },
    summer: {
      text: "Summer Heat – Higher engine temps and tire pressure",
      particleEmoji: "✨",
      windDirection: "right-to-left",
    },
    fall: {
      text: "Fall Mode – Cooler temps increase tire pressure loss",
      particleEmoji: "🍂",
      windDirection: "left-to-right",
    },
    winter: {
      text: "Winter Mode – Cold weather impacts engine performance",
      particleEmoji: "❄️",
      windDirection: "right-to-left",
    },
  };

  const config = seasonConfig[season];

  return (
    <div className="relative mb-4">
      <style>{`
        @keyframes wind-drift-left {
          0% {
            transform: translateX(-100px) translateY(var(--drift-y, 0px)) rotate(var(--rotate-start, 0deg));
            opacity: 0;
          }
          10% {
            opacity: var(--particle-opacity, 0.15);
          }
          90% {
            opacity: var(--particle-opacity, 0.15);
          }
          100% {
            transform: translateX(calc(100vw + 100px)) translateY(calc(var(--drift-y, 0px) + var(--sway, 0px))) rotate(var(--rotate-end, 360deg));
            opacity: 0;
          }
        }
        @keyframes wind-drift-right {
          0% {
            transform: translateX(100vw) translateY(var(--drift-y, 0px)) rotate(var(--rotate-start, 0deg));
            opacity: 0;
          }
          10% {
            opacity: var(--particle-opacity, 0.15);
          }
          90% {
            opacity: var(--particle-opacity, 0.15);
          }
          100% {
            transform: translateX(-100px) translateY(calc(var(--drift-y, 0px) + var(--sway, 0px))) rotate(var(--rotate-end, 360deg));
            opacity: 0;
          }
        }
        @keyframes gentle-sway {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(var(--sway-amount, 15px)); }
        }
        .wind-particle-left {
          animation: wind-drift-left var(--duration, 12s) linear infinite;
        }
        .wind-particle-right {
          animation: wind-drift-right var(--duration, 14s) linear infinite;
        }
      `}</style>

      {/* Atmospheric Particle Layer - Transparent Wind Effect */}
      <div className="absolute -inset-y-8 inset-x-0 pointer-events-none overflow-hidden">
        {/* Drifting Particles */}
        {[...Array(12)].map((_, i) => {
          const isLeftWind = config.windDirection === "left-to-right";
          const randomDelay = Math.random() * 8;
          const randomDuration = 10 + Math.random() * 8;
          const randomDriftY = -30 + Math.random() * 60;
          const randomSway = 20 + Math.random() * 40;
          const randomOpacity = 0.08 + Math.random() * 0.15;
          const randomRotate = Math.random() * 360;
          const randomRotateEnd = randomRotate + 180 + Math.random() * 360;

          return (
            <div
              key={i}
              className={`absolute top-8 text-2xl filter ${isLeftWind ? "wind-particle-left" : "wind-particle-right"}`}
              style={{
                "--duration": `${randomDuration}s`,
                "--drift-y": `${randomDriftY}px`,
                "--sway": `${randomSway * (Math.random() > 0.5 ? 1 : -1)}px`,
                "--particle-opacity": `${randomOpacity}`,
                "--rotate-start": `${randomRotate}deg`,
                "--rotate-end": `${randomRotateEnd}deg`,
                animationDelay: `${randomDelay}s`,
              } as React.CSSProperties}
            >
              {config.particleEmoji}
            </div>
          );
        })}
      </div>

      {/* Subtle Wind Trails - Wispy transparent streaks (optional enhancement) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-white/5 to-transparent blur-xl" />
      </div>

      {/* Minimal Seasonal Label */}
      <div className="relative py-2 text-center">
        <p className="text-xs font-medium text-foreground/60 tracking-widest">
          {config.text}
        </p>
      </div>
    </div>
  );
}
