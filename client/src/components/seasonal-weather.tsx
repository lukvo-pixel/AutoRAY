import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getSeasonalInfo, getSeasonColors, type Season } from "@/lib/seasonUtils";
import { Snowflake, Cloud, Sun, Leaf, Eye, EyeOff, Lightbulb } from "lucide-react";

export function SeasonalWeather() {
  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem("seasonal-weather-animations");
    return saved !== null ? saved === "true" : true;
  });

  const seasonalInfo = useMemo(() => getSeasonalInfo(), []);
  const { season, monthName, seasonTip } = seasonalInfo;
  const colors = useMemo(() => getSeasonColors(season), [season]);

  useEffect(() => {
    localStorage.setItem("seasonal-weather-animations", String(animationsEnabled));
  }, [animationsEnabled]);

  const getSeasonIcon = (s: Season) => {
    const iconMap = {
      winter: Snowflake,
      spring: Cloud,
      summer: Sun,
      fall: Leaf
    };
    return iconMap[s];
  };

  const SeasonIcon = getSeasonIcon(season);

  const getSeasonName = (s: Season): string => {
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  return (
    <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-background/80 via-background-secondary/60 to-background/80 backdrop-blur-lg">
      <div className="absolute inset-0 pointer-events-none">
        {animationsEnabled && <SeasonalAnimation season={season} />}
      </div>
      
      <CardHeader className="relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="p-2 rounded-lg backdrop-blur-sm border"
              style={{
                backgroundColor: colors.primary,
                borderColor: colors.accent
              }}
            >
              <SeasonIcon className="h-5 w-5 text-white" data-testid="season-icon" />
            </div>
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                {getSeasonName(season)} Season
                <Badge 
                  variant="outline" 
                  className="text-xs"
                  style={{
                    borderColor: colors.accent,
                    backgroundColor: colors.secondary
                  }}
                  data-testid="season-badge"
                >
                  {monthName}
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs mt-1">
                Atmospheric conditions adapted for the season
              </CardDescription>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAnimationsEnabled(!animationsEnabled)}
            className="hover-elevate"
            data-testid="toggle-animations"
          >
            {animationsEnabled ? (
              <>
                <Eye className="h-4 w-4 mr-2" />
                Animations On
              </>
            ) : (
              <>
                <EyeOff className="h-4 w-4 mr-2" />
                Animations Off
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="relative z-10">
        <div 
          className="p-3 rounded-lg backdrop-blur-md border text-sm"
          style={{
            backgroundColor: colors.secondary,
            borderColor: colors.accent
          }}
          data-testid="season-tip"
        >
          <p className="text-muted-foreground flex items-start gap-2">
            <Lightbulb className="h-4 w-4 mt-0.5 flex-shrink-0 text-yellow-500" />
            <span><span className="font-medium">Seasonal Tip:</span> {seasonTip}</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function SeasonalAnimation({ season }: { season: Season }) {
  switch (season) {
    case "winter":
      return <WinterAnimation />;
    case "spring":
      return <RainAnimation />;
    case "summer":
      return <SummerAnimation />;
    case "fall":
      return <FallAnimation />;
    default:
      return null;
  }
}

function WinterAnimation() {
  const snowflakes = [...Array(65)];
  
  const Snowflake = ({ type, idx }: { type: 'small' | 'medium' | 'large'; idx: number }) => {
    const sizeMap = { small: 12, medium: 18, large: 24 };
    const size = sizeMap[type];
    
    const arms = type === 'small' ? 6 : type === 'medium' ? 8 : 6;
    const paths = [];
    
    for (let i = 0; i < arms; i++) {
      const angle = (i / arms) * Math.PI * 2;
      const x1 = size / 2;
      const y1 = size / 2;
      const x2 = x1 + Math.cos(angle) * (size * 0.4);
      const y2 = y1 + Math.sin(angle) * (size * 0.4);
      paths.push(`M${x1},${y1} L${x2},${y2}`);
    }
    
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <g stroke="rgba(200,230,255,0.9)" strokeWidth="0.8" fill="none" strokeLinecap="round">
          {paths.map((path, i) => <path key={i} d={path} />)}
        </g>
        <circle cx={size / 2} cy={size / 2} r="1" fill="rgba(200,230,255,0.9)" />
      </svg>
    );
  };

  return (
    <>
      {/* Back layer - blurred, slower, with wind */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {snowflakes.slice(0, 25).map((_, i) => {
          const drift = (Math.random() - 0.5) * 200;
          const windAmount1 = (Math.random() - 0.5) * 100;
          const windAmount2 = (Math.random() - 0.5) * 120;
          const windAmount3 = (Math.random() - 0.5) * 80;
          const fallDuration = 200 + Math.random() * 150;
          const windDuration = 8 + Math.random() * 6;
          const delay = Math.random() * 3;
          const types: ('small' | 'medium' | 'large')[] = ['small', 'small', 'medium'];
          const type = types[i % types.length];
          
          return (
            <div
              key={`back-${i}`}
              className="absolute snowflake-back"
              style={{
                left: `${(i * 4) % 100}%`,
                "--drift": `${drift}px`,
                "--wind-amount": `${windAmount1}px`,
                "--wind-amount-2": `${windAmount2}px`,
                "--wind-amount-3": `${windAmount3}px`,
                "--opacity": "0.4",
                animation: `snowfall-back ${fallDuration}s linear infinite, wind-drift ${windDuration}s ease-in-out infinite`,
                animationDelay: `${delay}s, ${delay * 0.5}s`,
              } as React.CSSProperties}
            >
              <Snowflake type={type} idx={i} />
            </div>
          );
        })}
      </div>

      {/* Front layer - sharp, varied speeds, dynamic wind */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {snowflakes.slice(25).map((_, i) => {
          const drift = (Math.random() - 0.5) * 150;
          const windAmount1 = (Math.random() - 0.5) * 140;
          const windAmount2 = (Math.random() - 0.5) * 160;
          const windAmount3 = (Math.random() - 0.5) * 110;
          const fallDuration = 150 + Math.random() * 120;
          const windDuration = 6 + Math.random() * 8;
          const delay = Math.random() * 4;
          const types: ('small' | 'medium' | 'large')[] = ['small', 'medium', 'large'];
          const type = types[i % types.length];
          
          return (
            <div
              key={`front-${i}`}
              className="absolute snowflake-front"
              style={{
                left: `${(i * 3.2) % 100}%`,
                "--drift": `${drift}px`,
                "--wind-amount": `${windAmount1}px`,
                "--wind-amount-2": `${windAmount2}px`,
                "--wind-amount-3": `${windAmount3}px`,
                "--opacity": "0.8",
                animation: `snowfall-front ${fallDuration}s linear infinite, wind-drift ${windDuration}s ease-in-out infinite`,
                animationDelay: `${delay}s, ${delay * 0.7}s`,
              } as React.CSSProperties}
            >
              <Snowflake type={type} idx={i} />
            </div>
          );
        })}
      </div>
    </>
  );
}

function RainAnimation() {
  return (
    <>
      <div className="seasonal-rain" />
      <div className="seasonal-clouds" />
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(35)].map((_, i) => (
          <div
            key={`raindrop-${i}`}
            className="absolute"
            style={{
              left: `${(i * 2.86)}%`,
              top: `${(i * 1.7) % 100}%`,
              width: '0.8px',
              height: `${3 + (i % 6)}px`,
              background: 'linear-gradient(135deg, rgba(135, 206, 250, 0.7), rgba(100, 180, 220, 0.4))',
              animation: `rainwind ${2.3 + (i % 6) * 0.3}s cubic-bezier(0.25, 0.46, 0.45, 0.94) infinite, windgust ${6 + i % 4}s ease-in-out infinite`,
              animationDelay: `${i * 0.04}s`,
              opacity: 0.35 + (i % 5) * 0.1,
              boxShadow: `none`
            }}
          />
        ))}
        {[...Array(25)].map((_, i) => (
          <div
            key={`rainmist-${i}`}
            className="absolute"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${(i * 3.6) % 100}%`,
              width: `${5 + i % 5}px`,
              height: `${5 + i % 5}px`,
              background: 'radial-gradient(circle, rgba(135, 206, 250, 0.12), transparent)',
              borderRadius: '50%',
              animation: `rainmist ${4.2 + i * 0.5}s ease-in-out infinite, windgust ${9 + i % 5}s ease-in-out infinite`,
              animationDelay: `${i * 0.15}s`,
              opacity: 0.15 + (i % 3) * 0.08
            }}
          />
        ))}
        {[...Array(15)].map((_, i) => (
          <div
            key={`rain-spray-${i}`}
            className="absolute"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${8 + i % 6}px`,
              height: `${8 + i % 6}px`,
              background: 'radial-gradient(circle, rgba(135, 206, 250, 0.08), transparent)',
              borderRadius: '50%',
              animation: `rainmist ${5.5 + i * 0.6}s ease-in-out infinite, windgust ${11 + i % 6}s ease-in-out infinite`,
              animationDelay: `${i * 0.25}s`,
              opacity: 0.1 + (i % 2) * 0.05
            }}
          />
        ))}
      </div>
    </>
  );
}

function SummerAnimation() {
  return (
    <>
      <div className="seasonal-sun-rays" />
      <div className="seasonal-heat-shimmer" />
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <div
            key={`sunflare-${i}`}
            className="absolute rounded-full"
            style={{
              right: `${3 + i * 3.2}%`,
              top: `${2 + i * 3}%`,
              width: `${20 + i * 10}px`,
              height: `${20 + i * 10}px`,
              background: `radial-gradient(circle, rgba(255, ${230 - i * 12}, 30, ${0.16 - i * 0.01}), transparent)`,
              animation: `sunsoft ${9 + i * 1.3}s ease-in-out infinite, windgust ${14 + i % 5}s ease-in-out infinite`,
              animationDelay: `${i * 0.5}s`,
              filter: 'blur(18px)',
              opacity: 0.45
            }}
          />
        ))}
        {[...Array(30)].map((_, i) => (
          <div
            key={`sun-particle-${i}`}
            className="absolute"
            style={{
              right: `${Math.random() * 35}%`,
              top: `${Math.random() * 30}%`,
              width: `${2 + i % 3}px`,
              height: `${2 + i % 3}px`,
              background: `radial-gradient(circle, rgba(255, ${215 + i % 3 * 3}, 40, 0.5), transparent)`,
              borderRadius: '50%',
              animation: `sunpulse ${7.5 + i * 0.7}s ease-in-out infinite, windgust ${11 + i % 6}s ease-in-out infinite`,
              animationDelay: `${i * 0.2}s`,
              boxShadow: `0 0 3px rgba(255, 140, 50, 0.3)`,
              filter: 'blur(2px)',
              opacity: 0.6
            }}
          />
        ))}
        {[...Array(30)].map((_, i) => (
          <div
            key={`sun-glow-${i}`}
            className="absolute"
            style={{
              right: `${Math.random() * 40}%`,
              top: `${Math.random() * 35}%`,
              width: `${12 + i % 4 * 4}px`,
              height: `${12 + i % 4 * 4}px`,
              background: `radial-gradient(circle, rgba(255, ${220 - i}, 50, ${0.08 - i * 0.003}), transparent)`,
              borderRadius: '50%',
              animation: `sunpulse ${12 + i * 1}s ease-in-out infinite, windgust ${15 + i % 7}s ease-in-out infinite`,
              animationDelay: `${i * 0.4}s`,
              boxShadow: `0 0 6px rgba(255, 180, 80, 0.2)`,
              filter: 'blur(8px)',
              opacity: 0.3
            }}
          />
        ))}
      </div>
    </>
  );
}

function FallAnimation() {
  const leafColors = ['rgba(160, 82, 45, 0.75)', 'rgba(185, 104, 50, 0.75)', 'rgba(139, 69, 19, 0.75)', 'rgba(120, 63, 30, 0.75)', 'rgba(165, 88, 42, 0.75)', 'rgba(178, 95, 40, 0.75)'];
  const smallColors = ['rgba(150, 75, 40, 0.6)', 'rgba(175, 95, 45, 0.6)', 'rgba(130, 65, 20, 0.6)'];
  
  return (
    <>
      <div className="seasonal-leaves" />
      <div className="seasonal-fall-haze" />
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <div
            key={`leaf-${i}`}
            className="absolute"
            style={{
              left: `${(i * 3.33)}%`,
              top: `${(i * 2.5) % 100}%`,
              width: `${8 + (i % 5) * 4}px`,
              height: `${8 + (i % 5) * 4}px`,
              background: leafColors[i % leafColors.length],
              borderRadius: `50% 0% 50% 0%`,
              animation: `leafspin ${18 + i * 1.8}s cubic-bezier(0.25, 0.46, 0.45, 0.94) infinite, windgust ${7 + i % 5}s ease-in-out infinite`,
              animationDelay: `${i * 1.2}s`,
              opacity: 0.5 + (i % 4) * 0.12,
              boxShadow: `0 2px 4px rgba(0,0,0,0.5)`,
              filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.4))'
            }}
          />
        ))}
        {[...Array(25)].map((_, i) => (
          <div
            key={`leaf-float-${i}`}
            className="absolute"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${(i * 3.6) % 100}%`,
              width: `${5 + i % 4 * 2}px`,
              height: `${5 + i % 4 * 2}px`,
              background: smallColors[i % smallColors.length],
              borderRadius: '40%',
              animation: `leafdust ${14 + i * 1.8}s ease-in-out infinite, windgust ${10 + i % 6}s ease-in-out infinite`,
              animationDelay: `${i * 0.7}s`,
              opacity: 0.25 + (i % 3) * 0.15
            }}
          />
        ))}
        {[...Array(20)].map((_, i) => (
          <div
            key={`leaf-dust-particle-${i}`}
            className="absolute"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${2 + i % 3}px`,
              height: `${2 + i % 3}px`,
              background: smallColors[(i + 1) % smallColors.length],
              borderRadius: '50%',
              animation: `leafdust ${20 + i * 2.2}s ease-in-out infinite, windgust ${12 + i % 7}s ease-in-out infinite`,
              animationDelay: `${i * 1}s`,
              opacity: 0.15 + (i % 2) * 0.1
            }}
          />
        ))}
      </div>
    </>
  );
}
