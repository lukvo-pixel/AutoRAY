// PHASE 1: Data-Driven Risk Scoring Engine
// Replaces fabricated Math.min(95, 35 + index * 8) with real signal-based scoring
// Reference: EVOSYNC_AI_INTELLIGENCE_ANALYSIS.md - Problem 1

import { Vehicle, MaintenanceRecord } from "@shared/schema";

export interface RiskScoreResult {
  failureRiskPercent: number;
  confidenceLevel: "high" | "medium" | "low";
  riskFactors: Array<{ factor: string; contribution: number }>;
  riskExplanation: string; // Top 2-4 factors explaining why
}

/**
 * Calculate data-driven failure risk percentage based on real signals
 * @param service Service/component being evaluated
 * @param vehicle Vehicle data
 * @param lastServiceMileage Last service mileage for this component
 * @param lastServiceDate Last service date for this component
 * @param drivingStyle "aggressive" | "normal" | "gentle"
 * @param environment "city" | "highway" | "mixed"
 * @param climate "cold_snow" | "hot_dry" | "hot_humid" | "mild"
 */
export function calculateRiskScore(
  service: {
    intervalMiles: number;
    intervalMonths: number;
    serviceName: string;
  },
  vehicle: Vehicle,
  lastServiceMileage: number | undefined,
  lastServiceDate: string | undefined,
  drivingStyle: string = "normal",
  environment: string = "mixed",
  climate: string = "mild"
): RiskScoreResult {
  const factors: Array<{ factor: string; contribution: number }> = [];
  let baselineRisk = 0;

  // SIGNAL 1: Mileage-based wear (highest weight)
  const milesSinceService = lastServiceMileage
    ? Math.max(0, vehicle.currentMileage - lastServiceMileage)
    : vehicle.currentMileage;
  const mileageWearRatio = milesSinceService / service.intervalMiles;
  const mileageRisk = Math.min(85, mileageWearRatio * 100); // Cap at 85%
  factors.push({ factor: "mileage_wear", contribution: mileageRisk });
  baselineRisk += mileageRisk * 0.4; // 40% weight

  // SIGNAL 2: Time-based degradation
  let timeDays = 0;
  if (lastServiceDate) {
    const lastDate = new Date(lastServiceDate);
    const now = new Date();
    timeDays = Math.floor(
      (now.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
    );
  }
  const timeWearRatio = timeDays / (service.intervalMonths * 30);
  const timeRisk = Math.min(70, timeWearRatio * 100); // Cap at 70%
  factors.push({ factor: "time_degradation", contribution: timeRisk });
  baselineRisk += timeRisk * 0.2; // 20% weight

  // SIGNAL 3: Driving style multiplier
  const drivingMultipliers: Record<string, number> = {
    aggressive: 1.3,
    normal: 1.0,
    gentle: 0.7,
  };
  const drivingMultiplier = drivingMultipliers[drivingStyle] || 1.0;
  const drivingRiskAdjust = (drivingMultiplier - 1) * 25; // -7.5 to +7.5
  factors.push({ factor: "driving_style", contribution: drivingRiskAdjust });
  baselineRisk += drivingRiskAdjust * 0.15; // 15% weight

  // SIGNAL 4: Environment stress
  const envMultipliers: Record<string, number> = {
    city: 1.15, // More frequent starts, stops, braking
    highway: 0.9, // Easier on components
    mixed: 1.0,
  };
  const envMultiplier = envMultipliers[environment] || 1.0;
  const envRiskAdjust = (envMultiplier - 1) * 20;
  factors.push({ factor: "environment_stress", contribution: envRiskAdjust });
  baselineRisk += envRiskAdjust * 0.1; // 10% weight

  // SIGNAL 5: Climate impact
  const climateMultipliers: Record<string, number> = {
    cold_snow: 1.2, // Salt, condensation
    hot_dry: 1.15, // Thermal stress
    hot_humid: 1.15, // Corrosion
    mild: 1.0,
  };
  const climateMultiplier = climateMultipliers[climate] || 1.0;
  const climateRiskAdjust = (climateMultiplier - 1) * 15;
  factors.push({ factor: "climate_impact", contribution: climateRiskAdjust });
  baselineRisk += climateRiskAdjust * 0.1; // 10% weight

  // SIGNAL 6: Vehicle age (components wear faster as car ages)
  const vehicleAge = new Date().getFullYear() - vehicle.year;
  const ageRisk = Math.min(25, vehicleAge * 2);
  factors.push({ factor: "vehicle_age", contribution: ageRisk });
  baselineRisk += ageRisk * 0.05; // 5% weight

  // Calculate final risk score (0-100%)
  const finalRisk = Math.max(0, Math.min(100, baselineRisk));

  // Determine confidence level based on data availability
  let confidenceLevel: "high" | "medium" | "low" = "medium";
  if (lastServiceMileage && lastServiceDate && vehicleAge >= 2) {
    confidenceLevel = "high";
  } else if (!lastServiceMileage || !lastServiceDate) {
    confidenceLevel = "low";
  }

  // Sort factors by contribution and pick top 2-4 for explanation
  const topFactors = factors
    .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))
    .slice(0, 4);

  const explanations: string[] = [];
  topFactors.forEach((f) => {
    if (Math.abs(f.contribution) > 1) {
      // Only include if > 1% contribution
      if (f.factor === "mileage_wear") {
        explanations.push(`${mileageWearRatio.toFixed(1)}x normal mileage`);
      } else if (f.factor === "time_degradation") {
        explanations.push(`${timeDays} days since last service`);
      } else if (f.factor === "driving_style") {
        explanations.push(`${drivingStyle} driving style`);
      } else if (f.factor === "environment_stress") {
        explanations.push(`${environment} environment`);
      } else if (f.factor === "climate_impact") {
        explanations.push(`${climate} climate`);
      } else if (f.factor === "vehicle_age") {
        explanations.push(`${vehicleAge}-year-old vehicle`);
      }
    }
  });

  const riskExplanation =
    confidenceLevel === "low"
      ? "Low confidence: insufficient service history data"
      : `Risk driven by: ${explanations.slice(0, 3).join(", ")}`;

  return {
    failureRiskPercent: Math.round(finalRisk),
    confidenceLevel,
    riskFactors: topFactors,
    riskExplanation,
  };
}

/**
 * Helper: Estimate what the risk WOULD BE if no maintenance was done
 * Used for showing progression if user defers service
 */
export function projectRiskAtMileage(
  currentRisk: number,
  projectedMileage: number,
  currentMileage: number,
  intervalMiles: number
): number {
  const mileageGap = projectedMileage - currentMileage;
  const riskIncrease = (mileageGap / intervalMiles) * 20; // 20% risk per full interval
  return Math.min(100, currentRisk + riskIncrease);
}
