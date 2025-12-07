import { db } from "../db";
import { vehicles, maintenanceRecords, mileageLogs, vehicleInsights, vehicleConditionAnalysis } from "@shared/schema";
import { eq, desc, and, gte } from "drizzle-orm";

interface ParsedIssue {
  issue: string;
  category: string;
  severity: number;
}

interface ConditionAnalysisResult {
  rawNotes: string | null;
  parsedIssues: ParsedIssue[];
  severityScore: number;
  impactOnRisk: number;
  impactOnResale: number;
}

const ISSUE_KEYWORDS: Record<string, { keywords: string[]; severity: number }[]> = {
  ENGINE: [
    { keywords: ["knock", "misfire", "stall", "overheat", "overheating", "blown", "seized"], severity: 80 },
    { keywords: ["tick", "rattle", "rough idle", "hesitation", "loss of power"], severity: 60 },
    { keywords: ["noise", "vibration", "smoke"], severity: 50 },
  ],
  TRANSMISSION: [
    { keywords: ["slip", "slipping", "delay", "hard shift", "grinding", "won't shift", "stuck"], severity: 85 },
    { keywords: ["rough shift", "jerky", "clunk"], severity: 60 },
  ],
  BRAKES: [
    { keywords: ["screech", "grinding", "soft pedal", "spongy", "pulls", "no brakes", "brake failure"], severity: 70 },
    { keywords: ["squeak", "squealing", "pulsing", "vibration"], severity: 40 },
  ],
  SUSPENSION: [
    { keywords: ["vibration", "pulling", "clunk", "knocking", "bottoming out", "bouncy"], severity: 50 },
    { keywords: ["worn shocks", "worn struts", "alignment"], severity: 40 },
  ],
  BODY: [
    { keywords: ["rust", "corrosion", "frame damage", "structural"], severity: 50 },
    { keywords: ["dent", "scratch", "paint", "crack", "chips"], severity: 30 },
  ],
  ELECTRICAL: [
    { keywords: ["short", "fire", "melting", "burning smell"], severity: 70 },
    { keywords: ["battery", "alternator", "light flicker", "dead", "won't start"], severity: 55 },
    { keywords: ["fuse", "lights out", "sensor"], severity: 40 },
  ],
  COOLING: [
    { keywords: ["leak", "overheating", "radiator", "coolant"], severity: 60 },
    { keywords: ["thermostat", "fan"], severity: 45 },
  ],
  EXHAUST: [
    { keywords: ["leak", "loud", "catalytic converter", "muffler"], severity: 45 },
    { keywords: ["rattle", "drone"], severity: 30 },
  ],
};

function parseConditionNotes(notes: string | null | undefined): ParsedIssue[] {
  if (!notes || notes.trim() === "") return [];
  
  const lowerNotes = notes.toLowerCase();
  const foundIssues: ParsedIssue[] = [];
  
  for (const [category, severityGroups] of Object.entries(ISSUE_KEYWORDS)) {
    for (const { keywords, severity } of severityGroups) {
      for (const keyword of keywords) {
        if (lowerNotes.includes(keyword)) {
          const existingCategoryIssue = foundIssues.find(i => i.category === category && i.severity === severity);
          if (!existingCategoryIssue) {
            foundIssues.push({
              issue: keyword.charAt(0).toUpperCase() + keyword.slice(1),
              category,
              severity,
            });
          }
          break;
        }
      }
    }
  }
  
  return foundIssues;
}

function computeConditionSeverity(issues: ParsedIssue[]): number {
  if (issues.length === 0) return 0;
  const maxSeverity = Math.max(...issues.map(i => i.severity));
  const avgSeverity = issues.reduce((sum, i) => sum + i.severity, 0) / issues.length;
  return Math.round((maxSeverity * 0.7) + (avgSeverity * 0.3));
}

export async function analyzeVehicleConditionNotes(vehicleId: string): Promise<ConditionAnalysisResult> {
  const vehicle = await db
    .select()
    .from(vehicles)
    .where(eq(vehicles.id, vehicleId))
    .limit(1);
  
  if (!vehicle.length) {
    return { rawNotes: null, parsedIssues: [], severityScore: 0, impactOnRisk: 0, impactOnResale: 0 };
  }
  
  const rawNotes = vehicle[0].vehicleConditionNotes || null;
  const parsedIssues = parseConditionNotes(rawNotes);
  const severityScore = computeConditionSeverity(parsedIssues);
  const impactOnRisk = Math.round(severityScore / 3);
  const impactOnResale = -(severityScore * 40);
  
  const existing = await db
    .select()
    .from(vehicleConditionAnalysis)
    .where(eq(vehicleConditionAnalysis.vehicleId, vehicleId))
    .limit(1);
  
  if (existing.length > 0) {
    await db
      .update(vehicleConditionAnalysis)
      .set({
        rawNotes,
        parsedIssues,
        severityScore,
        impactOnRisk,
        impactOnResale,
        updatedAt: new Date(),
      })
      .where(eq(vehicleConditionAnalysis.vehicleId, vehicleId));
  } else {
    await db.insert(vehicleConditionAnalysis).values({
      vehicleId,
      rawNotes,
      parsedIssues,
      severityScore,
      impactOnRisk,
      impactOnResale,
    });
  }
  
  return { rawNotes, parsedIssues, severityScore, impactOnRisk, impactOnResale };
}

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
  
  let baseResaleValue = computeResaleValue(v.make, v.model, v.year, mileage);
  let baseRiskScore = computeMaintenanceRiskScore(milesSinceOil, hasOilRecord, v.condition || undefined);
  const { type: nextType, miles: nextMiles } = computeNextMaintenance(milesSinceOil, hasOilRecord);
  const efficiencyScore = computeEfficiencyScore(mileage);
  const anomalyFlag = await detectMileageAnomaly(vehicleId);
  
  const conditionAnalysis = await analyzeVehicleConditionNotes(vehicleId);
  
  const finalRiskScore = Math.min(100, Math.max(0, baseRiskScore + conditionAnalysis.impactOnRisk));
  const finalResaleValue = Math.max(100, baseResaleValue + conditionAnalysis.impactOnResale);
  
  const summary = generateSummary(finalResaleValue, finalRiskScore, efficiencyScore, anomalyFlag, nextMiles, hasOilRecord);

  const existing = await db
    .select()
    .from(vehicleInsights)
    .where(eq(vehicleInsights.vehicleId, vehicleId))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(vehicleInsights)
      .set({
        resaleValue: finalResaleValue,
        maintenanceRiskScore: finalRiskScore,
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
      resaleValue: finalResaleValue,
      maintenanceRiskScore: finalRiskScore,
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

export async function getVehicleConditionAnalysis(vehicleId: string) {
  const rows = await db
    .select()
    .from(vehicleConditionAnalysis)
    .where(eq(vehicleConditionAnalysis.vehicleId, vehicleId))
    .limit(1);
  return rows.length > 0 ? rows[0] : null;
}
