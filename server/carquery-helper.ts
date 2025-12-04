// Helper function to fetch vehicle specs from CarQuery API
export async function fetchFromCarQuery(year: number, make: string, model: string) {
  console.log(`[Performance API] Calling CarQuery for ${year} ${make} ${model}`);
  
  try {
    const params = new URLSearchParams({
      cmd: 'getModel',
      make: make.toLowerCase(),
      model: model.toLowerCase(),
      year: year.toString(),
    });

    const response = await fetch(`https://www.carqueryapi.com/api/0.1/?${params}`, {
      timeout: 5000
    });

    if (!response.ok) {
      throw new Error(`CarQuery API error: ${response.status}`);
    }

    const data = await response.json();
    console.log(`[Performance API] CarQuery Response:`, data);

    if (data.status === 'error') {
      throw new Error(data.message || 'Unknown CarQuery error');
    }

    // Extract specs from CarQuery response
    const specs = {
      horsepower: data.model_engine_power_ps ? Math.round(data.model_engine_power_ps * 0.9863) : undefined,
      torque: data.model_engine_torque_nm ? Math.round(data.model_engine_torque_nm * 0.7376) : undefined,
      curbWeight: data.model_weight_kg ? Math.round(data.model_weight_kg * 2.20462) : undefined,
      engine: data.model_engine_cc && data.model_engine_type 
        ? `${(data.model_engine_cc / 1000).toFixed(1)}L ${data.model_engine_type}`
        : undefined,
      source: 'carquery',
      fetchedAt: new Date().toISOString(),
    };

    console.log(`[Performance API] Extracted Specs:`, specs);
    return specs;
  } catch (error) {
    console.error(`[Performance API] CarQuery fetch failed:`, error);
    return null;
  }
}

// Baseline specs for fallback
export const BASELINE_SPECS: Record<string, any> = {
  "2012-infiniti-g37": {
    horsepower: 328,
    torque: 269,
    engine: "3.7L V6",
    curbWeight: 3760,
    zero60Time: 5.3,
    powerToWeightRatio: 0.0871,
    source: "baseline"
  }
};

export function getBaselineSpecs(year: number, make: string, model: string) {
  const key = `${year}-${make}-${model}`.toLowerCase();
  
  // Try exact match first
  if (BASELINE_SPECS[key]) {
    return BASELINE_SPECS[key];
  }
  
  // Try closest year match
  for (let offset = 1; offset <= 3; offset++) {
    const keyBefore = `${year - offset}-${make}-${model}`.toLowerCase();
    const keyAfter = `${year + offset}-${make}-${model}`.toLowerCase();
    if (BASELINE_SPECS[keyBefore]) return BASELINE_SPECS[keyBefore];
    if (BASELINE_SPECS[keyAfter]) return BASELINE_SPECS[keyAfter];
  }
  
  return null;
}

export function estimatePowerToWeightRatio(hp: number, weight: number): number {
  if (!hp || !weight) return 0;
  return parseFloat((hp / weight).toFixed(4));
}

export function estimate0to60Time(hp: number, torque: number, weight: number): number {
  if (!hp || !weight) return 0;
  const ratio = hp / weight;
  const estimated = 9.5 - (ratio * 1200);
  return parseFloat(Math.max(2.5, Math.min(12.0, estimated)).toFixed(1));
}
