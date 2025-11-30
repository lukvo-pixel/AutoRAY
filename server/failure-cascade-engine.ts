// PHASE 4: Failure Cascade Engine
// Detects related systems that are at higher risk due to primary component failure
// Reference: EVOSYNC_AI_INTELLIGENCE_ANALYSIS.md - Problem 6

export interface FailureNode {
  component: string;
  relatedComponents: string[];
  cascadeMultiplier: number; // 1.05 = +5% risk multiplier for related components
}

/**
 * Failure cascade relationships
 * When one component is at high risk, bump related components' risk by cascade multiplier
 * Example: worn suspension → uneven tire wear, so tire system gets +10% risk
 */
export const FAILURE_CASCADE_MAP: Record<string, FailureNode> = {
  suspension_components: {
    component: "suspension_components",
    relatedComponents: ["tires", "brakes", "steering_alignment"],
    cascadeMultiplier: 1.1, // +10%
  },
  brake_fluid: {
    component: "brake_fluid",
    relatedComponents: ["brake_pads", "rotors", "brake_lines"],
    cascadeMultiplier: 1.15, // +15%
  },
  coolant_system: {
    component: "coolant_system",
    relatedComponents: ["engine_head_gasket", "water_pump", "radiator"],
    cascadeMultiplier: 1.12, // +12%
  },
  charging_system: {
    component: "charging_system",
    relatedComponents: ["battery", "starting_system", "alternator"],
    cascadeMultiplier: 1.1, // +10%
  },
  transmission_fluid: {
    component: "transmission_fluid",
    relatedComponents: ["transmission_solenoids", "torque_converter"],
    cascadeMultiplier: 1.08, // +8%
  },
  serpentine_belt: {
    component: "serpentine_belt",
    relatedComponents: [
      "alternator",
      "water_pump",
      "power_steering_pump",
      "ac_compressor",
    ],
    cascadeMultiplier: 1.15, // +15% - belt drives multiple systems
  },
  engine_oil: {
    component: "engine_oil",
    relatedComponents: [
      "turbocharger",
      "piston_rings",
      "valve_lifters",
    ],
    cascadeMultiplier: 1.1, // +10%
  },
  spark_plugs: {
    component: "spark_plugs",
    relatedComponents: ["ignition_coils", "fuel_injectors"],
    cascadeMultiplier: 1.08, // +8%
  },
};

/**
 * Apply cascade risk multiplier to related components
 * @param primaryComponentRisk Risk score of the primary component
 * @param primaryComponent Name of primary component with high risk
 * @param targetComponent Component to check for cascade effect
 * @returns Cascade risk adjustment factor (1.0 = no change, 1.15 = +15%)
 */
export function calculateCascadeMultiplier(
  primaryComponentRisk: number,
  primaryComponent: string,
  targetComponent: string
): number {
  const cascadeNode = FAILURE_CASCADE_MAP[primaryComponent];

  // No cascade if primary component not in map, or target not in related list
  if (!cascadeNode || !cascadeNode.relatedComponents.includes(targetComponent)) {
    return 1.0;
  }

  // Only apply cascade if primary risk is high (>60%)
  if (primaryComponentRisk < 60) {
    return 1.0;
  }

  // Higher primary risk = stronger cascade effect
  // At 60% risk: 1x multiplier
  // At 100% risk: full multiplier
  const riskFraction = (primaryComponentRisk - 60) / 40; // 0 to 1
  const adjustedMultiplier =
    1.0 + (cascadeNode.cascadeMultiplier - 1.0) * riskFraction;

  return adjustedMultiplier;
}

/**
 * Adjust prediction risk based on cascade effects from other components
 * @param component Component to adjust risk for
 * @param allPredictions Array of all predictions (to check for related high-risk components)
 * @returns Risk adjustment factor
 */
export function applyAllCascades(
  component: string,
  allPredictions: Array<{ componentName: string; failureRiskPercent: number }>
): number {
  let cascadeMultiplier = 1.0;

  // CRITICAL FIX: Ensure allPredictions is a valid array before iterating
  if (!allPredictions || !Array.isArray(allPredictions) || allPredictions.length === 0) {
    return cascadeMultiplier;
  }

  // Check all predictions for related components at high risk
  for (const prediction of allPredictions) {
    if (!prediction || !prediction.componentName) continue;
    const adjustment = calculateCascadeMultiplier(
      prediction.failureRiskPercent || 0,
      prediction.componentName,
      component
    );
    cascadeMultiplier = Math.max(cascadeMultiplier, adjustment);
  }

  return cascadeMultiplier;
}

/**
 * Apply cascade adjustment to risk score and add cascade note
 */
export function adjustRiskWithCascades(
  baseRisk: number,
  component: string,
  allPredictions: Array<{ componentName: string; failureRiskPercent: number }>
): { adjustedRisk: number; cascadeNote?: string } {
  const multiplier = applyAllCascades(component, allPredictions);

  if (multiplier === 1.0) {
    return { adjustedRisk: baseRisk };
  }

  const adjustedRisk = Math.min(99, Math.round(baseRisk * multiplier));
  const riskIncrease = adjustedRisk - baseRisk;

  // Find which component caused the increase
  let cascadeNote: string | undefined;
  if (Array.isArray(allPredictions) && allPredictions.length > 0) {
    const causingComponent = allPredictions.find((p) => {
      if (!p || !p.componentName) return false;
      const adj = calculateCascadeMultiplier(
        p.failureRiskPercent || 0,
        p.componentName,
        component
      );
      return adj > 1.0;
    });

    if (causingComponent && riskIncrease > 0) {
      cascadeNote = `Risk increased by ${riskIncrease}% due to potential cascade from ${causingComponent.componentName}`;
    }
  }

  return { adjustedRisk, cascadeNote };
}
