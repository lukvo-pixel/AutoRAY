/**
 * System ID map for connecting Vehicle System Health with VizoTech Knowledge Grid
 * Each system name maps to a unique identifier used across the application
 */
export const SYSTEM_MAP: Record<string, string> = {
  brakes: "brake-system",
  "brakes system": "brake-system",
  cooling: "cooling-system",
  "cooling system": "cooling-system",
  electrical: "electrical-system",
  engine: "engine-system",
  exhaust: "exhaust-system",
  "exhaust system": "exhaust-system",
  fuel: "fuel-system",
  "fuel system": "fuel-system",
  steering: "steering-system",
  suspension: "suspension-system",
  tires: "tire-system",
  transmission: "transmission-system",
  ignition: "ignition-system",
  intake: "intake-air-system",
  "intake air": "intake-air-system",
  hvac: "hvac-system",
  "air conditioning": "hvac-system",
  battery: "electrical-system",
  alternator: "electrical-system",
};

/**
 * Get system ID from system name
 * Handles various naming conventions
 */
export function getSystemId(name: string): string | null {
  const normalized = name.toLowerCase().trim();
  return SYSTEM_MAP[normalized] || null;
}
