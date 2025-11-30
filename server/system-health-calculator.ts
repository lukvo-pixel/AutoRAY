// System Health Calculator - Dynamic formulas based on mileage and vehicle age
import type { Vehicle } from "@shared/schema";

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

export function calculateSystemHealthScores(vehicle: Vehicle): Record<string, SystemHealthData> {
  const mileage = vehicle.currentMileage || 0;
  const age = new Date().getFullYear() - vehicle.year;
  const timeFactor = age * 8; // Assume 8% degradation per year

  const systems: Record<string, SystemHealthData> = {
    Brakes: {
      healthScore: Math.max(0, 100 - (mileage / 1200) * 0.8 - timeFactor),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Brakes"]
    },
    Tires: {
      healthScore: Math.max(0, 100 - (mileage / 1500) * 0.9 - timeFactor * 0.7),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Tires"]
    },
    Engine: {
      healthScore: Math.max(0, 100 - (mileage / 2000) * 0.7 - timeFactor * 1.2),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Engine"]
    },
    Transmission: {
      healthScore: Math.max(0, 100 - (mileage / 1800) * 0.75 - timeFactor),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Transmission"]
    },
    Cooling: {
      healthScore: Math.max(0, 100 - (mileage / 2500) * 0.6 - timeFactor * 0.9),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Cooling"]
    },
    Electrical: {
      healthScore: Math.max(0, 100 - (mileage / 3000) * 0.5 - timeFactor * 0.8),
      confidence: "medium",
      description: SYSTEM_DESCRIPTIONS["Electrical"]
    },
    Suspension: {
      healthScore: Math.max(0, 100 - (mileage / 2200) * 0.7 - timeFactor * 1.1),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Suspension"]
    },
    Fuel: {
      healthScore: Math.max(0, 100 - (mileage / 3500) * 0.4 - timeFactor * 0.6),
      confidence: "medium",
      description: SYSTEM_DESCRIPTIONS["Fuel"]
    },
    Exhaust: {
      healthScore: Math.max(0, 100 - (mileage / 2800) * 0.6 - timeFactor),
      confidence: "medium",
      description: SYSTEM_DESCRIPTIONS["Exhaust"]
    },
    "Air Filters": {
      healthScore: Math.max(0, 100 - (mileage / 1200) * 0.5 - timeFactor * 0.5),
      confidence: "medium",
      description: SYSTEM_DESCRIPTIONS["Air Filters"]
    },
    Battery: {
      healthScore: Math.max(0, 100 - (mileage / 4000) * 0.3 - timeFactor * 1.5),
      confidence: "low",
      description: SYSTEM_DESCRIPTIONS["Battery"]
    },
    Steering: {
      healthScore: Math.max(0, 100 - (mileage / 2400) * 0.65 - timeFactor * 0.9),
      confidence: "high",
      description: SYSTEM_DESCRIPTIONS["Steering"]
    }
  };
  
  return systems;
}
