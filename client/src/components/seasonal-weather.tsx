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
        {[...Array(8)].map((_, i) => (
          <div
            key={`snowflake-${i}`}
            className="absolute"
            style={{
              left: `${(i * 12.5)}%`,
              top: `${(i * 10) % 100}%`,
              width: `${8 + (i % 3) * 4}px`,
              height: `${8 + (i % 3) * 4}px`,
              background: 'radial-gradient(circle, rgba(255,255,255,0.8), transparent)',
              borderRadius: '50%',
              animation: `snowswirl ${12 + i * 2}s linear infinite`,
              animationDelay: `${i * 1.5}s`,
              opacity: 0.6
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
        {[...Array(12)].map((_, i) => (
          <div
            key={`raindrop-${i}`}
            className="absolute"
            style={{
              left: `${(i * 8.3)}%`,
              top: `${(i * 5) % 100}%`,
              width: '2px',
              height: `${4 + (i % 3) * 2}px`,
              background: 'linear-gradient(to bottom, rgba(135, 206, 250, 0.8), transparent)',
              animation: `rainfall ${1.2 + (i % 3) * 0.3}s linear infinite`,
              animationDelay: `${i * 0.1}s`,
              opacity: 0.7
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
        {[...Array(5)].map((_, i) => (
          <div
            key={`sunflare-${i}`}
            className="absolute rounded-full"
            style={{
              right: `${10 + i * 8}%`,
              top: `${8 + i * 5}%`,
              width: `${30 + i * 15}px`,
              height: `${30 + i * 15}px`,
              background: `radial-gradient(circle, rgba(255, ${215 - i * 20}, 0, ${0.3 - i * 0.05}), transparent)`,
              animation: `sunflare ${4 + i}s ease-in-out infinite`,
              animationDelay: `${i * 0.5}s`,
              filter: 'blur(8px)'
            }}
          />
        ))}
      </div>
    </>
  );
}

function FallAnimation() {
  return (
    <>
      <div className="seasonal-leaves" />
      <div className="seasonal-fall-haze" />
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(10)].map((_, i) => (
          <div
            key={`leaf-${i}`}
            className="absolute"
            style={{
              left: `${(i * 10)}%`,
              top: `${(i * 8) % 100}%`,
              width: `${6 + (i % 4) * 3}px`,
              height: `${6 + (i % 4) * 3}px`,
              background: ['rgba(210, 105, 30, 0.7)', 'rgba(255, 140, 0, 0.7)', 'rgba(139, 69, 19, 0.7)', 'rgba(184, 92, 23, 0.7)'][i % 4],
              borderRadius: '50% 0%',
              animation: `leavesfall ${18 + i * 2}s linear infinite`,
              animationDelay: `${i * 1.8}s`,
              transform: `rotate(${i * 36}deg)`,
              opacity: 0.7
            }}
          />
        ))}
      </div>
    </>
  );
}
