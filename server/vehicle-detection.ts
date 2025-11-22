import {
  detectVehicleType,
  detectEngineType,
  estimateMileageFromYear,
} from "./vehicle-fallback-data";

export interface DetectedVehicleData {
  make: string;
  model: string;
  year: number;
  vehicleType: "gas" | "electric" | "hybrid";
  engineType?: string;
  estimatedMileage?: number;
  confidence: number; // 0-100
  source: "vin" | "text" | "form" | "clip" | "partial";
}

// Extract vehicle information from text input
export function detectVehicleFromText(text: string): DetectedVehicleData | null {
  const textLower = text.toLowerCase();
  
  // Try to extract year
  const yearMatch = textLower.match(/\b(19|20)\d{2}\b/);
  const year = yearMatch ? parseInt(yearMatch[0]) : null;
  
  // Common car make patterns
  const makePatterns = [
    "toyota", "honda", "ford", "chevrolet", "chevy", "nissan", "bmw", "mercedes",
    "audi", "tesla", "volkswagen", "vw", "hyundai", "kia", "mazda", "subaru",
    "lexus", "acura", "infiniti", "cadillac", "dodge", "ram", "jeep", "gmc",
    "porsche", "ferrari", "lamborghini", "mclaren", "aston martin", "bentley",
    "rolls-royce", "land rover", "range rover", "jaguar", "volvo", "mini",
    "fiat", "alfa romeo", "buick", "chrysler", "lincoln", "genesis"
  ];
  
  let detectedMake: string | null = null;
  for (const make of makePatterns) {
    if (textLower.includes(make)) {
      detectedMake = make === "chevy" ? "Chevrolet" : 
                     make === "vw" ? "Volkswagen" :
                     make.split(' ').map(word => 
                       word.charAt(0).toUpperCase() + word.slice(1)
                     ).join(' ');
      break;
    }
  }
  
  if (!detectedMake) return null;
  
  // Try to extract model (words after make)
  const makeIndex = textLower.indexOf(detectedMake.toLowerCase());
  const afterMake = text.slice(makeIndex + detectedMake.length).trim();
  const modelMatch = afterMake.match(/^([a-z0-9\-]+(?:\s+[a-z0-9\-]+)?)/i);
  const model = modelMatch ? modelMatch[1].trim() : "Unknown Model";
  
  const finalYear = year || new Date().getFullYear() - 3; // Default to 3 years ago if not found
  const vehicleType = detectVehicleType(detectedMake, model);
  const engineType = detectEngineType(detectedMake, model, finalYear);
  
  return {
    make: detectedMake,
    model: model,
    year: finalYear,
    vehicleType,
    engineType,
    estimatedMileage: estimateMileageFromYear(finalYear),
    confidence: year && model !== "Unknown Model" ? 85 : 60,
    source: "text"
  };
}

// Enrich partial vehicle data with intelligent defaults
export function enrichVehicleData(partial: {
  make?: string;
  model?: string;
  year?: number;
  vehicleType?: string;
  currentMileage?: number;
  engineType?: string;
}): {
  make: string;
  model: string;
  year: number;
  vehicleType: "gas" | "electric" | "hybrid";
  currentMileage: number;
  engineType: string;
  oilType: string;
  drivingBehavior: string;
  wasEnriched: boolean;
  enrichedFields: string[];
} {
  const enrichedFields: string[] = [];
  let wasEnriched = false;
  
  // Default values
  let make = partial.make || "Generic";
  let model = partial.model || "Vehicle";
  let year = partial.year || new Date().getFullYear() - 5;
  
  // Detect or use provided vehicle type
  let vehicleType: "gas" | "electric" | "hybrid";
  if (partial.vehicleType === "gas" || partial.vehicleType === "electric" || partial.vehicleType === "hybrid") {
    vehicleType = partial.vehicleType;
  } else {
    vehicleType = detectVehicleType(make, model);
    enrichedFields.push("vehicleType");
    wasEnriched = true;
  }
  
  // Estimate mileage if not provided
  let currentMileage = partial.currentMileage;
  if (!currentMileage || currentMileage === 0) {
    currentMileage = estimateMileageFromYear(year);
    enrichedFields.push("currentMileage");
    wasEnriched = true;
  }
  
  // Detect engine type if not provided
  let engineType = partial.engineType;
  if (!engineType) {
    engineType = detectEngineType(make, model, year);
    enrichedFields.push("engineType");
    wasEnriched = true;
  }
  
  // Determine oil type based on vehicle type and year
  let oilType: string;
  if (vehicleType === "electric") {
    oilType = "n/a";
  } else if (vehicleType === "hybrid" || year >= 2015) {
    oilType = "full_synthetic";
  } else if (year >= 2010) {
    oilType = "synthetic_blend";
  } else {
    oilType = "conventional";
  }
  enrichedFields.push("oilType");
  wasEnriched = true;
  
  // Estimate driving behavior (default to normal)
  const drivingBehavior = "normal";
  
  return {
    make,
    model,
    year,
    vehicleType,
    currentMileage,
    engineType,
    oilType,
    drivingBehavior,
    wasEnriched,
    enrichedFields
  };
}

// Parse VIN-decoded data and enrich
export function parseVinDecodedData(vinData: any): DetectedVehicleData {
  const make = vinData.Make || "Unknown";
  const model = vinData.Model || "Unknown";
  const year = parseInt(vinData.ModelYear) || new Date().getFullYear();
  
  const vehicleType = detectVehicleType(make, model);
  const engineType = vinData.EngineConfiguration || detectEngineType(make, model, year);
  
  return {
    make,
    model,
    year,
    vehicleType,
    engineType,
    estimatedMileage: estimateMileageFromYear(year),
    confidence: 95,
    source: "vin"
  };
}

// Detect vehicle from Vizo clip metadata
export function detectVehicleFromClipMetadata(metadata: {
  description?: string;
  title?: string;
  tags?: string[];
}): DetectedVehicleData | null {
  // Combine all text sources
  const allText = [
    metadata.description || "",
    metadata.title || "",
    ...(metadata.tags || [])
  ].join(" ");
  
  return detectVehicleFromText(allText);
}

// Auto-detect and register vehicle from any source
export async function autoDetectAndEnrichVehicle(input: {
  text?: string;
  vin?: string;
  vinData?: any;
  make?: string;
  model?: string;
  year?: number;
  vehicleType?: string;
  currentMileage?: number;
  clipMetadata?: { description?: string; title?: string; tags?: string[] };
}): Promise<{
  detected: boolean;
  enriched: {
    make: string;
    model: string;
    year: number;
    vehicleType: "gas" | "electric" | "hybrid";
    currentMileage: number;
    engineType: string;
    oilType: string;
    drivingBehavior: string;
  };
  confidence: number;
  source: string;
  enrichedFields: string[];
}> {
  let detectedData: DetectedVehicleData | null = null;
  
  // Priority 1: VIN decoded data (highest confidence)
  if (input.vinData) {
    detectedData = parseVinDecodedData(input.vinData);
  }
  
  // Priority 2: Clip metadata detection
  if (!detectedData && input.clipMetadata) {
    detectedData = detectVehicleFromClipMetadata(input.clipMetadata);
  }
  
  // Priority 3: Text-based detection
  if (!detectedData && input.text) {
    detectedData = detectVehicleFromText(input.text);
  }
  
  // Priority 4: Partial data enrichment
  const partial = {
    make: detectedData?.make || input.make,
    model: detectedData?.model || input.model,
    year: detectedData?.year || input.year,
    vehicleType: detectedData?.vehicleType || input.vehicleType,
    currentMileage: detectedData?.estimatedMileage || input.currentMileage,
    engineType: detectedData?.engineType,
  };
  
  const enriched = enrichVehicleData(partial);
  
  return {
    detected: !!detectedData,
    enriched: {
      make: enriched.make,
      model: enriched.model,
      year: enriched.year,
      vehicleType: enriched.vehicleType,
      currentMileage: enriched.currentMileage,
      engineType: enriched.engineType,
      oilType: enriched.oilType,
      drivingBehavior: enriched.drivingBehavior,
    },
    confidence: detectedData?.confidence || 50,
    source: detectedData?.source || "partial",
    enrichedFields: enriched.enrichedFields,
  };
}
