// PHASE 2: Real Mileage Trending Engine
// Replaces hardcoded 1,200 miles/month with actual user driving patterns
// Reference: EVOSYNC_AI_INTELLIGENCE_ANALYSIS.md - Problem 4

import { MaintenanceRecord } from "@shared/schema";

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
