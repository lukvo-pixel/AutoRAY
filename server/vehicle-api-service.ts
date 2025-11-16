// NHTSA vPIC Vehicle API Service
// Provides free access to government vehicle database
// VIN decoding, vehicle specs, makes/models database

interface VINDecodeResult {
  VIN: string;
  Make: string;
  Model: string;
  ModelYear: string;
  VehicleType: string;
  BodyClass: string;
  EngineModel: string;
  EngineCylinders: string;
  EngineHP: string;
  FuelTypePrimary: string;
  DriveType: string;
  Transmission: string;
  ManufacturerName: string;
  PlantCity: string;
  PlantCountry: string;
  ErrorCode: string;
  ErrorText: string;
  [key: string]: string;
}

interface VehicleMake {
  Make_ID: number;
  Make_Name: string;
}

interface VehicleModel {
  Make_ID: number;
  Make_Name: string;
  Model_ID: number;
  Model_Name: string;
}

const NHTSA_BASE_URL = "https://vpic.nhtsa.dot.gov/api";

/**
 * Decode a VIN and get detailed vehicle information
 * Returns null only on actual API failures (network errors, invalid response format)
 * Returns the result even if some fields are empty - let the caller decide if it's useful
 */
export async function decodeVIN(vin: string, modelYear?: number): Promise<VINDecodeResult | null> {
  try {
    // Validate VIN length first
    if (!vin || vin.length !== 17) {
      console.error("Invalid VIN length:", vin?.length);
      return null;
    }

    const url = modelYear
      ? `${NHTSA_BASE_URL}/vehicles/DecodeVinValues/${vin}?format=json&modelyear=${modelYear}`
      : `${NHTSA_BASE_URL}/vehicles/DecodeVinValues/${vin}?format=json`;
    
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`NHTSA API error: ${response.status}`);
      return null;
    }

    const data = await response.json();
    if (data.Results && data.Results.length > 0) {
      const result = data.Results[0] as VINDecodeResult;
      
      // Only check for explicit NHTSA API errors (ErrorCode "1" or higher)
      // Don't reject results just because some fields are empty
      if (result.ErrorCode && parseInt(result.ErrorCode || "0") > 0) {
        console.error("NHTSA VIN decode error:", result.ErrorText || result.ErrorCode);
        // Still return the result so caller can see ErrorText
        return result;
      }

      return result;
    }
    
    return null;
  } catch (error) {
    console.error("Error decoding VIN:", error);
    return null;
  }
}

/**
 * Get all vehicle makes
 */
export async function getAllMakes(): Promise<VehicleMake[]> {
  try {
    const url = `${NHTSA_BASE_URL}/vehicles/GetAllMakes?format=json`;
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error(`NHTSA API error: ${response.status}`);
      return [];
    }

    const data = await response.json();
    return (data.Results || []) as VehicleMake[];
  } catch (error) {
    console.error("Error fetching makes:", error);
    return [];
  }
}

/**
 * Get models for a specific make
 */
export async function getModelsForMake(make: string): Promise<VehicleModel[]> {
  try {
    const url = `${NHTSA_BASE_URL}/vehicles/GetModelsForMake/${encodeURIComponent(make)}?format=json`;
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error(`NHTSA API error: ${response.status}`);
      return [];
    }

    const data = await response.json();
    return (data.Results || []) as VehicleModel[];
  } catch (error) {
    console.error("Error fetching models:", error);
    return [];
  }
}

/**
 * Get makes for a specific vehicle type (car, truck, SUV, etc.)
 */
export async function getMakesForVehicleType(vehicleType: string): Promise<VehicleMake[]> {
  try {
    const url = `${NHTSA_BASE_URL}/vehicles/GetMakesForVehicleType/${encodeURIComponent(vehicleType)}?format=json`;
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error(`NHTSA API error: ${response.status}`);
      return [];
    }

    const data = await response.json();
    return (data.Results || []) as VehicleMake[];
  } catch (error) {
    console.error("Error fetching makes for vehicle type:", error);
    return [];
  }
}

/**
 * Format VIN decode result into a readable summary
 * Builds summary from whatever fields are available
 */
export function formatVINResult(result: VINDecodeResult | null): string {
  if (!result) {
    return "No vehicle data available";
  }

  const parts: string[] = [];
  
  // Try to build basic vehicle identity
  if (result.ModelYear && result.ModelYear !== "Not Applicable") parts.push(result.ModelYear);
  if (result.Make && result.Make !== "Not Applicable") parts.push(result.Make);
  if (result.Model && result.Model !== "Not Applicable") parts.push(result.Model);
  
  // If no basic info, try manufacturer or vehicle type
  if (parts.length === 0) {
    if (result.ManufacturerName && result.ManufacturerName !== "Not Applicable") {
      parts.push(result.ManufacturerName);
    }
    if (result.VehicleType && result.VehicleType !== "Not Applicable") {
      parts.push(result.VehicleType);
    }
  }

  // If still nothing, indicate incomplete data
  if (parts.length === 0) {
    return "Partial data: " + (result.VIN || "Unknown VIN");
  }

  let summary = parts.join(" ");
  
  const details: string[] = [];
  if (result.VehicleType && result.VehicleType !== "Not Applicable" && !parts.includes(result.VehicleType)) {
    details.push(`Type: ${result.VehicleType}`);
  }
  if (result.BodyClass && result.BodyClass !== "Not Applicable") details.push(`Body: ${result.BodyClass}`);
  if (result.EngineModel && result.EngineModel !== "Not Applicable") details.push(`Engine: ${result.EngineModel}`);
  if (result.EngineCylinders && result.EngineCylinders !== "Not Applicable") details.push(`${result.EngineCylinders} cyl`);
  if (result.EngineHP && result.EngineHP !== "Not Applicable") details.push(`${result.EngineHP} HP`);
  if (result.FuelTypePrimary && result.FuelTypePrimary !== "Not Applicable") details.push(`${result.FuelTypePrimary}`);
  if (result.DriveType && result.DriveType !== "Not Applicable") details.push(`${result.DriveType}`);
  if (result.Transmission && result.Transmission !== "Not Applicable") details.push(`${result.Transmission}`);
  
  if (details.length > 0) {
    summary += " - " + details.join(", ");
  }
  
  return summary;
}
