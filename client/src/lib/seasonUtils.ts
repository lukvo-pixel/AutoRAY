export type Season = "winter" | "spring" | "summer" | "fall";

export interface SeasonalInfo {
  season: Season;
  month: number;
  monthName: string;
  seasonTip: string;
}

export function getSeasonFromDate(date: Date = new Date()): Season {
  const month = date.getMonth() + 1;
  
  if (month >= 3 && month <= 5) {
    return "spring";
  } else if (month >= 6 && month <= 8) {
    return "summer";
  } else if (month >= 9 && month <= 11) {
    return "fall";
  } else {
    return "winter";
  }
}

export function getSeasonalInfo(date: Date = new Date()): SeasonalInfo {
  const season = getSeasonFromDate(date);
  const month = date.getMonth() + 1;
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const monthName = monthNames[date.getMonth()];
  
  const seasonalTips: Record<Season, string> = {
    winter: "Cold temperatures can lower tire pressure. Check your tires regularly.",
    spring: "Season changes are a good time to check filters and fluids.",
    summer: "Heat stresses coolant systems. Monitor engine temperature.",
    fall: "Rain increases braking distance. Check brake pads and tire tread."
  };
  
  return {
    season,
    month,
    monthName,
    seasonTip: seasonalTips[season]
  };
}

export function getSeasonColors(season: Season): {
  primary: string;
  secondary: string;
  accent: string;
} {
  const colors = {
    winter: {
      primary: "rgba(135, 206, 250, 0.3)",
      secondary: "rgba(176, 224, 230, 0.2)",
      accent: "rgba(70, 130, 180, 0.4)"
    },
    spring: {
      primary: "rgba(144, 238, 144, 0.3)",
      secondary: "rgba(152, 251, 152, 0.2)",
      accent: "rgba(34, 139, 34, 0.4)"
    },
    summer: {
      primary: "rgba(255, 215, 0, 0.3)",
      secondary: "rgba(255, 165, 0, 0.2)",
      accent: "rgba(255, 140, 0, 0.4)"
    },
    fall: {
      primary: "rgba(255, 140, 0, 0.3)",
      secondary: "rgba(210, 105, 30, 0.2)",
      accent: "rgba(139, 69, 19, 0.4)"
    }
  };
  
  return colors[season];
}
