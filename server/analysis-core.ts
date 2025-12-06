// Analysis Core - Fallback analytics generators for Deep Analysis system
// Generates System Health, Smart Analytics, Long-Term Forecasts, and Predictive Analytics
// Designed for <250ms execution with deterministic, heuristic-based calculations

import type { Vehicle, MaintenanceRecord, InsertSystemHealthScore, InsertPredictiveAnalytics, InsertMaintenanceForecast } from "@shared/schema";
import { VEHICLE_TYPE_PROFILES } from "./vehicle-fallback-data";

// ============================================================================
// SYSTEM HEALTH - iPhone Battery Health Style
// ============================================================================

export interface SystemHealthMetrics {
  overallHealthScore: number; // 0-100%
  degradationRate: number; // % per year
  confidence: number; // 0-100%
  recommendedServiceWindow: string;
  componentWeakness: Array<{
    system: string;
    weaknessLevel: "low" | "moderate" | "high";
    description: string;
  }>;
}

/**
 * Calculate System Health using iPhone Battery Health methodology
 * Factors: mileage, age, usage patterns, wear indicators, predictive maintenance status
 */
export function calculateSystemHealth(
  vehicle: Vehicle,
  maintenanceRecords: MaintenanceRecord[],
  currentDate: Date = new Date()
): SystemHealthMetrics {
  const profile = VEHICLE_TYPE_PROFILES[vehicle.vehicleType] || VEHICLE_TYPE_PROFILES.gas;
  const vehicleAge = currentDate.getFullYear() - vehicle.year;
  const currentMileage = vehicle.currentMileage || 0;

  // Base health score starts at 100% for new vehicles
  let baseHealth = 100;

  // Age degradation: -2% per year for gas, -1.5% for electric/hybrid
  const ageDegradation = vehicle.vehicleType === "electric" 
    ? vehicleAge * 1.5 
    : vehicleAge * 2;
  baseHealth -= ageDegradation;

  // Mileage degradation: Different rates for vehicle types
  const mileageDegradationRate = vehicle.vehicleType === "electric" 
    ? 0.0015  // EVs: 1.5% per 10k miles
    : vehicle.vehicleType === "hybrid" 
      ? 0.0018  // Hybrids: 1.8% per 10k miles
      : 0.002;  // Gas: 2% per 10k miles
  
  const mileageDegradation = (currentMileage / 10000) * (mileageDegradationRate * 100);
  baseHealth -= mileageDegradation;

  // Maintenance compliance bonus: +5% if well-maintained
  const maintenanceBonus = calculateMaintenanceCompliance(maintenanceRecords, currentMileage);
  baseHealth += maintenanceBonus;

  // Driving behavior adjustment (from vehicle.drivingBehavior if available)
  const behaviorModifier = calculateBehaviorModifier(vehicle.drivingBehavior);
  baseHealth += behaviorModifier;

  // Clamp to 0-100 range
  const finalHealth = Math.max(0, Math.min(100, baseHealth));

  // Calculate degradation rate (% per year)
  const degradationRate = vehicleAge > 0 
    ? ((100 - finalHealth) / vehicleAge) 
    : 0;

  // Identify weak components
  const componentWeakness = identifyWeakComponents(vehicle, currentMileage, maintenanceRecords);

  // Confidence level based on data availability
  const confidence = calculateConfidence(vehicle, maintenanceRecords);

  // Recommended service window
  const recommendedServiceWindow = determineServiceWindow(finalHealth, componentWeakness);

  return {
    overallHealthScore: Math.round(finalHealth),
    degradationRate: Math.round(degradationRate * 10) / 10,
    confidence: Math.round(confidence),
    recommendedServiceWindow,
    componentWeakness,
  };
}

function calculateMaintenanceCompliance(records: MaintenanceRecord[], currentMileage: number): number {
  if (records.length === 0) return -5; // Penalty for no records
  
  // Check if critical services are done
  const hasRecentOilChange = records.some(r => 
    r.category === "Engine" && 
    r.partName?.toLowerCase().includes("oil") &&
    (currentMileage - (r.mileage || 0)) < 7000
  );
  
  const hasRecentBrakeService = records.some(r => 
    r.category === "Brakes" && 
    (currentMileage - (r.mileage || 0)) < 45000
  );

  let bonus = 0;
  if (hasRecentOilChange) bonus += 3;
  if (hasRecentBrakeService) bonus += 2;
  if (records.length > 10) bonus += 2; // Well-documented history
  
  return bonus;
}

function calculateBehaviorModifier(drivingBehavior?: string | null): number {
  if (!drivingBehavior) return 0;
  
  switch (drivingBehavior.toLowerCase()) {
    case "gentle":
    case "conservative":
      return 3; // Bonus for gentle driving
    case "aggressive":
    case "sporty":
      return -4; // Penalty for aggressive driving
    case "moderate":
    case "normal":
    default:
      return 0;
  }
}

function identifyWeakComponents(
  vehicle: Vehicle,
  currentMileage: number,
  maintenanceRecords: MaintenanceRecord[]
): Array<{ system: string; weaknessLevel: "low" | "moderate" | "high"; description: string }> {
  const weaknesses: Array<{ system: string; weaknessLevel: "low" | "moderate" | "high"; description: string }> = [];
  const vehicleAge = new Date().getFullYear() - vehicle.year;

  // Age-based weaknesses
  if (vehicleAge > 10) {
    weaknesses.push({
      system: "Electrical",
      weaknessLevel: "moderate",
      description: "Older vehicles prone to electrical component wear",
    });
  }

  // Mileage-based weaknesses
  if (currentMileage > 100000) {
    weaknesses.push({
      system: "Transmission",
      weaknessLevel: "moderate",
      description: "High mileage increases transmission wear risk",
    });
  }

  if (currentMileage > 150000) {
    weaknesses.push({
      system: "Suspension",
      weaknessLevel: "high",
      description: "Suspension components typically degrade after 150k miles",
    });
  }

  // Check for overdue services
  const lastOilChange = maintenanceRecords
    .filter(r => r.category === "Engine" && r.partName?.toLowerCase().includes("oil"))
    .sort((a, b) => (b.mileage || 0) - (a.mileage || 0))[0];
  
  if (lastOilChange && currentMileage - (lastOilChange.mileage || 0) > 7000) {
    weaknesses.push({
      system: "Engine",
      weaknessLevel: "high",
      description: "Oil change overdue - engine wear accelerating",
    });
  }

  return weaknesses;
}

function calculateConfidence(vehicle: Vehicle, maintenanceRecords: MaintenanceRecord[]): number {
  let confidence = 70; // Base confidence

  // More maintenance records = higher confidence
  if (maintenanceRecords.length > 20) confidence += 15;
  else if (maintenanceRecords.length > 10) confidence += 10;
  else if (maintenanceRecords.length > 5) confidence += 5;

  // Complete vehicle data = higher confidence
  if (vehicle.vin) confidence += 5;
  if (vehicle.currentMileage && vehicle.currentMileage > 0) confidence += 5;
  if (vehicle.drivingBehavior) confidence += 5;

  return Math.min(100, confidence);
}

function determineServiceWindow(health: number, weaknesses: Array<any>): string {
  if (health < 70 || weaknesses.some(w => w.weaknessLevel === "high")) {
    return "Within 2 weeks";
  } else if (health < 80 || weaknesses.some(w => w.weaknessLevel === "moderate")) {
    return "Within 1 month";
  } else if (health < 90) {
    return "Within 3 months";
  } else {
    return "Within 6 months";
  }
}

// ============================================================================
// SYSTEM HEALTH SCORES GENERATION
// ============================================================================

export function generateSystemHealthScores(
  vehicle: Vehicle,
  maintenanceRecords: MaintenanceRecord[]
): Omit<InsertSystemHealthScore, "userId">[] {
  const profile = VEHICLE_TYPE_PROFILES[vehicle.vehicleType] || VEHICLE_TYPE_PROFILES.gas;
  const vehicleAge = new Date().getFullYear() - vehicle.year;
  const currentMileage = vehicle.currentMileage || 0;

  // Real System Health Formula:
  // SystemHealthScore = urgencyTierScore * 0.4 + maintenanceHistoryScore * 0.2 + predictionWindowScore * 0.2 + seasonalImpactScore * 0.2
  
  // Define the 5 critical subsystems
  const systems = ["Engine", "Tires", "Brakes", "Battery", "Fluids"] as const;

  return systems.map((systemName) => {
    // 1. URGENCY TIER SCORE (0-100): Based on mileage since last service
    const systemRecords = maintenanceRecords.filter(r => 
      r.category.toLowerCase() === systemName.toLowerCase() ||
      (systemName === "Battery" && r.partName?.toLowerCase().includes("battery")) ||
      (systemName === "Fluids" && (r.partName?.toLowerCase().includes("oil") || r.partName?.toLowerCase().includes("fluid") || r.partName?.toLowerCase().includes("coolant")))
    );
    
    const lastServiceMileage = systemRecords.length > 0 
      ? Math.max(...systemRecords.map(r => r.mileage || 0))
      : 0;
    
    const mileageSinceService = currentMileage - lastServiceMileage;
    const serviceInterval = {
      "Engine": 5000,
      "Tires": 7500,
      "Brakes": 30000,
      "Battery": 36000,
      "Fluids": 5000,
    }[systemName];
    
    const urgencyRatio = mileageSinceService / serviceInterval;
    const urgencyTierScore = Math.min(100, urgencyRatio * 100);

    // 2. MAINTENANCE HISTORY SCORE (0-100): Compliance with service records
    let maintenanceHistoryScore = 50; // Base
    if (systemRecords.length > 5) maintenanceHistoryScore = 95;
    else if (systemRecords.length > 3) maintenanceHistoryScore = 85;
    else if (systemRecords.length > 1) maintenanceHistoryScore = 75;
    else if (systemRecords.length === 1) maintenanceHistoryScore = 60;
    else maintenanceHistoryScore = 30; // No records

    // 3. PREDICTION WINDOW SCORE (0-100): Time-based wear prediction
    const monthsSinceService = systemRecords.length > 0
      ? (Date.now() - new Date(systemRecords[systemRecords.length - 1].date).getTime()) / (1000 * 60 * 60 * 24 * 30)
      : (vehicleAge * 12);
    
    const predictionWindowScore = Math.min(100, (monthsSinceService / 12) * 100);

    // 4. SEASONAL IMPACT SCORE (0-100): Age and seasonal factors
    const ageFactor = vehicleAge > 0 ? Math.min(100, vehicleAge * 10) : 0;
    const seasonalImpactScore = ageFactor;

    // CALCULATE FINAL HEALTH SCORE
    const healthScore = 
      (urgencyTierScore * 0.4) +
      (maintenanceHistoryScore * 0.2) +
      (predictionWindowScore * 0.2) +
      (seasonalImpactScore * 0.2);

    const finalScore = Math.max(0, Math.min(100, 100 - healthScore));

    // Generate issues and recommendations
    const issues: any[] = [];
    const recommendations: string[] = [];

    if (finalScore < 70) {
      issues.push({ severity: "high", description: `${systemName} health below optimal` });
      recommendations.push(`Schedule ${systemName.toLowerCase()} inspection immediately`);
    } else if (finalScore < 85) {
      issues.push({ severity: "moderate", description: `${systemName} showing signs of wear` });
      recommendations.push(`Monitor ${systemName.toLowerCase()} and schedule service soon`);
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Refresh weekly

    return {
      vehicleId: vehicle.id,
      systemName,
      healthScore: Math.round(finalScore),
      baseline: 85,
      issues: issues.length > 0 ? issues : null,
      recommendations: recommendations.length > 0 ? recommendations : null,
      lastAssessedAt: new Date(),
      expiresAt,
    };
  });
}

// ============================================================================
// SMART ANALYTICS - Anomaly Detection & Efficiency Trends
// ============================================================================

export function generateSmartAnalytics(
  vehicle: Vehicle,
  maintenanceRecords: MaintenanceRecord[]
): Omit<InsertPredictiveAnalytics, "userId"> {
  const profile = VEHICLE_TYPE_PROFILES[vehicle.vehicleType] || VEHICLE_TYPE_PROFILES.gas;
  const currentMileage = vehicle.currentMileage || 0;
  const vehicleAge = new Date().getFullYear() - vehicle.year;

  // Driving behavior analysis
  const drivingBehaviorAnalysis = analyzeDrivingBehavior(vehicle, maintenanceRecords);

  // Wear patterns
  const wearPatterns = analyzeWearPatterns(vehicle, maintenanceRecords, currentMileage);

  // Fuel efficiency trends (or energy efficiency for EVs)
  const fuelEfficiencyTrends = analyzeFuelEfficiency(vehicle, vehicleAge, currentMileage);

  // Known weak points for this vehicle type/age
  const knownWeakPoints = identifyKnownWeakPoints(vehicle, currentMileage);

  // Anomaly detection
  const anomaliesDetected = generateAnomalies(vehicle);

  // Recommended actions
  const recommendedActions = generateRecommendedActions(vehicle, maintenanceRecords, anomaliesDetected);

  // Summary insight
  const summaryInsight = generateSummaryInsight(vehicle, anomaliesDetected.length);

  // Performance flags
  const performanceFlags = identifyPerformanceFlags(vehicle, maintenanceRecords);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // Refresh weekly

  return {
    vehicleId: vehicle.id,
    drivingBehaviorAnalysis,
    wearPatterns,
    fuelEfficiencyTrends,
    knownWeakPoints: knownWeakPoints.length > 0 ? knownWeakPoints : null,
    anomaliesDetected: anomaliesDetected.length > 0 ? anomaliesDetected : null,
    recommendedActions: recommendedActions.length > 0 ? recommendedActions : null,
    summaryInsight,
    performanceFlags: Object.keys(performanceFlags).length > 0 ? performanceFlags : null,
    expiresAt,
  };
}

function analyzeDrivingBehavior(vehicle: Vehicle, maintenanceRecords: MaintenanceRecord[]): string {
  const avgServiceInterval = calculateAverageServiceInterval(maintenanceRecords);
  const behavior = vehicle.drivingBehavior || "moderate";

  if (avgServiceInterval < 4000) {
    return `Frequent servicing pattern suggests ${behavior} driving with short trips or city driving`;
  } else if (avgServiceInterval > 7000) {
    return `Extended service intervals indicate highway-focused ${behavior} driving`;
  } else {
    return `Balanced service intervals consistent with ${behavior} mixed driving conditions`;
  }
}

function analyzeWearPatterns(vehicle: Vehicle, maintenanceRecords: MaintenanceRecord[], currentMileage: number): string {
  const brakeServices = maintenanceRecords.filter(r => r.category === "Brakes").length;
  const tireServices = maintenanceRecords.filter(r => r.category === "Tires").length;

  if (brakeServices > 2 && currentMileage < 80000) {
    return "Elevated brake wear indicates frequent stop-and-go driving or aggressive braking";
  } else if (tireServices > 3 && currentMileage < 60000) {
    return "Higher tire wear suggests aggressive cornering or improper tire pressure";
  } else {
    return "Normal wear patterns consistent with typical vehicle usage";
  }
}

function analyzeFuelEfficiency(vehicle: Vehicle, vehicleAge: number, currentMileage: number): string {
  const profile = VEHICLE_TYPE_PROFILES[vehicle.vehicleType] || VEHICLE_TYPE_PROFILES.gas;

  if (vehicle.vehicleType === "electric") {
    if (vehicleAge > 5) {
      return "Battery capacity degradation typical for age - expect 10-15% range reduction";
    } else {
      return "Battery efficiency remains optimal for vehicle age";
    }
  } else {
    if (currentMileage > 100000) {
      return `Expected MPG ~${profile.avgMpg - 3} (slight decrease from baseline ${profile.avgMpg} MPG due to age)`;
    } else {
      return `Expected MPG ~${profile.avgMpg} maintaining baseline efficiency`;
    }
  }
}

function identifyKnownWeakPoints(vehicle: Vehicle, currentMileage: number): string[] {
  const profile = VEHICLE_TYPE_PROFILES[vehicle.vehicleType] || VEHICLE_TYPE_PROFILES.gas;
  const weakPoints: string[] = [...profile.commonIssues];

  // Add mileage-based weak points
  if (currentMileage > 100000) {
    weakPoints.push("Timing belt/chain wear (if not replaced)");
    weakPoints.push("Water pump potential failure");
  }
  if (currentMileage > 150000) {
    weakPoints.push("Alternator bearing wear");
    weakPoints.push("Suspension bushings degradation");
  }

  return weakPoints.slice(0, 5); // Limit to top 5
}

function generateAnomalies(vehicle: Vehicle): string[] {
  const anomalies = new Set<string>();

  const age = new Date().getFullYear() - vehicle.year;
  const mileage = vehicle.currentMileage ?? 0;

  if (mileage > 150000) anomalies.add("High mileage wear");
  if (mileage > 180000) anomalies.add("Engine wear risk");
  if (mileage > 200000) anomalies.add("Critical engine inspection needed");

  if (age > 10) anomalies.add("Age-related component wear");
  if (age > 15) anomalies.add("High-risk aging components");

  if (vehicle.lastServiceMileage && mileage - vehicle.lastServiceMileage > 7000)
    anomalies.add("Overdue oil change");

  if (mileage > 50000 && mileage % 25000 < 5000)
    anomalies.add("Tire wear inspection needed");

  return Array.from(anomalies);
}

function generateRecommendedActions(
  vehicle: Vehicle,
  maintenanceRecords: MaintenanceRecord[],
  anomalies: string[]
): string[] {
  const actions: string[] = [];
  const currentMileage = vehicle.currentMileage || 0;

  // Critical service recommendations
  if (anomalies.some(a => a.includes("Critical") || a.includes("Engine wear"))) {
    actions.push("Schedule comprehensive inspection immediately");
  }

  // Preventive recommendations
  if (currentMileage > 100000 && !maintenanceRecords.some(r => r.partName?.toLowerCase().includes("timing"))) {
    actions.push("Verify timing belt/chain condition");
  }

  if (!maintenanceRecords.some(r => r.category === "Cooling" && (currentMileage - (r.mileage || 0)) < 50000)) {
    actions.push("Consider coolant system flush");
  }

  // Efficiency recommendations
  if (vehicle.vehicleType === "gas" && currentMileage > 30000) {
    actions.push("Replace air filter for optimal fuel efficiency");
  }

  return actions.slice(0, 5); // Limit to top 5
}

function generateSummaryInsight(vehicle: Vehicle, anomalyCount: number): string {
  const healthMetrics = calculateSystemHealth(vehicle, []);
  const health = healthMetrics.overallHealthScore;

  if (health >= 90 && anomalyCount === 0) {
    return `${vehicle.year} ${vehicle.make} ${vehicle.model} in excellent condition with no major concerns`;
  } else if (health >= 75 && anomalyCount <= 1) {
    return `${vehicle.year} ${vehicle.make} ${vehicle.model} in good condition with routine maintenance recommended`;
  } else if (health >= 60) {
    return `${vehicle.year} ${vehicle.make} ${vehicle.model} showing wear - prioritize upcoming services`;
  } else {
    return `${vehicle.year} ${vehicle.make} ${vehicle.model} requires immediate attention for optimal performance`;
  }
}

function identifyPerformanceFlags(vehicle: Vehicle, maintenanceRecords: MaintenanceRecord[]): any {
  const flags: any = {};
  const currentMileage = vehicle.currentMileage || 0;

  // Engine performance flags
  if (!maintenanceRecords.some(r => r.partName?.toLowerCase().includes("spark plug"))) {
    if (currentMileage > 30000) {
      flags.engine_efficiency = "Spark plugs may affect performance";
    }
  }

  // Transmission flags
  if (vehicle.vehicleType !== "electric") {
    if (!maintenanceRecords.some(r => r.category === "Transmission")) {
      if (currentMileage > 60000) {
        flags.transmission_health = "Transmission fluid service overdue";
      }
    }
  }

  return flags;
}

function calculateAverageServiceInterval(maintenanceRecords: MaintenanceRecord[]): number {
  if (maintenanceRecords.length < 2) return 5000; // Default

  const sorted = [...maintenanceRecords].sort((a, b) => (a.mileage || 0) - (b.mileage || 0));
  const intervals: number[] = [];

  for (let i = 1; i < sorted.length; i++) {
    const interval = (sorted[i].mileage || 0) - (sorted[i - 1].mileage || 0);
    if (interval > 0 && interval < 20000) { // Filter out unrealistic intervals
      intervals.push(interval);
    }
  }

  if (intervals.length === 0) return 5000;
  return intervals.reduce((a, b) => a + b, 0) / intervals.length;
}

// ============================================================================
// LONG-TERM FORECASTS - 30k Mile Projections
// ============================================================================

export function generateLongTermForecasts(
  vehicle: Vehicle,
  maintenanceRecords: MaintenanceRecord[]
): Omit<InsertMaintenanceForecast, "userId">[] {
  const profile = VEHICLE_TYPE_PROFILES[vehicle.vehicleType] || VEHICLE_TYPE_PROFILES.gas;
  const currentMileage = vehicle.currentMileage || 0;
  const targetMileage = currentMileage + 30000; // 30k mile forecast

  const forecasts: Omit<InsertMaintenanceForecast, "userId">[] = [];

  // Project all maintenance intervals up to 30k miles
  profile.maintenanceIntervals.forEach((interval) => {
    const mileageInterval = interval.mileageInterval || 10000;
    
    // Find next occurrence of this service
    let nextServiceMileage = currentMileage;
    while (nextServiceMileage < targetMileage) {
      nextServiceMileage = Math.ceil(currentMileage / mileageInterval) * mileageInterval;
      if (nextServiceMileage <= currentMileage) {
        nextServiceMileage += mileageInterval;
      }
      
      if (nextServiceMileage <= targetMileage) {
        const milesAway = nextServiceMileage - currentMileage;
        const estimatedDays = Math.round(milesAway / 40); // Assume 40 miles/day average
        
        forecasts.push({
          vehicleId: vehicle.id,
          serviceName: interval.serviceName,
          forecastMileage: nextServiceMileage,
          timing: `${milesAway.toLocaleString()} miles / ~${estimatedDays} days`,
          severity: interval.priority === "critical" ? "critical" : interval.priority === "high" ? "moderate" : "low",
          estimatedCostCents: Math.round((interval.estimatedCost.min + interval.estimatedCost.max) / 2 * 100),
          isOemInterval: 1,
          forecastPeriod: "30000_miles",
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        });
      }
      
      break; // Only add one instance per interval type
    }
  });

  // Sort by mileage (closest first)
  return forecasts.sort((a, b) => a.forecastMileage - b.forecastMileage);
}

// ============================================================================
// RESALE VALUE ESTIMATION
// ============================================================================

export interface ResaleValueContext {
  baseMsrp?: number;
  ageYears: number;
  mileage: number;
  segment?: "sedan" | "suv" | "truck" | "coupe" | "hatchback";
  condition?: "excellent" | "good" | "fair" | "poor";
}

/**
 * Estimate private-party resale value based on age, mileage, and condition
 * Uses industry-standard depreciation curves
 */
export function estimateResaleValue(
  vehicle: Vehicle,
  currentDate: Date = new Date()
): number {
  const ageYears = currentDate.getFullYear() - vehicle.year;
  const mileage = vehicle.currentMileage || 0;
  
  // Baseline MSRP estimation (conservative baseline, can be enhanced with make/model data)
  // Using vehicle type to estimate: SUV ~$40k, sedan ~$30k, truck ~$35k
  let baseMsrp = 30000;
  if (vehicle.vehicleType === "suv" || vehicle.vehicleType === "electric") baseMsrp = 40000;
  else if (vehicle.vehicleType === "truck") baseMsrp = 35000;
  
  // 1. Base depreciation curve by age (~12% per year)
  const ageFactor = Math.max(0.1, 1 - ageYears * 0.12);
  
  // 2. Mileage penalty (assume 12k miles/year is "normal")
  const expectedMiles = Math.max(ageYears * 12000, 1);
  const mileageRatio = mileage / expectedMiles;
  const mileageFactor = mileageRatio <= 1
    ? 1 + (1 - mileageRatio) * 0.05  // Bonus for low mileage
    : 1 - (mileageRatio - 1) * 0.08; // Penalty for high mileage
  
  // 3. Condition adjustment (good is baseline 1.0)
  const conditionMap: Record<string, number> = {
    excellent: 1.05,
    good: 1.0,
    fair: 0.9,
    poor: 0.8,
  };
  const conditionFactor = conditionMap[vehicle.condition || "good"] || 1.0;
  
  // Calculate resale value
  const estimatedValue = baseMsrp * ageFactor * mileageFactor * conditionFactor;
  
  // Never below 10% of MSRP
  return Math.max(estimatedValue, baseMsrp * 0.1);
}
