// Comprehensive fallback database for vehicle maintenance ranges
// Used when vehicle-specific data is missing or incomplete

export interface MaintenanceInterval {
  serviceName: string;
  category: string;
  mileageInterval?: number;
  monthsInterval?: number;
  estimatedCost: { min: number; max: number };
  priority: "critical" | "high" | "medium" | "low";
  description: string;
}

export interface VehicleTypeProfile {
  oilChangeInterval: number;
  oilType: string;
  avgMpg: number;
  maintenanceIntervals: MaintenanceInterval[];
  commonIssues: string[];
  systemHealthDefaults: {
    engine: number;
    transmission: number;
    brakes: number;
    suspension: number;
    electrical: number;
    cooling: number;
    exhaust: number;
    fuel: number;
    steering: number;
    tires: number;
  };
}

// Fallback profiles by vehicle type
export const VEHICLE_TYPE_PROFILES: Record<string, VehicleTypeProfile> = {
  gas: {
    oilChangeInterval: 5000,
    oilType: "synthetic_blend",
    avgMpg: 28,
    maintenanceIntervals: [
      {
        serviceName: "Engine Oil & Filter Change",
        category: "Engine",
        mileageInterval: 5000,
        monthsInterval: 6,
        estimatedCost: { min: 40, max: 80 },
        priority: "critical",
        description: "Essential for engine longevity and performance"
      },
      {
        serviceName: "Air Filter Replacement",
        category: "Engine",
        mileageInterval: 15000,
        monthsInterval: 12,
        estimatedCost: { min: 25, max: 50 },
        priority: "medium",
        description: "Ensures optimal air intake and fuel efficiency"
      },
      {
        serviceName: "Spark Plugs Replacement",
        category: "Engine",
        mileageInterval: 30000,
        estimatedCost: { min: 100, max: 300 },
        priority: "high",
        description: "Critical for ignition system performance"
      },
      {
        serviceName: "Transmission Fluid Service",
        category: "Transmission",
        mileageInterval: 60000,
        estimatedCost: { min: 150, max: 300 },
        priority: "high",
        description: "Prevents transmission wear and ensures smooth shifting"
      },
      {
        serviceName: "Brake Pad Replacement",
        category: "Brakes",
        mileageInterval: 40000,
        estimatedCost: { min: 150, max: 400 },
        priority: "critical",
        description: "Essential for safe stopping power"
      },
      {
        serviceName: "Tire Rotation",
        category: "Tires",
        mileageInterval: 7500,
        monthsInterval: 6,
        estimatedCost: { min: 30, max: 60 },
        priority: "medium",
        description: "Extends tire life and ensures even wear"
      },
      {
        serviceName: "Coolant Flush",
        category: "Cooling",
        mileageInterval: 50000,
        monthsInterval: 36,
        estimatedCost: { min: 100, max: 200 },
        priority: "high",
        description: "Prevents overheating and corrosion"
      },
    ],
    commonIssues: [
      "Spark plug fouling with age",
      "Fuel injector deposits over time",
      "Exhaust system corrosion",
      "Oxygen sensor degradation",
    ],
    systemHealthDefaults: {
      engine: 85,
      transmission: 88,
      brakes: 82,
      suspension: 80,
      electrical: 86,
      cooling: 84,
      exhaust: 79,
      fuel: 83,
      steering: 87,
      tires: 81,
    }
  },
  
  electric: {
    oilChangeInterval: 0, // No oil changes
    oilType: "n/a",
    avgMpg: 0, // Use MPGe instead
    maintenanceIntervals: [
      {
        serviceName: "Battery Health Check",
        category: "Battery",
        mileageInterval: 15000,
        monthsInterval: 12,
        estimatedCost: { min: 0, max: 50 },
        priority: "high",
        description: "Monitor battery degradation and capacity"
      },
      {
        serviceName: "Brake Fluid Replacement",
        category: "Brakes",
        mileageInterval: 30000,
        monthsInterval: 24,
        estimatedCost: { min: 80, max: 150 },
        priority: "medium",
        description: "Maintains brake system integrity"
      },
      {
        serviceName: "Tire Rotation",
        category: "Tires",
        mileageInterval: 7500,
        monthsInterval: 6,
        estimatedCost: { min: 30, max: 60 },
        priority: "medium",
        description: "Extends tire life and ensures even wear"
      },
      {
        serviceName: "Cabin Air Filter Replacement",
        category: "HVAC",
        mileageInterval: 15000,
        monthsInterval: 12,
        estimatedCost: { min: 30, max: 70 },
        priority: "low",
        description: "Improves interior air quality"
      },
      {
        serviceName: "Coolant Service (Battery & Motor)",
        category: "Cooling",
        mileageInterval: 50000,
        monthsInterval: 48,
        estimatedCost: { min: 150, max: 300 },
        priority: "high",
        description: "Prevents overheating of battery and motor systems"
      },
    ],
    commonIssues: [
      "Battery capacity degradation over time",
      "Regenerative braking system calibration",
      "Tire wear from instant torque",
      "Software updates needed",
    ],
    systemHealthDefaults: {
      engine: 92, // Motor health
      transmission: 95, // Single-speed transmission
      brakes: 90, // Regen braking reduces wear
      suspension: 85,
      electrical: 88,
      cooling: 89,
      exhaust: 100, // No exhaust
      fuel: 91, // Battery system
      steering: 87,
      tires: 80, // Higher wear from torque
    }
  },
  
  hybrid: {
    oilChangeInterval: 7500,
    oilType: "full_synthetic",
    avgMpg: 45,
    maintenanceIntervals: [
      {
        serviceName: "Engine Oil & Filter Change",
        category: "Engine",
        mileageInterval: 7500,
        monthsInterval: 12,
        estimatedCost: { min: 60, max: 100 },
        priority: "critical",
        description: "Synthetics protect hybrid engine during frequent start/stop"
      },
      {
        serviceName: "Hybrid Battery Health Check",
        category: "Battery",
        mileageInterval: 15000,
        monthsInterval: 12,
        estimatedCost: { min: 0, max: 75 },
        priority: "high",
        description: "Monitor hybrid battery performance and capacity"
      },
      {
        serviceName: "Air Filter Replacement",
        category: "Engine",
        mileageInterval: 20000,
        monthsInterval: 18,
        estimatedCost: { min: 30, max: 60 },
        priority: "medium",
        description: "Critical for hybrid efficiency optimization"
      },
      {
        serviceName: "Brake System Inspection",
        category: "Brakes",
        mileageInterval: 30000,
        estimatedCost: { min: 80, max: 200 },
        priority: "high",
        description: "Regen braking requires specialized brake inspection"
      },
      {
        serviceName: "Transmission Fluid Service",
        category: "Transmission",
        mileageInterval: 60000,
        estimatedCost: { min: 200, max: 400 },
        priority: "high",
        description: "Hybrid CVT requires specialized fluid maintenance"
      },
      {
        serviceName: "Tire Rotation",
        category: "Tires",
        mileageInterval: 7500,
        monthsInterval: 6,
        estimatedCost: { min: 35, max: 70 },
        priority: "medium",
        description: "Essential for efficiency and range optimization"
      },
      {
        serviceName: "Coolant Flush (Dual System)",
        category: "Cooling",
        mileageInterval: 50000,
        monthsInterval: 36,
        estimatedCost: { min: 150, max: 300 },
        priority: "high",
        description: "Hybrids have separate engine and battery cooling systems"
      },
    ],
    commonIssues: [
      "Hybrid battery capacity reduction over time",
      "Engine start/stop system wear",
      "CVT transmission fluid degradation",
      "Dual cooling system complexity",
    ],
    systemHealthDefaults: {
      engine: 88,
      transmission: 86,
      brakes: 89, // Less wear from regen
      suspension: 83,
      electrical: 85,
      cooling: 82,
      exhaust: 84,
      fuel: 87,
      steering: 87,
      tires: 81,
    }
  }
};

// Estimate mileage from year if not provided
export function estimateMileageFromYear(year: number): number {
  const currentYear = new Date().getFullYear();
  const vehicleAge = currentYear - year;
  
  // Average 12,000 miles per year
  const estimatedMileage = vehicleAge * 12000;
  
  // Cap at reasonable range
  return Math.max(0, Math.min(estimatedMileage, 250000));
}

// Detect vehicle type from make/model if not specified
export function detectVehicleType(make: string, model: string): "gas" | "electric" | "hybrid" {
  const makeModel = `${make} ${model}`.toLowerCase();
  
  // Electric vehicles
  const electricKeywords = [
    "tesla", "leaf", "bolt", "ioniq electric", "e-golf", "i3", "id.4", "mach-e",
    "ev6", "ev9", "ariya", "iq4", "bz4x", "solterra", "rivian", "lucid", "taycan",
    "etron", "eq", "polestar"
  ];
  
  // Hybrid vehicles
  const hybridKeywords = [
    "prius", "hybrid", "camry hybrid", "accord hybrid", "rav4 hybrid",
    "highlander hybrid", "cr-v hybrid", "escape hybrid", "fusion hybrid",
    "niro", "ioniq", "santa fe hybrid", "tucson hybrid", "plug-in"
  ];
  
  // Check for electric
  if (electricKeywords.some(keyword => makeModel.includes(keyword))) {
    return "electric";
  }
  
  // Check for hybrid
  if (hybridKeywords.some(keyword => makeModel.includes(keyword))) {
    return "hybrid";
  }
  
  // Default to gas
  return "gas";
}

// Detect engine type from make/model/year
export function detectEngineType(make: string, model: string, year: number): string {
  const makeModel = `${make} ${model}`.toLowerCase();
  
  // V8 indicators
  if (makeModel.includes("mustang gt") || makeModel.includes("camaro ss") || 
      makeModel.includes("corvette") || makeModel.includes("challenger r/t") ||
      makeModel.includes("charger r/t") || makeModel.includes("f-150") ||
      makeModel.includes("silverado") || makeModel.includes("ram 1500")) {
    return "V8";
  }
  
  // V6 indicators
  if (makeModel.includes("camry v6") || makeModel.includes("accord v6") ||
      makeModel.includes("maxima") || makeModel.includes("avalon") ||
      makeModel.includes("highlander") || makeModel.includes("pilot")) {
    return "V6";
  }
  
  // 4-cylinder default for most sedans/compacts
  if (makeModel.includes("civic") || makeModel.includes("corolla") ||
      makeModel.includes("camry") || makeModel.includes("accord") ||
      makeModel.includes("mazda3") || makeModel.includes("jetta") ||
      makeModel.includes("elantra") || makeModel.includes("forte")) {
    return "4-Cylinder";
  }
  
  // Default based on vehicle size and year
  if (year >= 2015) {
    return "4-Cylinder Turbo"; // Modern trend
  }
  
  return "4-Cylinder";
}

// Get vehicle-specific maintenance profile
export function getMaintenanceProfile(vehicleType: "gas" | "electric" | "hybrid"): VehicleTypeProfile {
  return VEHICLE_TYPE_PROFILES[vehicleType] || VEHICLE_TYPE_PROFILES.gas;
}

export interface EstimatedService extends MaintenanceInterval {
  dueAtMileage: number;
  milesUntilDue: number;
}

// Estimate next service based on mileage and profile
export function estimateNextServices(
  vehicleType: "gas" | "electric" | "hybrid",
  currentMileage: number,
  lastServiceMileage?: number
): EstimatedService[] {
  const profile = getMaintenanceProfile(vehicleType);
  const baselineMileage = lastServiceMileage || currentMileage;
  
  return profile.maintenanceIntervals
    .map(interval => {
      if (!interval.mileageInterval) return null;
      
      const lastService = baselineMileage - (baselineMileage % interval.mileageInterval);
      const nextService = lastService + interval.mileageInterval;
      const milesUntilDue = nextService - currentMileage;
      
      // Only return services due within next 10,000 miles
      if (milesUntilDue <= 10000 && milesUntilDue >= -2000) {
        return {
          ...interval,
          dueAtMileage: nextService,
          milesUntilDue,
        };
      }
      return null;
    })
    .filter((service): service is EstimatedService => service !== null);
}
