import { db } from "../db";
import { vehicles, maintenanceRecords, mileageLogs, vehicleInsights } from "@shared/schema";
import { eq, desc, and, gte } from "drizzle-orm";

function estimateMsrp(make: string, model: string, year: number): number {
  const baseByType: Record<string, number> = {
    sedan: 35000,
    suv: 45000,
    truck: 50000,
    coupe: 40000,
    hatchback: 30000,
    minivan: 38000,
    wagon: 35000,
    convertible: 45000,
  };
  const makePremium: Record<string, number> = {
    bmw: 15000,
    mercedes: 18000,
    audi: 14000,
    lexus: 12000,
    porsche: 40000,
    tesla: 25000,
    land: 20000,
    range: 25000,
    jaguar: 18000,
    cadillac: 12000,
    lincoln: 10000,
    acura: 8000,
    infiniti: 8000,
    volvo: 10000,
  };
  const lowerMake = make.toLowerCase();
  const lowerModel = model.toLowerCase();
  let base = 38000;
  for (const [type, price] of Object.entries(baseByType)) {
    if (lowerModel.includes(type)) {
      base = price;
      break;
    }
  }
  if (lowerModel.includes("suv") || lowerModel.includes("4x4") || lowerModel.includes("crossover")) {
    base = Math.max(base, 45000);
  }
  if (lowerModel.includes("truck") || lowerModel.includes("pickup")) {
    base = Math.max(base, 50000);
  }
  let premium = 0;
  for (const [brand, amt] of Object.entries(makePremium)) {
    if (lowerMake.includes(brand)) {
      premium = amt;
      break;
    }
  }
  const ageAdjustment = Math.max(0, (new Date().getFullYear() - year - 3)) * 500;
  return base + premium - ageAdjustment;
}

function computeResaleValue(make: string, model: string, year: number, mileage: number): number {
  const baseMsrp = estimateMsrp(make, model, year);
  const ageYears = new Date().getFullYear() - year;
  const mileagePenalty = Math.floor(mileage / 1000) * 50;
  const agePenalty = ageYears * 2000;
  const resale = baseMsrp - mileagePenalty - agePenalty;
  return Math.max(1000, Math.round(resale));
}

function computeMaintenanceRiskScore(milesSinceLastOilChange: number, hasOilRecord: boolean, vehicleCondition?: string): number {
  // If no oil change record exists, return moderate risk (not extreme)
  if (!hasOilRecord) {
    return 35; // "Unknown" - encourage adding records but don't alarm
  }
  let risk = 20;
  if (milesSinceLastOilChange > 8000) {
    risk = 70;
  } else if (milesSinceLastOilChange > 5000) {
    risk = 40;
  }
  
  // Apply condition adjustment
  let conditionAdjustment = 0;
  if (vehicleCondition === "Excellent") {
    conditionAdjustment = -5;
  } else if (vehicleCondition === "Good") {
    conditionAdjustment = 0;
  } else if (vehicleCondition === "Fair") {
    conditionAdjustment = 10;
  } else if (vehicleCondition === "Poor") {
    conditionAdjustment = 20;
  } else if (vehicleCondition === "Needs Repair") {
    conditionAdjustment = 30;
  }
  
  risk += conditionAdjustment;
  return Math.min(100, Math.max(0, risk));
}

function computeNextMaintenance(milesSinceLastOilChange: number, hasOilRecord: boolean): { type: string; miles: number | null } {
  if (!hasOilRecord) {
    return { type: "Oil Change", miles: null }; // Unknown - no baseline
  }
  const oilInterval = 7000;
  const milesUntilOil = Math.max(0, oilInterval - milesSinceLastOilChange);
  return { type: "Oil Change", miles: milesUntilOil };
}

function computeEfficiencyScore(mileage: number): number {
  if (mileage < 50000) return 85;
  if (mileage < 120000) return 75;
  return 65;
}

async function detectMileageAnomaly(vehicleId: string): Promise<boolean> {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const logs = await db
    .select()
    .from(mileageLogs)
    .where(and(eq(mileageLogs.vehicleId, vehicleId), gte(mileageLogs.createdAt, sevenDaysAgo)))
    .orderBy(desc(mileageLogs.createdAt));
  if (logs.length < 2) return false;
  for (let i = 0; i < logs.length - 1; i++) {
    const diff = Math.abs(logs[i].mileage - logs[i + 1].mileage);
    if (diff > 3000) return true;
  }
  return false;
}

function generateSummary(
  resaleValue: number,
  riskScore: number,
  efficiencyScore: number,
  anomalyFlag: boolean,
  nextMiles: number | null,
  hasOilRecord: boolean
): string {
  const parts: string[] = [];
  if (!hasOilRecord) {
    parts.push("Add maintenance records for accurate tracking");
  } else if (riskScore >= 70) {
    parts.push("Maintenance overdue");
  } else if (riskScore >= 40) {
    parts.push("Service due soon");
  } else {
    parts.push("Maintenance on track");
  }
  if (efficiencyScore >= 80) {
    parts.push("Excellent efficiency");
  } else if (efficiencyScore >= 70) {
    parts.push("Good efficiency");
  } else {
    parts.push("Efficiency declining");
  }
  if (anomalyFlag) {
    parts.push("Mileage anomaly detected");
  }
  parts.push(`Est. value $${resaleValue.toLocaleString()}`);
  if (nextMiles !== null && nextMiles > 0) {
    parts.push(`Next service in ${nextMiles.toLocaleString()} mi`);
  }
  return parts.join(". ") + ".";
}

export async function recalculateVehicleInsights(vehicleId: string): Promise<void> {
  const vehicle = await db
    .select()
    .from(vehicles)
    .where(eq(vehicles.id, vehicleId))
    .limit(1);
  if (!vehicle.length) return;
  const v = vehicle[0];
  const mileage = v.currentMileage ?? 0;
  const records = await db
    .select()
    .from(maintenanceRecords)
    .where(eq(maintenanceRecords.vehicleId, vehicleId))
    .orderBy(desc(maintenanceRecords.date));
  const oilChanges = records.filter(
    (r) =>
      r.category?.toLowerCase().includes("oil") ||
      r.serviceType?.toLowerCase().includes("oil") ||
      r.partName?.toLowerCase().includes("oil")
  );
  const hasOilRecord = oilChanges.length > 0 && oilChanges[0].mileage != null;
  const lastOilMileage = hasOilRecord ? oilChanges[0].mileage! : 0;
  const milesSinceOil = mileage - lastOilMileage;
  const resaleValue = computeResaleValue(v.make, v.model, v.year, mileage);
  const riskScore = computeMaintenanceRiskScore(milesSinceOil, hasOilRecord, v.condition || undefined);
  const { type: nextType, miles: nextMiles } = computeNextMaintenance(milesSinceOil, hasOilRecord);
  const efficiencyScore = computeEfficiencyScore(mileage);
  const anomalyFlag = await detectMileageAnomaly(vehicleId);
  const summary = generateSummary(resaleValue, riskScore, efficiencyScore, anomalyFlag, nextMiles, hasOilRecord);

  const existing = await db
    .select()
    .from(vehicleInsights)
    .where(eq(vehicleInsights.vehicleId, vehicleId))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(vehicleInsights)
      .set({
        resaleValue,
        maintenanceRiskScore: riskScore,
        nextMaintenanceType: nextType,
        nextMaintenanceMiles: nextMiles,
        efficiencyScore,
        anomalyFlag,
        summary,
        updatedAt: new Date(),
      })
      .where(eq(vehicleInsights.vehicleId, vehicleId));
  } else {
    await db.insert(vehicleInsights).values({
      vehicleId,
      resaleValue,
      maintenanceRiskScore: riskScore,
      nextMaintenanceType: nextType,
      nextMaintenanceMiles: nextMiles,
      efficiencyScore,
      anomalyFlag,
      summary,
    });
  }
}

export async function logMileage(vehicleId: string, mileage: number): Promise<void> {
  await db.insert(mileageLogs).values({ vehicleId, mileage });
}

export async function getVehicleInsights(vehicleId: string) {
  const rows = await db
    .select()
    .from(vehicleInsights)
    .where(eq(vehicleInsights.vehicleId, vehicleId))
    .limit(1);
  return rows.length > 0 ? rows[0] : null;
}
