import { Cloud, Leaf, Sun, Snowflake } from "lucide-react";
import { differenceInDays } from "date-fns";

function getDaysRemaining(currentMonth: number): number {
  const now = new Date();
  const year = now.getFullYear();
  
  const seasonBoundaries = {
    0: new Date(year, 2, 19),      // Mar 19
    1: new Date(year, 5, 20),      // Jun 20
    2: new Date(year, 8, 22),      // Sep 22
    3: new Date(year, 11, 20),     // Dec 20
  };
  
  let seasonIndex = 3; // winter
  if (currentMonth >= 2 && currentMonth <= 4) seasonIndex = 0; // spring
  else if (currentMonth >= 5 && currentMonth <= 7) seasonIndex = 1; // summer
  else if (currentMonth >= 8 && currentMonth <= 10) seasonIndex = 2; // fall
  
  let nextSeasonDate = seasonBoundaries[seasonIndex as keyof typeof seasonBoundaries];
  if (nextSeasonDate <= now) {
    seasonIndex = (seasonIndex + 1) % 4;
    nextSeasonDate = seasonBoundaries[seasonIndex as keyof typeof seasonBoundaries];
    if (nextSeasonDate <= now) {
      nextSeasonDate = new Date(year + 1, nextSeasonDate.getMonth(), nextSeasonDate.getDate());
    }
  }
  
  return Math.max(0, differenceInDays(nextSeasonDate, now));
}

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
      recommendation: "Brake System & Battery Check",
      borderColor: "border-cyan-400/60"
    },
    {
      id: "spring",
      title: "Spring",
      icon: Cloud,
      recommendation: "Inspect Tires & Fluids",
      borderColor: "border-green-400/60"
    },
    {
      id: "summer",
      title: "Summer",
      icon: Sun,
      recommendation: "Coolant & AC Check",
      borderColor: "border-yellow-400/60"
    },
    {
      id: "fall",
      title: "Fall",
      icon: Leaf,
      recommendation: "Air Filter & Wipers",
      borderColor: "border-orange-400/60"
    }
  ];

  // Animation styles injected once globally
  const animationStyles = `
    @keyframes snowfall {
      0% {
        transform: translateY(-20px) translateX(0);
        opacity: 1;
      }
      90% {
        opacity: 1;
      }
      100% {
        transform: translateY(160px) translateX(var(--tx, 0));
        opacity: 0;
      }
    }

    @keyframes petal-float {
      0% {
        transform: translateY(-20px) translateX(0) rotate(0deg);
        opacity: 0;
      }
      10% {
        opacity: 1;
      }
      90% {
        opacity: 1;
      }
      100% {
        transform: translateY(160px) translateX(var(--tx, 0)) rotate(360deg);
        opacity: 0;
      }
    }

    @keyframes heat-shimmer {
      0% {
        transform: scaleY(1);
        opacity: 0.3;
      }
      50% {
        transform: scaleY(1.3);
        opacity: 0.6;
      }
      100% {
        transform: scaleY(1);
        opacity: 0.3;
      }
    }

    @keyframes sun-ray-pulse {
      0%, 100% {
        opacity: 0.3;
        transform: scale(1);
      }
      50% {
        opacity: 0.7;
        transform: scale(1.1);
      }
    }

    @keyframes leaf-fall {
      0% {
        transform: translateY(-20px) rotateZ(0deg) rotateX(0deg);
        opacity: 1;
      }
      100% {
        transform: translateY(160px) rotateZ(var(--rotation, 180deg)) rotateX(var(--tilt, 45deg));
        opacity: 0;
      }
    }
  `;

  return (
    <div className="w-full" data-testid="season-bar">
      <style>{animationStyles}</style>
      
      <div className="grid grid-cols-4 gap-4">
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
                  ? "border-cyan-300/80 shadow-2xl scale-105"
                  : "hover:scale-103"
              }`}
              style={{
                backdropFilter: "blur(16px)",
                backgroundColor: "rgba(255, 255, 255, 0.06)"
              }}
              data-testid={`season-card-${season.id}`}
            >
              {/* Gradient background */}
              <div
                className="absolute inset-0"
                style={{
                  background: season.id === "winter" 
                    ? "linear-gradient(135deg, rgba(34, 211, 238, 0.15) 0%, rgba(59, 130, 246, 0.1) 100%)"
                    : season.id === "spring"
                    ? "linear-gradient(135deg, rgba(34, 197, 94, 0.12) 0%, rgba(167, 243, 208, 0.08) 100%)"
                    : season.id === "summer"
                    ? "linear-gradient(135deg, rgba(234, 179, 8, 0.12) 0%, rgba(251, 191, 36, 0.08) 100%)"
                    : "linear-gradient(135deg, rgba(234, 88, 12, 0.12) 0%, rgba(249, 115, 22, 0.08) 100%)"
                }}
              />

              {/* WINTER SNOWFLAKES - Large, multi-shaped, layered */}
              {season.id === "winter" && (
                <div className="absolute inset-0 overflow-hidden">
                  {[...Array(20)].map((_, i) => {
                    const size = 6 + Math.random() * 8; // 6-14px
                    const delay = Math.random() * 2;
                    const duration = 7.5; // Fixed 7.5s
                    const txAmount = (Math.random() - 0.5) * 40; // Random horizontal drift
                    const isLarge = i % 3 === 0;
                    const shapeType = i % 3; // 0: 4-point, 1: 6-point, 2: dot
                    
                    return (
                      <div
                        key={`snow-${i}`}
                        className={`absolute ${i < 10 ? "opacity-60" : "opacity-40"}`} // Layering
                        style={{
                          left: `${Math.random() * 100}%`,
                          top: "-20px",
                          width: `${size}px`,
                          height: `${size}px`,
                          animation: `snowfall ${duration}s linear infinite`,
                          animationDelay: `${delay}s`,
                          "--tx": `${txAmount}px`,
                          color: "white"
                        } as React.CSSProperties}
                      >
                        {shapeType === 0 ? (
                          <svg viewBox="0 0 100 100" className="w-full h-full">
                            <path d="M50,10 L55,40 L85,35 L60,55 L75,85 L50,70 L25,85 L40,55 L15,35 L45,40 Z" fill="white"/>
                          </svg>
                        ) : shapeType === 1 ? (
                          <svg viewBox="0 0 100 100" className="w-full h-full">
                            <circle cx="50" cy="50" r="8" fill="white"/>
                            <line x1="50" y1="10" x2="50" y2="30" stroke="white" strokeWidth="3"/>
                            <line x1="50" y1="70" x2="50" y2="90" stroke="white" strokeWidth="3"/>
                            <line x1="10" y1="50" x2="30" y2="50" stroke="white" strokeWidth="3"/>
                            <line x1="70" y1="50" x2="90" y2="50" stroke="white" strokeWidth="3"/>
                          </svg>
                        ) : (
                          <div className="w-full h-full rounded-full bg-white" />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SPRING PETALS - Soft, pastel, floating */}
              {season.id === "spring" && (
                <div className="absolute inset-0 overflow-hidden">
                  {[...Array(18)].map((_, i) => {
                    const size = 3 + (i % 3) * 2; // 3px, 5px, 7px
                    const delay = Math.random() * 2.5;
                    const duration = 8; // Fixed 8s
                    const txAmount = (Math.random() - 0.5) * 50;
                    const colors = [
                      "rgba(236, 72, 153, 0.6)", // pink
                      "rgba(192, 132, 250, 0.5)", // purple
                      "rgba(167, 243, 208, 0.5)" // mint
                    ];
                    
                    return (
                      <div
                        key={`petal-${i}`}
                        className="absolute rounded-full"
                        style={{
                          left: `${Math.random() * 100}%`,
                          top: "100%",
                          width: `${size}px`,
                          height: `${size}px`,
                          backgroundColor: colors[i % colors.length],
                          animation: `petal-float ${duration}s ease-in infinite`,
                          animationDelay: `${delay}s`,
                          "--tx": `${txAmount}px`,
                          filter: "blur(0.5px)"
                        } as React.CSSProperties}
                      />
                    );
                  })}
                </div>
              )}

              {/* SUMMER HEAT SHIMMER - Wavy, glowing */}
              {season.id === "summer" && (
                <div className="absolute inset-0 overflow-hidden">
                  {/* Heat wave layers */}
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={`heat-${i}`}
                      className="absolute"
                      style={{
                        width: "100%",
                        height: "20px",
                        top: `${20 + i * 25}%`,
                        background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(251, 191, 36, 0.3) 50%, rgba(255,255,255,0) 100%)",
                        animation: `heat-shimmer 4s ease-in-out infinite`,
                        animationDelay: `${i * 0.4}s`
                      }}
                    />
                  ))}
                  
                  {/* Sun ray glints behind icon */}
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={`ray-${i}`}
                      className="absolute pointer-events-none"
                      style={{
                        left: "50%",
                        top: "35%",
                        width: "2px",
                        height: "40px",
                        backgroundColor: "rgba(251, 191, 36, 0.4)",
                        transform: `translate(-50%, -50%) rotate(${(i / 8) * 360}deg)`,
                        animation: `sun-ray-pulse 3s ease-in-out infinite`,
                        animationDelay: `${i * 0.2}s`,
                        filter: "blur(1px)"
                      }}
                    />
                  ))}
                </div>
              )}

              {/* FALL LEAVES - Large, rotating, falling */}
              {season.id === "fall" && (
                <div className="absolute inset-0 overflow-hidden">
                  {[...Array(14)].map((_, i) => {
                    const size = 8 + (i % 2) * 8; // 8px or 16px
                    const delay = Math.random() * 2;
                    const duration = 7; // Fixed 7s
                    const rotation = Math.random() * 720;
                    const tilt = 30 + Math.random() * 30; // 30-60deg
                    const leafTypes = ["🍂", "🍁"];
                    
                    return (
                      <div
                        key={`leaf-${i}`}
                        className={`absolute text-center transition-none ${i < 7 ? "opacity-80" : "opacity-60"}`}
                        style={{
                          left: `${Math.random() * 100}%`,
                          top: "-20px",
                          fontSize: `${size}px`,
                          animation: `leaf-fall ${duration}s ease-in infinite`,
                          animationDelay: `${delay}s`,
                          "--rotation": `${rotation}deg`,
                          "--tilt": `${tilt}deg`,
                          textShadow: "0 0 4px rgba(234, 88, 12, 0.3)",
                          willChange: "transform"
                        } as React.CSSProperties}
                      >
                        {leafTypes[i % leafTypes.length]}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Content - premium sizing, above animations */}
              <div className="relative z-20 h-full flex flex-col items-center justify-center p-4 text-center">
                {/* Icon - larger, glowing when active */}
                <Icon className={`h-10 w-10 mb-3 transition-all ${
                  isActive
                    ? "text-cyan-200 drop-shadow-lg scale-110"
                    : season.id === "winter"
                    ? "text-cyan-300"
                    : season.id === "spring"
                    ? "text-emerald-300"
                    : season.id === "summer"
                    ? "text-yellow-300"
                    : "text-orange-300"
                }`} />

                {/* Title - large, bold */}
                <h3 className="text-lg font-bold text-white/95 leading-tight">
                  {season.title}
                </h3>

                {/* Recommendation - always visible, readable */}
                <p
                  className="text-xs text-gray-200/85 mt-2 leading-relaxed"
                >
                  {season.recommendation}
                </p>

                {/* Days Remaining */}
                <p className="text-xs text-cyan-300/70 mt-2 font-medium">
                  {getDaysRemaining(new Date().getMonth())} days left
                </p>
              </div>

              {/* Pulsing inner glow for active season */}
              {isActive && (
                <>
                  <div
                    className="absolute inset-0 rounded-xl pointer-events-none animate-pulse z-0"
                    style={{
                      background: "radial-gradient(circle, rgba(34, 211, 238, 0.15) 0%, transparent 70%)"
                    }}
                  />
                  {/* Moving highlight sweep */}
                  <div
                    className="absolute inset-0 rounded-xl pointer-events-none overflow-hidden z-0"
                    style={{
                      background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)",
                      animation: "sweep 2s ease-in-out infinite"
                    }}
                  />
                  <style>{`
                    @keyframes sweep {
                      0%, 100% { transform: translateX(-100%); }
                      50% { transform: translateX(100%); }
                    }
                  `}</style>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
