/**
 * PRICING INTELLIGENCE SERVICE
 * Real pricing intelligence using local data tables (no external APIs)
 * Provides dealership, local mechanic, and personalized user pricing
 */

import type { Vehicle, MaintenanceRecord } from "@shared/schema";

// ============================================================================
// PRICING DATA - DEALERSHIP RATES BY MAKE
// ============================================================================

const DEALERSHIP_PRICING: Record<string, Record<string, [number, number]>> = {
  toyota: {
    oil_change: [70, 120],
    tire_rotation: [60, 100],
    air_filter: [50, 100],
    cabin_air_filter: [40, 80],
    brake_inspection: [100, 200],
    transmission_fluid: [150, 300],
    coolant_flush: [120, 200],
    battery_replacement: [180, 300],
    spark_plugs: [120, 250],
    brake_pads: [200, 400],
  },
  honda: {
    oil_change: [60, 110],
    tire_rotation: [50, 90],
    air_filter: [45, 95],
    cabin_air_filter: [35, 75],
    brake_inspection: [90, 180],
    transmission_fluid: [140, 280],
    coolant_flush: [110, 190],
    battery_replacement: [170, 280],
    spark_plugs: [110, 240],
    brake_pads: [190, 380],
  },
  ford: {
    oil_change: [75, 130],
    tire_rotation: [55, 100],
    air_filter: [50, 105],
    cabin_air_filter: [40, 85],
    brake_inspection: [110, 220],
    transmission_fluid: [160, 320],
    coolant_flush: [130, 210],
    battery_replacement: [190, 320],
    spark_plugs: [130, 260],
    brake_pads: [210, 420],
  },
  chevrolet: {
    oil_change: [70, 125],
    tire_rotation: [50, 95],
    air_filter: [48, 100],
    cabin_air_filter: [38, 80],
    brake_inspection: [100, 210],
    transmission_fluid: [150, 310],
    coolant_flush: [125, 205],
    battery_replacement: [185, 310],
    spark_plugs: [125, 255],
    brake_pads: [200, 410],
  },
  bmw: {
    oil_change: [250, 450],
    tire_rotation: [150, 300],
    air_filter: [200, 400],
    cabin_air_filter: [180, 350],
    brake_inspection: [300, 600],
    transmission_fluid: [400, 800],
    coolant_flush: [300, 600],
    battery_replacement: [500, 1000],
    spark_plugs: [300, 600],
    brake_pads: [400, 800],
  },
  mercedes: {
    oil_change: [300, 600],
    tire_rotation: [200, 400],
    air_filter: [250, 500],
    cabin_air_filter: [220, 420],
    brake_inspection: [350, 700],
    transmission_fluid: [450, 900],
    coolant_flush: [350, 700],
    battery_replacement: [600, 1200],
    spark_plugs: [350, 700],
    brake_pads: [500, 1000],
  },
  tesla: {
    tire_rotation: [80, 150],
    battery_health_check: [150, 300],
    brake_fluid_flush: [200, 400],
    air_filter: [60, 120],
    brake_pads: [300, 600],
  },
};

// ============================================================================
// LOCAL MECHANIC PRICING (independent shops - lower cost)
// ============================================================================

const LOCAL_MECHANIC_PRICING: Record<string, [number, number]> = {
  oil_change: [35, 60],
  tire_rotation: [30, 50],
  air_filter: [40, 80],
  cabin_air_filter: [30, 60],
  brake_inspection: [50, 100],
  transmission_fluid: [80, 150],
  coolant_flush: [60, 120],
  battery_replacement: [80, 180],
  spark_plugs: [60, 150],
  brake_pads: [100, 250],
};

// ============================================================================
// PRICING CALCULATOR
// ============================================================================

export interface PricingData {
  dealershipLow: number;
  dealershipHigh: number;
  localLow: number;
  localHigh: number;
  nationalAvgLow: number;
  nationalAvgHigh: number;
  userTypical?: number;
  estimatedSavings?: number;
}

/**
 * Normalize service name for lookup
 */
function normalizeServiceName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^\w_]/g, "");
}

/**
 * Get dealership pricing for a service
 */
function getDealershipPricing(
  make: string,
  serviceName: string
): [number, number] {
  const normalized = normalizeServiceName(serviceName);
  const makeLower = make.toLowerCase();

  // Try exact make match
  if (makeLower in DEALERSHIP_PRICING) {
    const makeData = DEALERSHIP_PRICING[makeLower];
    if (normalized in makeData) {
      return makeData[normalized];
    }
  }

  // Fallback to generic local mechanic pricing
  if (normalized in LOCAL_MECHANIC_PRICING) {
    const [low, high] = LOCAL_MECHANIC_PRICING[normalized];
    return [Math.round(low * 1.5), Math.round(high * 1.5)];
  }

  return [75, 150]; // Default fallback
}

/**
 * Get local mechanic pricing for a service
 */
function getLocalMechanicPricing(serviceName: string): [number, number] {
  const normalized = normalizeServiceName(serviceName);

  if (normalized in LOCAL_MECHANIC_PRICING) {
    return LOCAL_MECHANIC_PRICING[normalized];
  }

  return [40, 80]; // Default fallback
}

/**
 * Calculate user's typical cost based on maintenance history
 */
function calculateUserTypicalPrice(
  records: MaintenanceRecord[],
  serviceName: string
): number | undefined {
  const normalized = normalizeServiceName(serviceName);

  // Find records matching this service
  const matchingRecords = records.filter((r) => {
    const category = normalizeServiceName(r.category || "");
    const partName = normalizeServiceName(r.partName || "");
    return category.includes(normalized) || partName.includes(normalized);
  });

  if (matchingRecords.length === 0) return undefined;

  // Calculate average cost, excluding outliers
  const costs = matchingRecords
    .filter((r) => r.cost && typeof r.cost === "number" && r.cost > 0)
    .map((r) => r.cost as number)
    .sort((a, b) => a - b);

  if (costs.length === 0) return undefined;

  // Remove top and bottom 25% to reduce outliers
  const lowerBound = Math.ceil(costs.length * 0.25);
  const upperBound = Math.floor(costs.length * 0.75);
  const trimmedCosts = costs.slice(lowerBound, upperBound);

  if (trimmedCosts.length === 0) return costs[Math.floor(costs.length / 2)];

  const average =
    trimmedCosts.reduce((a, b) => a + b, 0) / trimmedCosts.length;
  return Math.round(average);
}

/**
 * Main function: Get complete pricing for a maintenance item
 */
export function calculateItemPricing(
  vehicle: Vehicle,
  serviceName: string,
  maintenanceHistory: MaintenanceRecord[]
): PricingData {
  const [dealershipLow, dealershipHigh] = getDealershipPricing(
    vehicle.make,
    serviceName
  );
  const [localLow, localHigh] = getLocalMechanicPricing(serviceName);

  const userTypical = calculateUserTypicalPrice(maintenanceHistory, serviceName);

  // National average is between local and dealership
  const nationalAvgLow = Math.round((localLow + dealershipLow) / 2);
  const nationalAvgHigh = Math.round((localHigh + dealershipHigh) / 2);

  let estimatedSavings = 0;
  if (userTypical) {
    estimatedSavings = Math.max(0, dealershipLow - userTypical);
  }

  return {
    dealershipLow,
    dealershipHigh,
    localLow,
    localHigh,
    nationalAvgLow,
    nationalAvgHigh,
    userTypical,
    estimatedSavings,
  };
}

/**
 * Format pricing for display
 */
export function formatPricingForDisplay(pricing: PricingData): {
  dealershipRange: string;
  localMechanicRange: string;
  userTypicalLabel: string;
  savingsLabel: string;
} {
  return {
    dealershipRange: `$${pricing.dealershipLow}–$${pricing.dealershipHigh}`,
    localMechanicRange: `$${pricing.localLow}–$${pricing.localHigh}`,
    userTypicalLabel: pricing.userTypical
      ? `$${pricing.userTypical}`
      : "No history",
    savingsLabel:
      (pricing.estimatedSavings || 0) > 0
        ? `Save ~$${pricing.estimatedSavings} at local mechanic`
        : "Similar pricing",
  };
}

/**
 * Get pricing recommendation
 */
export function getPricingRecommendation(pricing: PricingData): string {
  if (!pricing.userTypical) {
    return `Local mechanics typically charge $${pricing.localLow}–$${pricing.localHigh}`;
  }

  if (pricing.userTypical <= pricing.localHigh) {
    return `You typically pay $${pricing.userTypical} – good rate`;
  }

  if ((pricing.estimatedSavings || 0) > 50) {
    return `Consider local mechanic: save ~$${pricing.estimatedSavings}`;
  }

  return `Your usual rate of $${pricing.userTypical} is reasonable`;
}
