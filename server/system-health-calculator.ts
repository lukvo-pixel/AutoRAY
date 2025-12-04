// System Health Calculator - Dynamic formulas based on mileage and vehicle age
import type { Vehicle, MaintenanceRecord } from "@shared/schema";

export interface SystemHealthData {
  healthScore: number;
  confidence: "high" | "medium" | "low";
  description: string;
}

// Real system health descriptions based on mileage and wear patterns
export const SYSTEM_DESCRIPTIONS: Record<string, string> = {
  "Brakes": "Brake wear increasing due to mileage and driving patterns.",
  "Tires": "Tread wear uneven due to extended mileage and terrain variation.",
  "Engine": "Engine wear consistent with high mileage and operating conditions.",
  "Transmission": "Shift timing affected by fluid degradation and mileage.",
  "Cooling": "Coolant condition degrading from usage and engine temperature cycles.",
  "Electrical": "Electrical load and voltage stability showing early signs of wear.",
  "Suspension": "Suspension damping reduced from chassis age and mileage.",
  "Fuel": "Fuel system showing normal wear, injector performance slightly reduced.",
  "Exhaust": "Exhaust flow normal, minor carbon buildup expected.",
  "Air Filters": "Airflow reduced due to filter age and engine debris.",
  "Battery": "Battery capacity gradually dropping with age.",
  "Steering": "Steering response normal, minor alignment drift expected."
};

// Maps maintenance categories to systems they improve
const MAINTENANCE_TO_SYSTEMS: Record<string, string[]> = {
  "Oil & Fluids": ["Engine", "Transmission", "Cooling"],
  "Brakes": ["Brakes"],
  "Tires": ["Tires", "Steering", "Suspension"],
  "Engine": ["Engine", "Fuel", "Exhaust"],
  "Transmission": ["Transmission"],
  "Electrical": ["Electrical", "Battery"],
  "Suspension": ["Suspension", "Steering"],
  "General Inspection": ["Engine", "Brakes", "Tires", "Suspension", "Electrical"],
  "Air Filter": ["Air Filters", "Engine"],
  "Cabin Filter": ["Engine"],
  "Spark Plugs": ["Engine"],
  "Battery": ["Battery", "Electrical"],
  "Cooling System": ["Cooling", "Engine"],
  "Alignment": ["Suspension", "Steering", "Tires"],
  "Fluid Change": ["Engine", "Transmission", "Cooling"],
  "Filter Replacement": ["Air Filters", "Engine"],
  "Tire Rotation": ["Tires"],
  "Tire Replacement": ["Tires", "Suspension"],
  "Brake Service": ["Brakes"],
  "Battery Service": ["Battery", "Electrical"],
  "Battery Replacement": ["Battery", "Electrical"],
  "Battery Test": ["Battery", "Electrical"],
  "Suspension": ["Suspension"],
  "Other": []
};

// Default service intervals (in miles)
const DEFAULT_INTERVALS: Record<string, number> = {
  "Brakes": 30000,
  "Tires": 25000,
  "Engine": 5000, // Oil change
  "Transmission": 60000,
  "Cooling": 50000,
  "Electrical": 80000,
  "Suspension": 50000,
  "Fuel": 50000,
  "Exhaust": 60000,
  "Air Filters": 15000,
  "Battery": 50000,
  "Steering": 60000
};

export function calculateSystemHealthScores(vehicle: Vehicle, recentMaintenance?: MaintenanceRecord[]): Record<string, SystemHealthData> {
  const mileage = vehicle.currentMileage || 0;
  const age = new Date().getFullYear() - vehicle.year;
  const timeFactor = age * 8; // Assume 8% degradation per year

  // Build a map of when each system was last serviced
  const lastMaintenanceBySystem: Record<string, { mileage: number; daysAgo: number }> = {};
  
  if (recentMaintenance && recentMaintenance.length > 0) {
    recentMaintenance.forEach(record => {
      const systemsImproved = MAINTENANCE_TO_SYSTEMS[record.category] || [];
      const mileageSinceService = record.mileage || 0;
      const daysAgo = record.date ? Math.floor((Date.now() - new Date(record.date).getTime()) / (1000 * 60 * 60 * 24)) : 365;
      
      systemsImproved.forEach(system => {
        if (!lastMaintenanceBySystem[system] || lastMaintenanceBySystem[system].mileage < mileageSinceService) {
          lastMaintenanceBySystem[system] = { mileage: mileageSinceService, daysAgo };
        }
      });
    });
  }

  const systems: Record<string, SystemHealthData> = {
    Brakes: {
      healthScore: calculateSystemHealth("Brakes", mileage, age, timeFactor, lastMaintenanceBySystem),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Brakes"]
    },
    Tires: {
      healthScore: calculateSystemHealth("Tires", mileage, age, timeFactor, lastMaintenanceBySystem),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Tires"]
    },
    Engine: {
      healthScore: calculateSystemHealth("Engine", mileage, age, timeFactor, lastMaintenanceBySystem),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Engine"]
    },
    Transmission: {
      healthScore: calculateSystemHealth("Transmission", mileage, age, timeFactor, lastMaintenanceBySystem),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Transmission"]
    },
    Cooling: {
      healthScore: calculateSystemHealth("Cooling", mileage, age, timeFactor, lastMaintenanceBySystem),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Cooling"]
    },
    Electrical: {
      healthScore: calculateSystemHealth("Electrical", mileage, age, timeFactor, lastMaintenanceBySystem),
      confidence: "medium",
      description: SYSTEM_DESCRIPTIONS["Electrical"]
    },
    Suspension: {
      healthScore: calculateSystemHealth("Suspension", mileage, age, timeFactor, lastMaintenanceBySystem),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Suspension"]
    },
    Fuel: {
      healthScore: calculateSystemHealth("Fuel", mileage, age, timeFactor, lastMaintenanceBySystem),
      confidence: "medium",
      description: SYSTEM_DESCRIPTIONS["Fuel"]
    },
    Exhaust: {
      healthScore: calculateSystemHealth("Exhaust", mileage, age, timeFactor, lastMaintenanceBySystem),
      confidence: "medium",
      description: SYSTEM_DESCRIPTIONS["Exhaust"]
    },
    "Air Filters": {
      healthScore: calculateSystemHealth("Air Filters", mileage, age, timeFactor, lastMaintenanceBySystem),
      confidence: "medium",
      description: SYSTEM_DESCRIPTIONS["Air Filters"]
    },
    Battery: {
      healthScore: calculateSystemHealth("Battery", mileage, age, timeFactor, lastMaintenanceBySystem),
      confidence: "low",
      description: SYSTEM_DESCRIPTIONS["Battery"]
    },
    Steering: {
      healthScore: calculateSystemHealth("Steering", mileage, age, timeFactor, lastMaintenanceBySystem),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Steering"]
    }
  };
  
  return systems;
}

// Helper: Calculate health based on wear decay and maintenance boost
function calculateSystemHealth(
  system: string,
  mileage: number,
  age: number,
  timeFactor: number,
  lastMaintenanceBySystem: Record<string, { mileage: number; daysAgo: number }>
): number {
  const baseRates: Record<string, { mileageRate: number; ageMultiplier: number }> = {
    "Brakes": { mileageRate: 1200, ageMultiplier: 1 },
    "Tires": { mileageRate: 1500, ageMultiplier: 0.7 },
    "Engine": { mileageRate: 2000, ageMultiplier: 1.2 },
    "Transmission": { mileageRate: 1800, ageMultiplier: 1 },
    "Cooling": { mileageRate: 2500, ageMultiplier: 0.9 },
    "Electrical": { mileageRate: 3000, ageMultiplier: 0.8 },
    "Suspension": { mileageRate: 2200, ageMultiplier: 1.1 },
    "Fuel": { mileageRate: 3500, ageMultiplier: 0.6 },
    "Exhaust": { mileageRate: 2800, ageMultiplier: 1 },
    "Air Filters": { mileageRate: 1200, ageMultiplier: 0.5 },
    "Battery": { mileageRate: 4000, ageMultiplier: 1.5 },
    "Steering": { mileageRate: 2400, ageMultiplier: 0.9 },
  };

  const { mileageRate, ageMultiplier } = baseRates[system] || { mileageRate: 2500, ageMultiplier: 1 };
  
  // Base wear calculation
  let baseHealth = 100 - (mileage / mileageRate) * 0.8 - timeFactor * ageMultiplier;
  
  // Apply maintenance boost
  const lastService = lastMaintenanceBySystem[system];
  if (lastService) {
    const interval = DEFAULT_INTERVALS[system] || 50000;
    const mileageSinceService = mileage - lastService.mileage;
    const decayFactor = mileageSinceService / interval; // 0 = just serviced, 1 = due for service
    
    // Maintenance boosts health back to 85-95 depending on how recently it was done
    const maintenanceBoost = Math.max(85, 95 - (lastService.daysAgo / 365) * 5);
    baseHealth = Math.max(baseHealth, maintenanceBoost - (decayFactor * 20)); // Health decays as miles accumulate
  }
  
  return Math.max(0, Math.min(100, baseHealth));
}
