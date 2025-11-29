// PHASE 3: User Profile Learning Engine
// Tracks user driving patterns and preferences for personalization
// Reference: EVOSYNC_AI_INTELLIGENCE_ANALYSIS.md - Problem 2

export interface UserDrivingProfile {
  userId: string;
  avgMonthlyMiles: number;
  drivingStyle: "aggressive" | "normal" | "gentle";
  primaryEnvironment: "city" | "highway" | "mixed";
  climateProfile: "cold_snow" | "hot_dry" | "hot_humid" | "mild";
  cityVsHighwayRatio: number; // 0-1, where 1 = 100% city
  maintenanceStyle: "proactive" | "balanced" | "reactive";
  costSensitivity: "budget" | "moderate" | "premium";
  lastUpdated: Date;
}

/**
 * Generate or update user profile from vehicle data and usage patterns
 */
export function updateUserProfile(
  existingProfile: UserDrivingProfile | undefined,
  updates: Partial<UserDrivingProfile>,
  userId: string
): UserDrivingProfile {
  const baseProfile: UserDrivingProfile = existingProfile || {
    userId,
    avgMonthlyMiles: 1200, // default fallback
    drivingStyle: "normal",
    primaryEnvironment: "mixed",
    climateProfile: "mild",
    cityVsHighwayRatio: 0.5,
    maintenanceStyle: "balanced",
    costSensitivity: "moderate",
    lastUpdated: new Date(),
  };

  return {
    ...baseProfile,
    ...updates,
    userId, // ensure userId is never changed
    lastUpdated: new Date(),
  };
}

/**
 * Infer maintenance style from actual user behavior
 * Proactive: does service early, multiple times per year
 * Balanced: follows OEM intervals
 * Reactive: delays service until warnings/problems
 */
export function inferMaintenanceStyle(
  maintenanceCount: number,
  yearsOwned: number,
  avgMileageSinceService: number,
  recommendedInterval: number
): "proactive" | "balanced" | "reactive" {
  // Expected services per year: currentMileage / intervalMiles
  const expectedPerYear = (12000 / recommendedInterval) * 1; // ~1x per year baseline
  const actualPerYear = maintenanceCount / Math.max(1, yearsOwned);

  if (actualPerYear > expectedPerYear * 1.2) return "proactive";
  if (avgMileageSinceService > recommendedInterval * 1.2)
    return "reactive";
  return "balanced";
}

/**
 * Estimate cost sensitivity based on service choices
 * Premium: uses dealer services, OEM parts
 * Moderate: mixes dealer/local, uses quality aftermarket
 * Budget: seeks cheapest options, uses third-party repairs
 */
export function inferCostSensitivity(
  avgServiceCost: number,
  avgPartsCost: number,
  usesDealer: boolean
): "budget" | "moderate" | "premium" {
  // Higher costs + dealer preference = premium
  if (avgServiceCost > 300 || usesDealer) return "premium";
  if (avgServiceCost < 100) return "budget";
  return "moderate";
}

/**
 * Calculate city vs highway ratio from driving environment selection
 */
export function inferEnvironmentRatio(
  drivingEnvironment: string | undefined
): number {
  const ratios: Record<string, number> = {
    city: 0.8,
    highway: 0.2,
    mixed: 0.5,
  };
  return ratios[drivingEnvironment || "mixed"] || 0.5;
}
