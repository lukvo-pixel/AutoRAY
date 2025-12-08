// PHASE 2: Real Mileage Trending Engine
// Replaces hardcoded 1,200 miles/month with actual user driving patterns
// Reference: EVOSYNC_AI_INTELLIGENCE_ANALYSIS.md - Problem 4
// L4 Enhancement: Direct mileageLogs table support for more accurate trends

import { MileageLog } from "@shared/schema";

export interface MileageTrend {
  avgMonthlyMiles: number;
  trend: "increasing" | "stable" | "decreasing";
  monthsOfData: number;
  confidence: "high" | "medium" | "low";
  lastMileageUpdate: Date | null;
}

/**
 * Estimate monthly mileage from maintenance history
 * Input: array of { mileage, date } records sorted by date
 * Output: { avgMonthlyMiles, trend, monthsOfData, confidence }
 */
export function estimateMonthlyMileage(
  maintenanceHistory: Array<{ mileage?: number; date: string }>,
  currentMileage: number,
  currentDate: Date = new Date()
): MileageTrend {
  // Filter records with valid mileage data and dates
  const validRecords = maintenanceHistory
    .filter((r) => r.mileage && r.mileage > 0 && r.date)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((r) => ({
      mileage: r.mileage!,
      date: new Date(r.date),
    }));

  // If less than 2 records, can't calculate trend - use default
  if (validRecords.length < 2) {
    return {
      avgMonthlyMiles: 1200, // fallback default
      trend: "stable",
      monthsOfData: 0,
      confidence: "low",
      lastMileageUpdate: validRecords[validRecords.length - 1]?.date || null,
    };
  }

  // Calculate average across entire history
  const firstRecord = validRecords[0];
  const lastRecord = validRecords[validRecords.length - 1];
  const totalMileageDiff = lastRecord.mileage - firstRecord.mileage;
  const totalTimeDays =
    (lastRecord.date.getTime() - firstRecord.date.getTime()) / (1000 * 60 * 60 * 24);
  const totalTimeMonths = totalTimeDays / 30.44; // Average days per month

  const avgMonthlyMiles =
    totalTimeMonths > 0
      ? Math.round(totalMileageDiff / totalTimeMonths)
      : 1200;

  // Determine trend: compare recent period to earlier period
  const recentStart = Math.max(
    0,
    validRecords.length - Math.ceil(validRecords.length / 2)
  );
  const recentRecords = validRecords.slice(recentStart);
  const olderRecords = validRecords.slice(0, recentStart);

  let trend: "increasing" | "stable" | "decreasing" = "stable";
  if (recentRecords.length > 1 && olderRecords.length > 1) {
    const recentAvg =
      (recentRecords[recentRecords.length - 1].mileage -
        recentRecords[0].mileage) /
      Math.max(1, (recentRecords[recentRecords.length - 1].date.getTime() - recentRecords[0].date.getTime()) / (1000 * 60 * 60 * 24 * 30.44));
    const olderAvg =
      (olderRecords[olderRecords.length - 1].mileage - olderRecords[0].mileage) /
      Math.max(1, (olderRecords[olderRecords.length - 1].date.getTime() - olderRecords[0].date.getTime()) / (1000 * 60 * 60 * 24 * 30.44));

    if (recentAvg > olderAvg * 1.15) trend = "increasing";
    else if (recentAvg < olderAvg * 0.85) trend = "decreasing";
  }

  // Confidence based on data recency and amount
  let confidence: "high" | "medium" | "low" = "low";
  const lastRecordAgeDays =
    (currentDate.getTime() - lastRecord.date.getTime()) /
    (1000 * 60 * 60 * 24);
  if (validRecords.length >= 12 && lastRecordAgeDays < 30) {
    confidence = "high";
  } else if (validRecords.length >= 6 && lastRecordAgeDays < 90) {
    confidence = "medium";
  }

  return {
    avgMonthlyMiles: Math.max(500, Math.min(3000, avgMonthlyMiles)), // Clamp to reasonable range
    trend,
    monthsOfData: Math.round(totalTimeMonths),
    confidence,
    lastMileageUpdate: lastRecord.date,
  };
}

/**
 * Estimate miles until next service based on actual driving trends
 */
export function estimateMilesToNextService(
  currentMileage: number,
  serviceIntervalMiles: number,
  mileageTrend: MileageTrend,
  lastServiceMileage: number | undefined
): {
  milesRemaining: number;
  daysRemaining: number;
  confidence: "high" | "medium" | "low";
} {
  const milesSinceService = lastServiceMileage
    ? Math.max(0, currentMileage - lastServiceMileage)
    : 0;
  const milesRemaining = Math.max(0, serviceIntervalMiles - milesSinceService);

  // Estimate days based on actual monthly mileage, not hardcoded 1,200
  const monthsRemaining = milesRemaining / Math.max(1, mileageTrend.avgMonthlyMiles);
  const daysRemaining = Math.round(monthsRemaining * 30.44);

  return {
    milesRemaining,
    daysRemaining,
    confidence: mileageTrend.confidence,
  };
}

/**
 * L4 Enhancement: Compute mileage trends directly from mileageLogs table
 * More accurate than maintenance-based estimation since logs are recorded more frequently
 */
export function computeTrendFromMileageLogs(
  logs: MileageLog[],
  currentDate: Date = new Date()
): MileageTrend {
  const validLogs = logs
    .filter((log) => log.mileage > 0 && log.createdAt)
    .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());

  if (validLogs.length < 2) {
    return {
      avgMonthlyMiles: 1200,
      trend: "stable",
      monthsOfData: 0,
      confidence: "low",
      lastMileageUpdate: validLogs[validLogs.length - 1]?.createdAt || null,
    };
  }

  const firstLog = validLogs[0];
  const lastLog = validLogs[validLogs.length - 1];
  const totalMileageDiff = lastLog.mileage - firstLog.mileage;
  const totalTimeDays =
    (new Date(lastLog.createdAt!).getTime() - new Date(firstLog.createdAt!).getTime()) / (1000 * 60 * 60 * 24);
  const totalTimeMonths = totalTimeDays / 30.44;

  const avgMonthlyMiles =
    totalTimeMonths > 0.5
      ? Math.round(totalMileageDiff / totalTimeMonths)
      : 1200;

  let trend: "increasing" | "stable" | "decreasing" = "stable";
  if (validLogs.length >= 4) {
    const midpoint = Math.floor(validLogs.length / 2);
    const recentLogs = validLogs.slice(midpoint);
    const olderLogs = validLogs.slice(0, midpoint);

    if (recentLogs.length >= 2 && olderLogs.length >= 2) {
      const recentMilesDiff = recentLogs[recentLogs.length - 1].mileage - recentLogs[0].mileage;
      const recentTimeDiff = (new Date(recentLogs[recentLogs.length - 1].createdAt!).getTime() - 
                              new Date(recentLogs[0].createdAt!).getTime()) / (1000 * 60 * 60 * 24 * 30.44);
      const recentRate = recentTimeDiff > 0.1 ? recentMilesDiff / recentTimeDiff : 0;

      const olderMilesDiff = olderLogs[olderLogs.length - 1].mileage - olderLogs[0].mileage;
      const olderTimeDiff = (new Date(olderLogs[olderLogs.length - 1].createdAt!).getTime() - 
                             new Date(olderLogs[0].createdAt!).getTime()) / (1000 * 60 * 60 * 24 * 30.44);
      const olderRate = olderTimeDiff > 0.1 ? olderMilesDiff / olderTimeDiff : 0;

      if (olderRate > 0) {
        if (recentRate > olderRate * 1.15) trend = "increasing";
        else if (recentRate < olderRate * 0.85) trend = "decreasing";
      }
    }
  }

  let confidence: "high" | "medium" | "low" = "low";
  const lastLogAgeDays =
    (currentDate.getTime() - new Date(lastLog.createdAt!).getTime()) / (1000 * 60 * 60 * 24);
  
  if (validLogs.length >= 12 && lastLogAgeDays < 14) {
    confidence = "high";
  } else if (validLogs.length >= 6 && lastLogAgeDays < 30) {
    confidence = "medium";
  } else if (validLogs.length >= 3 && lastLogAgeDays < 60) {
    confidence = "medium";
  }

  return {
    avgMonthlyMiles: Math.max(200, Math.min(5000, avgMonthlyMiles)),
    trend,
    monthsOfData: Math.round(totalTimeMonths),
    confidence,
    lastMileageUpdate: lastLog.createdAt,
  };
}

/**
 * Determine usage intensity category from monthly mileage
 */
export function getUsageIntensity(avgMonthlyMiles: number): "low" | "moderate" | "high" {
  if (avgMonthlyMiles < 500) return "low";
  if (avgMonthlyMiles <= 1200) return "moderate";
  return "high";
}

/**
 * Get complete mileage trend for a vehicle using mileage logs
 * Pass logs directly since storage access varies by caller
 */
export function getVehicleMileageTrendFromLogs(logs: MileageLog[]): MileageTrend {
  if (logs.length >= 2) {
    return computeTrendFromMileageLogs(logs);
  }
  
  return {
    avgMonthlyMiles: 1200,
    trend: "stable",
    monthsOfData: 0,
    confidence: "low",
    lastMileageUpdate: null,
  };
}
