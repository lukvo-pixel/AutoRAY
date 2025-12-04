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

// Vehicle Performance Specs Database
export interface VehiclePerformanceSpecs {
  horsepower: number;
  torque: number;
  curbWeight: number;
  zero60Time?: number;
  engine: string;
}

// Comprehensive vehicle specs database by year/make/model
export const VEHICLE_SPECS_DATABASE: Record<string, VehiclePerformanceSpecs> = {
  // Infiniti Models
  "2012-infiniti-g37": { horsepower: 328, torque: 269, curbWeight: 3760, zero60Time: 5.3, engine: "3.7L V6" },
  "2013-infiniti-g37": { horsepower: 328, torque: 269, curbWeight: 3760, zero60Time: 5.3, engine: "3.7L V6" },
  
  // Toyota Models
  "2020-toyota-camry": { horsepower: 203, torque: 184, curbWeight: 3520, engine: "2.5L 4-Cyl" },
  "2021-toyota-camry": { horsepower: 203, torque: 184, curbWeight: 3520, engine: "2.5L 4-Cyl" },
  "2022-toyota-camry": { horsepower: 203, torque: 184, curbWeight: 3540, engine: "2.5L 4-Cyl" },
  "2021-toyota-camry-v6": { horsepower: 301, torque: 267, curbWeight: 3675, zero60Time: 5.8, engine: "3.5L V6" },
  "2019-toyota-corolla": { horsepower: 168, torque: 152, curbWeight: 3060, engine: "1.8L 4-Cyl" },
  "2020-toyota-corolla": { horsepower: 169, torque: 153, curbWeight: 3050, engine: "1.8L 4-Cyl" },
  "2022-toyota-rav4": { horsepower: 203, torque: 184, curbWeight: 3685, engine: "2.5L 4-Cyl" },
  "2021-toyota-rav4": { horsepower: 203, torque: 184, curbWeight: 3680, engine: "2.5L 4-Cyl" },
  "2020-toyota-rav4": { horsepower: 203, torque: 184, curbWeight: 3680, engine: "2.5L 4-Cyl" },
  "2019-toyota-rav4": { horsepower: 203, torque: 184, curbWeight: 3670, engine: "2.5L 4-Cyl" },
  "2022-toyota-corolla": { horsepower: 169, torque: 153, curbWeight: 3055, engine: "1.8L 4-Cyl" },
  
  // Honda Models
  "2021-honda-civic": { horsepower: 174, torque: 162, curbWeight: 3100, engine: "1.5L Turbo" },
  "2022-honda-civic": { horsepower: 180, torque: 177, curbWeight: 3100, engine: "1.5L Turbo" },
  "2020-honda-civic": { horsepower: 174, torque: 162, curbWeight: 3100, engine: "1.5L Turbo" },
  "2020-honda-accord": { horsepower: 192, torque: 192, curbWeight: 3530, engine: "1.5L Turbo" },
  "2021-honda-accord": { horsepower: 192, torque: 192, curbWeight: 3530, engine: "1.5L Turbo" },
  "2022-honda-accord": { horsepower: 192, torque: 192, curbWeight: 3540, engine: "1.5L Turbo" },
  "2021-honda-cr-v": { horsepower: 190, torque: 179, curbWeight: 3570, engine: "1.5L Turbo" },
  "2022-honda-cr-v": { horsepower: 190, torque: 179, curbWeight: 3580, engine: "1.5L Turbo" },
  "2020-honda-cr-v": { horsepower: 190, torque: 179, curbWeight: 3560, engine: "1.5L Turbo" },
  
  // Ford Models
  "2021-ford-f-150": { horsepower: 290, torque: 265, curbWeight: 4365, engine: "3.5L EcoBoost V6" },
  "2022-ford-f-150": { horsepower: 290, torque: 265, curbWeight: 4375, engine: "3.5L EcoBoost V6" },
  "2020-ford-f-150": { horsepower: 290, torque: 265, curbWeight: 4360, engine: "3.5L EcoBoost V6" },
  "2022-ford-mustang": { horsepower: 290, torque: 320, curbWeight: 3705, zero60Time: 5.2, engine: "5.0L V8" },
  "2021-ford-mustang": { horsepower: 290, torque: 320, curbWeight: 3700, zero60Time: 5.2, engine: "5.0L V8" },
  "2020-ford-mustang": { horsepower: 290, torque: 320, curbWeight: 3695, zero60Time: 5.2, engine: "5.0L V8" },
  
  // BMW Models
  "2019-bmw-3-series": { horsepower: 248, torque: 258, curbWeight: 3520, zero60Time: 6.1, engine: "2.0L Turbo I4" },
  "2020-bmw-3-series": { horsepower: 248, torque: 258, curbWeight: 3530, zero60Time: 6.0, engine: "2.0L Turbo I4" },
  "2021-bmw-3-series": { horsepower: 248, torque: 258, curbWeight: 3540, zero60Time: 6.0, engine: "2.0L Turbo I4" },
  "2020-bmw-5-series": { horsepower: 335, torque: 369, curbWeight: 4050, zero60Time: 5.0, engine: "3.0L Turbo I6" },
  "2021-bmw-5-series": { horsepower: 335, torque: 369, curbWeight: 4060, zero60Time: 4.9, engine: "3.0L Turbo I6" },
  
  // Tesla Models
  "2022-tesla-model-3": { horsepower: 358, torque: 420, curbWeight: 3517, zero60Time: 5.1, engine: "Electric" },
  "2021-tesla-model-3": { horsepower: 358, torque: 420, curbWeight: 3515, zero60Time: 5.1, engine: "Electric" },
  "2020-tesla-model-3": { horsepower: 358, torque: 420, curbWeight: 3510, zero60Time: 5.2, engine: "Electric" },
  "2022-tesla-model-y": { horsepower: 358, torque: 420, curbWeight: 4416, zero60Time: 6.1, engine: "Electric" },
  "2021-tesla-model-y": { horsepower: 358, torque: 420, curbWeight: 4410, zero60Time: 6.1, engine: "Electric" },
  "2021-tesla-model-s": { horsepower: 495, torque: 660, curbWeight: 4895, zero60Time: 3.1, engine: "Dual Motor" },
  
  // Chevrolet Models
  "2020-chevrolet-malibu": { horsepower: 160, torque: 156, curbWeight: 3410, engine: "1.5L Turbo" },
  "2021-chevrolet-malibu": { horsepower: 160, torque: 156, curbWeight: 3415, engine: "1.5L Turbo" },
  "2022-chevrolet-silverado": { horsepower: 420, torque: 460, curbWeight: 4720, zero60Time: 4.9, engine: "6.2L V8" },
  
  // Nissan Models
  "2020-nissan-altima": { horsepower: 182, torque: 178, curbWeight: 3400, engine: "2.5L 4-Cyl" },
  "2021-nissan-altima": { horsepower: 182, torque: 178, curbWeight: 3410, engine: "2.5L 4-Cyl" },
  "2022-nissan-altima": { horsepower: 188, torque: 180, curbWeight: 3420, engine: "2.5L 4-Cyl" },
  
  // Hyundai Models
  "2020-hyundai-elantra": { horsepower: 147, torque: 132, curbWeight: 2940, engine: "2.0L 4-Cyl" },
  "2021-hyundai-elantra": { horsepower: 147, torque: 132, curbWeight: 2950, engine: "2.0L 4-Cyl" },
  "2022-hyundai-elantra": { horsepower: 147, torque: 132, curbWeight: 2960, engine: "2.0L 4-Cyl" },
  
  // Mazda Models
  "2020-mazda-3": { horsepower: 186, torque: 186, curbWeight: 3080, engine: "2.5L 4-Cyl" },
  "2021-mazda-3": { horsepower: 186, torque: 186, curbWeight: 3090, engine: "2.5L 4-Cyl" },
  "2022-mazda-3": { horsepower: 186, torque: 186, curbWeight: 3100, engine: "2.5L 4-Cyl" },
  
  // Dodge Models
  "2020-dodge-charger": { horsepower: 370, torque: 395, curbWeight: 3960, zero60Time: 5.3, engine: "5.7L V8" },
  "2021-dodge-charger": { horsepower: 370, torque: 395, curbWeight: 3970, zero60Time: 5.3, engine: "5.7L V8" },
  "2022-dodge-charger": { horsepower: 370, torque: 395, curbWeight: 3980, zero60Time: 5.3, engine: "5.7L V8" },
};

// Lookup vehicle specs by year/make/model
export function lookupVehicleSpecs(year: number, make: string, model: string): VehiclePerformanceSpecs | null {
  const key = `${year}-${make}-${model}`.toLowerCase();
  
  // Exact match
  if (VEHICLE_SPECS_DATABASE[key]) {
    return VEHICLE_SPECS_DATABASE[key];
  }
  
  // Try closest year match (within 3 years)
  for (let yearOffset = 1; yearOffset <= 3; yearOffset++) {
    const yearMatch = `${year - yearOffset}-${make}-${model}`.toLowerCase();
    if (VEHICLE_SPECS_DATABASE[yearMatch]) {
      return VEHICLE_SPECS_DATABASE[yearMatch];
    }
    const yearMatchFuture = `${year + yearOffset}-${make}-${model}`.toLowerCase();
    if (VEHICLE_SPECS_DATABASE[yearMatchFuture]) {
      return VEHICLE_SPECS_DATABASE[yearMatchFuture];
    }
  }
  
  // Partial match (make-model without year)
  const partialKey = `${make}-${model}`.toLowerCase();
  for (const [dbKey, specs] of Object.entries(VEHICLE_SPECS_DATABASE)) {
    if (dbKey.includes(partialKey)) {
      return specs;
    }
  }
  
  return null;
}

// Estimate 0-60 time from power-to-weight ratio
export function estimate0to60Time(horsepower: number, torque: number, curbWeight: number): number {
  const ratio = horsepower / (curbWeight || 1000);
  // Formula: base + (hp adjustment) + (weight adjustment)
  const estimated = 9.5 - (ratio * 1200);
  // Clamp to realistic range
  return Math.max(2.5, Math.min(12.0, estimated));
}
