import type { Vehicle, MaintenanceRecord } from "@shared/schema";
import { getRecalls, calculateRecallSeverity, type NhtsaRecall } from "./nhtsaService";

export type SystemComponent = 
  | "brakes" 
  | "engine" 
  | "cooling" 
  | "electrical" 
  | "fuel" 
  | "steering" 
  | "suspension" 
  | "transmission" 
  | "battery" 
  | "tires" 
  | "airFilters";

export interface SystemHealth {
  component: SystemComponent;
  healthRange: [number, number];
  confidence: 1 | 2 | 3 | 4 | 5;
  reason: string;
  dataMode: "full" | "estimated-low-data";
}

const EXPECTED_LIFESPAN: Record<SystemComponent, { miles?: number; years?: number }> = {
  brakes: { miles: 40000 },
  tires: { miles: 40000 },
  suspension: { miles: 100000 },
  engine: { miles: 200000 },
  transmission: { miles: 160000 },
  cooling: { miles: 120000 },
  electrical: { years: 12 },
  fuel: { miles: 150000 },
  battery: { years: 5 },
  steering: { miles: 120000 },
  airFilters: { miles: 15000 },
};

const COMPONENT_DISPLAY_NAMES: Record<SystemComponent, string> = {
  brakes: "Brakes",
  tires: "Tires",
  suspension: "Suspension",
  engine: "Engine",
  transmission: "Transmission",
  cooling: "Cooling System",
  electrical: "Electrical",
  fuel: "Fuel System",
  battery: "Battery",
  steering: "Steering",
  airFilters: "Air Filters",
};

const MAINTENANCE_TO_COMPONENTS: Record<string, SystemComponent[]> = {
  "Oil & Fluids": ["engine", "transmission", "cooling"],
  "Brakes": ["brakes"],
  "Tires": ["tires", "steering", "suspension"],
  "Engine": ["engine", "fuel"],
  "Transmission": ["transmission"],
  "Electrical": ["electrical", "battery"],
  "Suspension": ["suspension", "steering"],
  "General Inspection": ["engine", "brakes", "tires", "suspension", "electrical"],
  "Air Filter": ["airFilters", "engine"],
  "Battery": ["battery", "electrical"],
  "Cooling System": ["cooling", "engine"],
  "Alignment": ["suspension", "steering", "tires"],
  "Fluid Change": ["engine", "transmission", "cooling"],
  "Filter Replacement": ["airFilters", "engine"],
  "Tire Rotation": ["tires"],
  "Tire Replacement": ["tires", "suspension"],
  "Brake Service": ["brakes"],
  "Battery Service": ["battery", "electrical"],
  "Battery Replacement": ["battery", "electrical"],
};

const RECALL_COMPONENT_MAPPING: Record<string, SystemComponent[]> = {
  "brake": ["brakes"],
  "tire": ["tires"],
  "wheel": ["tires", "suspension"],
  "engine": ["engine"],
  "transmission": ["transmission"],
  "fuel": ["fuel"],
  "electrical": ["electrical"],
  "battery": ["battery"],
  "steering": ["steering"],
  "suspension": ["suspension"],
  "cooling": ["cooling"],
  "air bag": ["electrical"],
  "airbag": ["electrical"],
  "seat belt": ["electrical"],
  "power train": ["transmission", "engine"],
  "powertrain": ["transmission", "engine"],
};

export async function buildSystemHealthForVehicle(
  vehicle: Vehicle,
  maintenanceRecords: MaintenanceRecord[]
): Promise<SystemHealth[]> {
  const mileage = vehicle.currentMileage || 0;
  const year = vehicle.year || new Date().getFullYear();
  const age = new Date().getFullYear() - year;
  
  let recalls: NhtsaRecall[] = [];
  if (vehicle.vin && vehicle.vin.length === 17) {
    try {
      recalls = await getRecalls(vehicle.vin);
    } catch (error) {
      console.log("Failed to fetch NHTSA recalls:", error);
    }
  }
  
  const recallsByComponent = mapRecallsToComponents(recalls);
  const maintenanceByComponent = mapMaintenanceToComponents(maintenanceRecords, mileage);
  const hasAnyMaintenance = maintenanceRecords && maintenanceRecords.length > 0;
  const hasVin = vehicle.vin && vehicle.vin.length === 17;
  
  const components: SystemComponent[] = [
    "brakes", "tires", "engine", "transmission", "cooling",
    "electrical", "suspension", "fuel", "battery", "steering", "airFilters"
  ];
  
  const systemHealthResults: SystemHealth[] = [];
  
  for (const component of components) {
    const lifespan = EXPECTED_LIFESPAN[component];
    const componentRecalls = recallsByComponent[component] || [];
    const lastService = maintenanceByComponent[component];
    
    let wearPercent = calculateComponentWear(component, mileage, age, lifespan, lastService);
    let recallPenalty = calculateRecallPenalty(componentRecalls);
    wearPercent = Math.min(100, wearPercent + recallPenalty);
    const healthRange = calculateHealthRange(wearPercent, hasAnyMaintenance, hasVin);
    const confidence = calculateConfidence(hasAnyMaintenance, hasVin, lastService, componentRecalls.length);
    const reason = generateReason(component, wearPercent, mileage, age, lastService, componentRecalls);
    const dataMode = (hasAnyMaintenance || hasVin) ? "full" : "estimated-low-data";
    
    systemHealthResults.push({
      component,
      healthRange,
      confidence,
      reason,
      dataMode,
    });
  }
  
  return systemHealthResults;
}

function calculateComponentWear(
  component: SystemComponent,
  mileage: number,
  age: number,
  lifespan: { miles?: number; years?: number },
  lastService?: { mileage: number; daysAgo: number }
): number {
  let mileageWear = 0;
  let ageWear = 0;
  
  if (lifespan.miles) {
    const milesSinceService = lastService 
      ? Math.max(0, mileage - lastService.mileage)
      : mileage;
    mileageWear = (milesSinceService / lifespan.miles) * 100;
  }
  
  if (lifespan.years) {
    const effectiveAge = lastService 
      ? Math.min(age, lastService.daysAgo / 365)
      : age;
    ageWear = (effectiveAge / lifespan.years) * 100;
  }
  
  const mileageWeight = lifespan.miles ? (lifespan.years ? 0.7 : 1.0) : 0;
  const ageWeight = lifespan.years ? (lifespan.miles ? 0.3 : 1.0) : 0;
  
  let totalWear = (mileageWear * mileageWeight) + (ageWear * ageWeight);
  
  if (lastService && lastService.daysAgo < 90) {
    const recencyBoost = (90 - lastService.daysAgo) / 90 * 15;
    totalWear = Math.max(0, totalWear - recencyBoost);
  }
  
  return Math.min(100, Math.max(0, totalWear));
}

function calculateRecallPenalty(recalls: NhtsaRecall[]): number {
  if (recalls.length === 0) return 0;
  
  const { severity, impactScore } = calculateRecallSeverity(recalls);
  
  switch (severity) {
    case "critical": return Math.min(25, impactScore);
    case "high": return Math.min(15, impactScore);
    case "medium": return Math.min(10, impactScore);
    case "low": return Math.min(5, impactScore);
    default: return 0;
  }
}

function calculateHealthRange(
  wearPercent: number,
  hasMaintenanceData: boolean,
  hasVin: boolean
): [number, number] {
  const baseHealth = Math.max(0, 100 - wearPercent);
  
  let uncertainty: number;
  if (hasMaintenanceData && hasVin) {
    uncertainty = 5;
  } else if (hasMaintenanceData || hasVin) {
    uncertainty = 10;
  } else {
    uncertainty = 15;
  }
  
  const low = Math.max(0, Math.round(baseHealth - uncertainty));
  const high = Math.min(100, Math.round(baseHealth + uncertainty));
  
  return [low, high];
}

function calculateConfidence(
  hasMaintenanceData: boolean,
  hasVin: boolean,
  lastService?: { mileage: number; daysAgo: number },
  recallCount: number = 0
): 1 | 2 | 3 | 4 | 5 {
  let score = 1;
  
  if (hasVin) score += 1;
  if (hasMaintenanceData) score += 1;
  if (lastService && lastService.daysAgo < 365) score += 1;
  if (recallCount > 0 || (hasVin && recallCount === 0)) score += 1;
  
  return Math.min(5, Math.max(1, score)) as 1 | 2 | 3 | 4 | 5;
}

function generateReason(
  component: SystemComponent,
  wearPercent: number,
  mileage: number,
  age: number,
  lastService?: { mileage: number; daysAgo: number },
  recalls: NhtsaRecall[] = []
): string {
  const displayName = COMPONENT_DISPLAY_NAMES[component];
  const parts: string[] = [];
  
  if (wearPercent < 20) {
    parts.push(`${displayName} in excellent condition`);
  } else if (wearPercent < 40) {
    parts.push(`${displayName} showing normal wear`);
  } else if (wearPercent < 60) {
    parts.push(`${displayName} approaching service interval`);
  } else if (wearPercent < 80) {
    parts.push(`${displayName} service recommended soon`);
  } else {
    parts.push(`${displayName} requires attention`);
  }
  
  if (lastService) {
    if (lastService.daysAgo < 90) {
      parts.push("recently serviced");
    } else if (lastService.daysAgo < 180) {
      parts.push("serviced within 6 months");
    }
  } else {
    parts.push("no service history on record");
  }
  
  if (recalls.length > 0) {
    parts.push(`${recalls.length} active recall${recalls.length > 1 ? 's' : ''}`);
  }
  
  const lifespan = EXPECTED_LIFESPAN[component];
  if (lifespan.miles && mileage > 0) {
    const milesSinceService = lastService ? mileage - lastService.mileage : mileage;
    const percentUsed = Math.round((milesSinceService / lifespan.miles) * 100);
    if (percentUsed > 80) {
      parts.push(`${percentUsed}% of service interval used`);
    }
  }
  
  return parts.join(". ") + ".";
}

function mapRecallsToComponents(recalls: NhtsaRecall[]): Record<SystemComponent, NhtsaRecall[]> {
  const result: Record<string, NhtsaRecall[]> = {};
  
  for (const recall of recalls) {
    const componentText = recall.component.toLowerCase();
    const summaryText = recall.summary.toLowerCase();
    const searchText = `${componentText} ${summaryText}`;
    
    for (const [keyword, components] of Object.entries(RECALL_COMPONENT_MAPPING)) {
      if (searchText.includes(keyword)) {
        for (const comp of components) {
          if (!result[comp]) result[comp] = [];
          if (!result[comp].includes(recall)) {
            result[comp].push(recall);
          }
        }
      }
    }
  }
  
  return result as Record<SystemComponent, NhtsaRecall[]>;
}

function mapMaintenanceToComponents(
  records: MaintenanceRecord[],
  currentMileage: number
): Record<SystemComponent, { mileage: number; daysAgo: number }> {
  const result: Record<string, { mileage: number; daysAgo: number }> = {};
  
  if (!records || records.length === 0) return result as Record<SystemComponent, { mileage: number; daysAgo: number }>;
  
  for (const record of records) {
    const components = MAINTENANCE_TO_COMPONENTS[record.category] || [];
    const recordMileage = record.mileage || 0;
    const daysAgo = record.date 
      ? Math.floor((Date.now() - new Date(record.date).getTime()) / (1000 * 60 * 60 * 24))
      : 365;
    
    for (const component of components) {
      if (!result[component] || result[component].mileage < recordMileage) {
        result[component] = { mileage: recordMileage, daysAgo };
      }
    }
  }
  
  return result as Record<SystemComponent, { mileage: number; daysAgo: number }>;
}

export function convertToLegacyFormat(
  healthData: SystemHealth[]
): Array<{
  system: string;
  status: string;
  score: number;
  description: string;
  confidence: string;
  dataMode: string;
  healthRange: [number, number];
  confidenceStars: number;
}> {
  return healthData.map(h => {
    const avgScore = Math.round((h.healthRange[0] + h.healthRange[1]) / 2);
    let status: string;
    if (avgScore >= 80) status = "excellent";
    else if (avgScore >= 60) status = "good";
    else if (avgScore >= 40) status = "fair";
    else if (avgScore >= 20) status = "poor";
    else status = "critical";
    
    const confidenceMap: Record<number, string> = {
      1: "low",
      2: "low",
      3: "medium",
      4: "high",
      5: "high"
    };
    
    return {
      system: COMPONENT_DISPLAY_NAMES[h.component],
      status,
      score: avgScore,
      description: h.reason,
      confidence: confidenceMap[h.confidence],
      dataMode: h.dataMode,
      healthRange: h.healthRange,
      confidenceStars: h.confidence,
    };
  });
}
