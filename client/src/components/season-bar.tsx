import { Cloud, Leaf, Sun, Snowflake } from "lucide-react";

export function SeasonBar() {
  const month = new Date().getMonth();
  
  let currentSeason = "winter";
  if (month >= 2 && month <= 4) {
    currentSeason = "spring";
  } else if (month >= 5 && month <= 7) {
    currentSeason = "summer";
  } else if (month >= 8 && month <= 10) {
    currentSeason = "fall";
  }

  const seasons = [
    {
      id: "winter",
      title: "Winter",
      icon: Snowflake,
      gradient: "from-cyan-500 via-blue-400 to-blue-500",
      recommendation: "Brake System & Battery Check Recommended",
      borderColor: "border-cyan-400/40"
    },
    {
      id: "spring",
      title: "Spring",
      icon: Cloud,
      gradient: "from-pink-400 via-green-300 to-emerald-400",
      recommendation: "Inspect Tires and Fluid Levels",
      borderColor: "border-green-400/40"
    },
    {
      id: "summer",
      title: "Summer",
      icon: Sun,
      gradient: "from-yellow-400 via-orange-400 to-red-400",
      recommendation: "Coolant System & AC Efficiency Check",
      borderColor: "border-yellow-400/40"
    },
    {
      id: "fall",
      title: "Fall",
      icon: Leaf,
      gradient: "from-orange-400 via-amber-500 to-red-600",
      recommendation: "Engine Air Filter & Wiper Replacement Suggested",
      borderColor: "border-orange-400/40"
    }
  ];

  return (
    <div className="w-full" data-testid="season-bar">
      <div className="grid grid-cols-4 gap-3">
        {seasons.map((season) => {
          const isActive = currentSeason === season.id;
          const Icon = season.icon;
          
          return (
            <div
              key={season.id}
              className={`relative group overflow-hidden rounded-xl border-2 transition-all duration-300 ${
                season.borderColor
              } ${
                isActive
                  ? "border-cyan-300 shadow-lg shadow-cyan-400/50 scale-105"
                  : "hover:scale-102"
              }`}
              style={{
                backdropFilter: "blur(12px)",
                backgroundColor: "rgba(255, 255, 255, 0.05)"
              }}
              data-testid={`season-card-${season.id}`}
            >
              {/* Gradient background */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${season.gradient} opacity-20`}
              />

              {/* Winter snow animation */}
              {season.id === "winter" && (
                <div className="absolute inset-0 overflow-hidden">
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={`snow-${i}`}
                      className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
                      style={{
                        left: `${(i * 12.5) + 6}%`,
                        top: "-10px",
                        animation: `fall-snow 4s linear infinite`,
                        animationDelay: `${i * 0.3}s`
                      }}
                    />
                  ))}
                  <style>{`
                    @keyframes fall-snow {
                      to {
                        transform: translateY(120px);
                        opacity: 0;
                      }
                    }
                  `}</style>
                </div>
              )}

              {/* Fall leaves animation */}
              {season.id === "fall" && (
                <div className="absolute inset-0 overflow-hidden">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={`leaf-${i}`}
                      className="absolute text-orange-300"
                      style={{
                        left: `${(i * 16.7) + 8}%`,
                        top: "-15px",
                        fontSize: "12px",
                        animation: `fall-leaves 5s ease-in infinite`,
                        animationDelay: `${i * 0.4}s`
                      }}
                    >
                      🍂
                    </div>
                  ))}
                  <style>{`
                    @keyframes fall-leaves {
                      to {
                        transform: translateY(120px) rotateZ(360deg);
                        opacity: 0;
                      }
                    }
                  `}</style>
                </div>
              )}

              {/* Content */}
              <div className="relative z-10 h-full flex flex-col items-center justify-center p-3 text-center">
                {/* Icon */}
                <Icon className={`h-6 w-6 mb-1.5 transition-all ${
                  isActive
                    ? "text-cyan-300 drop-shadow-lg drop-shadow-cyan-400/50"
                    : season.id === "winter"
                    ? "text-cyan-300"
                    : season.id === "spring"
                    ? "text-green-300"
                    : season.id === "summer"
                    ? "text-yellow-300"
                    : "text-orange-300"
                }`} />

                {/* Title */}
                <h3 className="text-xs font-bold text-white/90 leading-tight">
                  {season.title}
                </h3>

                {/* Recommendation - only visible on active season or hover */}
                <p
                  className={`text-xs text-white/70 mt-1 leading-tight transition-all duration-300 ${
                    isActive ? "block" : "hidden group-hover:block"
                  }`}
                >
                  {season.recommendation}
                </p>
              </div>

              {/* Glow effect for active season */}
              {isActive && (
                <div
                  className="absolute inset-0 rounded-xl pointer-events-none animate-pulse"
                  style={{
                    background: "radial-gradient(circle, rgba(34, 211, 238, 0.1) 0%, transparent 70%)"
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
