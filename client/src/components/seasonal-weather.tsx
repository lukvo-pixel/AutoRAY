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
  return (
    <>
      <div className="seasonal-snow" />
      <div className="seasonal-fog" />
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(18)].map((_, i) => (
          <div
            key={`snowflake-${i}`}
            className="absolute"
            style={{
              left: `${(i * 5.5)}%`,
              top: `${(i * 4) % 100}%`,
              width: `${4 + (i % 3) * 2}px`,
              height: `${4 + (i % 3) * 2}px`,
              background: 'radial-gradient(circle, rgba(255,255,255,0.7), transparent)',
              borderRadius: '50%',
              animation: `snowdrift ${28 + i * 3}s cubic-bezier(0.25, 0.46, 0.45, 0.94) infinite`,
              animationDelay: `${i * 1.2}s`,
              opacity: 0.35 + (i % 2) * 0.2,
              boxShadow: `0 0 2px rgba(255,255,255,0.2)`
            }}
          />
        ))}
        {[...Array(12)].map((_, i) => (
          <div
            key={`snow-particle-${i}`}
            className="absolute"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${(i * 7) % 100}%`,
              width: `${1.5 + i % 2}px`,
              height: `${1.5 + i % 2}px`,
              background: 'rgba(255,255,255,0.5)',
              borderRadius: '50%',
              animation: `snowgravity ${22 + i * 2.5}s linear infinite`,
              animationDelay: `${i * 0.7}s`,
              opacity: 0.25
            }}
          />
        ))}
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
        {[...Array(28)].map((_, i) => (
          <div
            key={`raindrop-${i}`}
            className="absolute"
            style={{
              left: `${(i * 3.5)}%`,
              top: `${(i * 2) % 100}%`,
              width: '1px',
              height: `${4 + (i % 5)}px`,
              background: 'linear-gradient(135deg, rgba(135, 206, 250, 0.6), rgba(100, 180, 220, 0.4))',
              animation: `rainwind ${2.5 + (i % 5) * 0.4}s cubic-bezier(0.25, 0.46, 0.45, 0.94) infinite`,
              animationDelay: `${i * 0.06}s`,
              opacity: 0.4 + (i % 4) * 0.1,
              boxShadow: `none`
            }}
          />
        ))}
        {[...Array(14)].map((_, i) => (
          <div
            key={`rainmist-${i}`}
            className="absolute"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${(i * 5.5) % 100}%`,
              width: `${6 + i % 4}px`,
              height: `${6 + i % 4}px`,
              background: 'radial-gradient(circle, rgba(135, 206, 250, 0.15), transparent)',
              borderRadius: '50%',
              animation: `rainmist ${4.5 + i * 0.4}s ease-in-out infinite`,
              animationDelay: `${i * 0.2}s`,
              opacity: 0.2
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
        {[...Array(6)].map((_, i) => (
          <div
            key={`sunflare-${i}`}
            className="absolute rounded-full"
            style={{
              right: `${8 + i * 7}%`,
              top: `${6 + i * 5}%`,
              width: `${28 + i * 14}px`,
              height: `${28 + i * 14}px`,
              background: `radial-gradient(circle, rgba(255, ${228 - i * 20}, 20, ${0.2 - i * 0.03}), transparent)`,
              animation: `sunsoft ${10 + i * 1.5}s ease-in-out infinite`,
              animationDelay: `${i * 0.6}s`,
              filter: 'blur(20px)',
              opacity: 0.5
            }}
          />
        ))}
        {[...Array(10)].map((_, i) => (
          <div
            key={`sun-particle-${i}`}
            className="absolute"
            style={{
              right: `${Math.random() * 30}%`,
              top: `${Math.random() * 25}%`,
              width: `${3 + i % 2}px`,
              height: `${3 + i % 2}px`,
              background: `radial-gradient(circle, rgba(255, ${210 + i * 3}, 50, 0.5), transparent)`,
              borderRadius: '50%',
              animation: `sunpulse ${8 + i * 0.8}s ease-in-out infinite`,
              animationDelay: `${i * 0.3}s`,
              boxShadow: `0 0 4px rgba(255, 150, 50, 0.3)`,
              filter: 'blur(3px)'
            }}
          />
        ))}
      </div>
    </>
  );
}

function FallAnimation() {
  const leafColors = ['rgba(160, 82, 45, 0.7)', 'rgba(185, 104, 50, 0.7)', 'rgba(139, 69, 19, 0.7)', 'rgba(120, 63, 30, 0.7)', 'rgba(165, 88, 42, 0.7)'];
  
  return (
    <>
      <div className="seasonal-leaves" />
      <div className="seasonal-fall-haze" />
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={`leaf-${i}`}
            className="absolute"
            style={{
              left: `${(i * 5)}%`,
              top: `${(i * 4) % 100}%`,
              width: `${4 + (i % 4) * 2}px`,
              height: `${4 + (i % 4) * 2}px`,
              background: leafColors[i % leafColors.length],
              borderRadius: `50% 0% 50% 0%`,
              animation: `leafspin ${20 + i * 2}s cubic-bezier(0.25, 0.46, 0.45, 0.94) infinite`,
              animationDelay: `${i * 1.5}s`,
              opacity: 0.55 + (i % 3) * 0.15,
              boxShadow: `0 1px 2px rgba(0,0,0,0.4)`,
              filter: 'drop-shadow(0.5px 0.5px 1px rgba(0,0,0,0.3))'
            }}
          />
        ))}
        {[...Array(12)].map((_, i) => (
          <div
            key={`leaf-float-${i}`}
            className="absolute"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${(i * 6.5) % 100}%`,
              width: `${2.5 + i % 3}px`,
              height: `${2.5 + i % 3}px`,
              background: leafColors[(i + 1) % leafColors.length],
              borderRadius: '30%',
              animation: `leafdust ${16 + i * 2}s ease-in-out infinite`,
              animationDelay: `${i * 0.9}s`,
              opacity: 0.3 + (i % 2) * 0.15
            }}
          />
        ))}
      </div>
    </>
  );
}
