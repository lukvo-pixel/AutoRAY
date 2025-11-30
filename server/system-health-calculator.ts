// System Health Calculator - Dynamic formulas based on mileage and vehicle age
import type { Vehicle } from "@shared/schema";

export interface SystemHealthData {
  healthScore: number;
  confidence: "high" | "medium" | "low";
}

export function calculateSystemHealthScores(vehicle: Vehicle): Record<string, SystemHealthData> {
  const mileage = vehicle.currentMileage || 0;
  const age = new Date().getFullYear() - vehicle.year;
  const timeFactor = age * 8; // Assume 8% degradation per year

  return {
    Brakes: {
      healthScore: Math.max(0, 100 - (mileage / 1200) * 0.8 - timeFactor),
      confidence: "high"
    },
    Tires: {
      healthScore: Math.max(0, 100 - (mileage / 1500) * 0.9 - timeFactor * 0.7),
      confidence: "high"
    },
    Engine: {
      healthScore: Math.max(0, 100 - (mileage / 2000) * 0.7 - timeFactor * 1.2),
      confidence: "high"
    },
    Transmission: {
      healthScore: Math.max(0, 100 - (mileage / 1800) * 0.75 - timeFactor),
      confidence: "high"
    },
    Cooling: {
      healthScore: Math.max(0, 100 - (mileage / 2500) * 0.6 - timeFactor * 0.9),
      confidence: "high"
    },
    Electrical: {
      healthScore: Math.max(0, 100 - (mileage / 3000) * 0.5 - timeFactor * 0.8),
      confidence: "medium"
    },
    Suspension: {
      healthScore: Math.max(0, 100 - (mileage / 2200) * 0.7 - timeFactor * 1.1),
      confidence: "high"
    },
    Fuel: {
      healthScore: Math.max(0, 100 - (mileage / 3500) * 0.4 - timeFactor * 0.6),
      confidence: "medium"
    },
    Exhaust: {
      healthScore: Math.max(0, 100 - (mileage / 2800) * 0.6 - timeFactor),
      confidence: "medium"
    },
    "Air Filters": {
      healthScore: Math.max(0, 100 - (mileage / 1200) * 0.5 - timeFactor * 0.5),
      confidence: "medium"
    },
    Battery: {
      healthScore: Math.max(0, 100 - (mileage / 4000) * 0.3 - timeFactor * 1.5),
      confidence: "low"
    },
    Steering: {
      healthScore: Math.max(0, 100 - (mileage / 2400) * 0.65 - timeFactor * 0.9),
      confidence: "high"
    }
  };
}
