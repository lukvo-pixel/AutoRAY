// Hard maintenance rules engine - provides evidence-based maintenance intervals
// Used by EvoSync AI to ground predictions in concrete maintenance data

export interface MaintenanceInterval {
  minMiles: number;
  maxMiles: number;
  minMonths: number;
  maxMonths: number;
  description: string;
}

export interface MaintenanceParams {
  fuelType: string;
  oilType?: string;
  drivingBehavior: string;
  drivingEnvironment?: 'city' | 'mixed' | 'highway';
  vehicleAge?: number;
}

// Oil Change Intervals
export function getOilChangeInterval(params: MaintenanceParams): MaintenanceInterval {
  const isAggressive = params.drivingBehavior === 'aggressive';
  const isCity = params.drivingEnvironment === 'city' || params.drivingEnvironment === 'mixed';
  
  // Synthetic oil lasts longer
  const isSynthetic = params.oilType?.toLowerCase().includes('synthetic');
  
  if (isSynthetic) {
    return {
      minMiles: isAggressive || isCity ? 5000 : 7500,
      maxMiles: isAggressive || isCity ? 7500 : 10000,
      minMonths: 3,
      maxMonths: 6,
      description: 'Synthetic oil change interval'
    };
  }
  
  // Conventional oil
  return {
    minMiles: isAggressive ? 2500 : isCity ? 3000 : 5000,
    maxMiles: isAggressive ? 3500 : isCity ? 5000 : 7000,
    minMonths: 2,
    maxMonths: 4,
    description: 'Conventional oil change interval'
  };
}

// Tire Rotation Intervals
export function getTireRotationInterval(params: MaintenanceParams): MaintenanceInterval {
  const isAggressive = params.drivingBehavior === 'aggressive';
  
  return {
    minMiles: isAggressive ? 4000 : 5000,
    maxMiles: isAggressive ? 6000 : 8000,
    minMonths: 3,
    maxMonths: 6,
    description: 'Tire rotation interval'
  };
}

// Brake Service Intervals
export function getBrakeServiceInterval(params: MaintenanceParams): MaintenanceInterval {
  const isCity = params.drivingEnvironment === 'city' || params.drivingEnvironment === 'mixed';
  const isAggressive = params.drivingBehavior === 'aggressive';
  
  if (isCity || isAggressive) {
    return {
      minMiles: 25000,
      maxMiles: 40000,
      minMonths: 12,
      maxMonths: 24,
      description: 'Brake pad/rotor service (city/aggressive driving)'
    };
  }
  
  return {
    minMiles: 40000,
    maxMiles: 70000,
    minMonths: 24,
    maxMonths: 48,
    description: 'Brake pad/rotor service (normal/highway driving)'
  };
}

// Battery Service Intervals
export function getBatteryServiceInterval(params: MaintenanceParams): MaintenanceInterval {
  const vehicleAge = params.vehicleAge || 5;
  const isCold = params.drivingEnvironment === 'city'; // Proxy for harsher conditions
  
  // Battery typically lasts 3-5 years
  const maxLife = isCold ? 4 : 5;
  
  return {
    minMiles: 30000,
    maxMiles: 100000,
    minMonths: Math.max(24, (maxLife - 1) * 12),
    maxMonths: maxLife * 12,
    description: `Battery service (expected life: ${maxLife} years)`
  };
}

// Transmission Service Intervals
export function getTransmissionServiceInterval(params: MaintenanceParams): MaintenanceInterval {
  const isAggressive = params.drivingBehavior === 'aggressive';
  const isCity = params.drivingEnvironment === 'city';
  
  if (isAggressive || isCity) {
    return {
      minMiles: 40000,
      maxMiles: 60000,
      minMonths: 24,
      maxMonths: 36,
      description: 'Transmission fluid service (city/aggressive driving)'
    };
  }
  
  return {
    minMiles: 60000,
    maxMiles: 100000,
    minMonths: 36,
    maxMonths: 60,
    description: 'Transmission fluid service (normal/highway driving)'
  };
}

// Inspection Intervals
export function getInspectionInterval(params: MaintenanceParams): MaintenanceInterval {
  return {
    minMiles: 10000,
    maxMiles: 15000,
    minMonths: 6,
    maxMonths: 12,
    description: 'Routine inspection interval'
  };
}

// Get all intervals for a vehicle
export function getAllMaintenanceIntervals(params: MaintenanceParams): Record<string, MaintenanceInterval> {
  return {
    oil_change: getOilChangeInterval(params),
    tire_rotation: getTireRotationInterval(params),
    brake_service: getBrakeServiceInterval(params),
    battery_service: getBatteryServiceInterval(params),
    transmission_service: getTransmissionServiceInterval(params),
    inspection: getInspectionInterval(params),
  };
}

// Build a formatted string of maintenance rules for the AI system prompt
export function formatMaintenanceRulesForAI(params: MaintenanceParams): string {
  const intervals = getAllMaintenanceIntervals(params);
  const rules = Object.entries(intervals)
    .map(([serviceType, interval]) => 
      `- ${interval.description}: ${interval.minMiles.toLocaleString()}-${interval.maxMiles.toLocaleString()} miles OR ${interval.minMonths}-${interval.maxMonths} months`
    )
    .join('\n');
  
  return `MAINTENANCE INTERVALS FOR THIS VEHICLE:\n${rules}`;
}
