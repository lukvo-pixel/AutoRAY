/**
 * MarketCheck API Service
 * Provides real market-driven vehicle valuations using MarketCheck's ML-powered pricing API
 * Falls back to enhanced internal calculations when API is unavailable
 */

import type { Vehicle, VehicleValuation } from "@shared/schema";

// MarketCheck API configuration
const MARKETCHECK_API_URL = "https://api.marketcheck.com/v2";
const API_KEY = process.env.MARKETCHECK_API_KEY;

// Rate limiting and caching
const REQUEST_TIMEOUT_MS = 10000;
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

// Types for MarketCheck API responses
export interface MarketCheckPriceResponse {
  marketcheck_price: number;
  msrp?: number;
  price_stats?: {
    mean: number;
    median: number;
    std: number;
    min: number;
    max: number;
    count: number;
  };
  comparables?: {
    count: number;
    avg_price: number;
    avg_miles: number;
    listings?: Array<{
      price: number;
      miles: number;
      dealer_type: string;
    }>;
  };
  depreciation?: {
    monthly_rate: number;
    yearly_rate: number;
  };
}

export interface MarketCheckInventoryResponse {
  num_found: number;
  listings: Array<{
    id: string;
    price: number;
    miles: number;
    vin: string;
    dealer_type: string;
    city: string;
    state: string;
  }>;
  stats?: {
    price: {
      mean: number;
      min: number;
      max: number;
    };
    miles: {
      mean: number;
    };
  };
}

export interface ValuationResult {
  success: boolean;
  marketValueNow: number;
  rangeLow: number;
  rangeHigh: number;
  dealerRetailValue: number;
  privatePartyValue: number;
  tradeInValue: number;
  comparablesCount: number;
  avgComparablePrice: number;
  avgComparableMiles: number;
  forecast3Month: number;
  forecast12Month: number;
  forecastTrend: "up" | "down" | "stable";
  monthlyDepreciation: number;
  mileageAdjustmentPerMile: number;
  dataProvider: "marketcheck" | "internal";
  providerConfidence: number;
  rawResponse?: any;
  error?: string;
}

// Depreciation curves by vehicle type (annual rates)
const DEPRECIATION_CURVES: Record<string, number[]> = {
  // Year 1, Year 2, Year 3, Year 4, Year 5, Year 6+
  gas: [0.20, 0.15, 0.12, 0.10, 0.08, 0.06],
  electric: [0.25, 0.20, 0.15, 0.12, 0.10, 0.08],
  hybrid: [0.18, 0.14, 0.11, 0.09, 0.07, 0.05],
  diesel: [0.18, 0.14, 0.11, 0.09, 0.07, 0.05],
  truck: [0.15, 0.12, 0.10, 0.08, 0.06, 0.05],
  suv: [0.18, 0.14, 0.11, 0.09, 0.07, 0.05],
};

// Base MSRP estimates by make/type for fallback calculations
const BASE_MSRP_ESTIMATES: Record<string, number> = {
  // Luxury brands
  "bmw": 55000,
  "mercedes": 58000,
  "mercedes-benz": 58000,
  "audi": 52000,
  "lexus": 50000,
  "porsche": 85000,
  "tesla": 60000,
  "jaguar": 55000,
  "land rover": 65000,
  "infiniti": 48000,
  "acura": 42000,
  "volvo": 45000,
  "cadillac": 50000,
  "lincoln": 48000,
  "genesis": 52000,
  
  // Mid-range brands
  "toyota": 35000,
  "honda": 32000,
  "ford": 38000,
  "chevrolet": 36000,
  "nissan": 30000,
  "hyundai": 28000,
  "kia": 27000,
  "mazda": 30000,
  "subaru": 32000,
  "volkswagen": 33000,
  
  // Budget brands
  "mitsubishi": 25000,
  "chrysler": 32000,
  "dodge": 35000,
  "jeep": 40000,
  "ram": 45000,
  "gmc": 45000,
  "buick": 38000,
};

// Condition multipliers
const CONDITION_MULTIPLIERS: Record<string, number> = {
  "Excellent": 1.08,
  "Good": 1.00,
  "Fair": 0.88,
  "Poor": 0.75,
  "Needs Repair": 0.60,
};

/**
 * Fetch market pricing from MarketCheck API
 */
async function fetchMarketCheckPrice(
  vehicle: Vehicle,
  zipCode: string = "90210"
): Promise<MarketCheckPriceResponse | null> {
  if (!API_KEY) {
    console.log("[MarketCheck] No API key configured, using internal valuation");
    return null;
  }

  if (!vehicle.vin) {
    console.log("[MarketCheck] No VIN available, using internal valuation");
    return null;
  }

  try {
    const params = new URLSearchParams({
      api_key: API_KEY,
      vin: vehicle.vin,
      miles: String(vehicle.currentMileage || 0),
      dealer_type: "franchise",
      zip: zipCode,
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const response = await fetch(
      `${MARKETCHECK_API_URL}/predict/car/us/marketcheck_price/comparables?${params}`,
      {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[MarketCheck] API error ${response.status}: ${errorText}`);
      return null;
    }

    return await response.json();
  } catch (error: any) {
    if (error.name === "AbortError") {
      console.error("[MarketCheck] Request timeout");
    } else {
      console.error("[MarketCheck] API request failed:", error.message);
    }
    return null;
  }
}

/**
 * Search for comparable vehicles in market
 */
async function fetchComparableListings(
  vehicle: Vehicle,
  zipCode: string = "90210",
  radius: number = 100
): Promise<MarketCheckInventoryResponse | null> {
  if (!API_KEY) {
    return null;
  }

  try {
    const params = new URLSearchParams({
      api_key: API_KEY,
      year: String(vehicle.year),
      make: vehicle.make.toLowerCase(),
      model: vehicle.model.toLowerCase(),
      zip: zipCode,
      radius: String(radius),
      rows: "50",
      stats: "price,miles",
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const response = await fetch(
      `${MARKETCHECK_API_URL}/search/car/active?${params}`,
      {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error("[MarketCheck] Comparable listings fetch failed:", error);
    return null;
  }
}

/**
 * Calculate base MSRP estimate for a vehicle
 */
function estimateBaseMsrp(vehicle: Vehicle): number {
  const makeLower = vehicle.make.toLowerCase();
  
  // Check if we have make-specific data
  let baseMsrp = BASE_MSRP_ESTIMATES[makeLower];
  
  if (!baseMsrp) {
    // Default by vehicle type
    switch (vehicle.vehicleType) {
      case "electric":
        baseMsrp = 50000;
        break;
      case "hybrid":
        baseMsrp = 35000;
        break;
      default:
        baseMsrp = 32000;
    }
  }
  
  // Adjust for model hints (SUV, truck keywords)
  const modelLower = vehicle.model.toLowerCase();
  if (modelLower.includes("suv") || modelLower.includes("rav4") || 
      modelLower.includes("crv") || modelLower.includes("pilot") ||
      modelLower.includes("highlander") || modelLower.includes("explorer")) {
    baseMsrp *= 1.15;
  }
  if (modelLower.includes("f-150") || modelLower.includes("silverado") ||
      modelLower.includes("ram") || modelLower.includes("tacoma") ||
      modelLower.includes("tundra")) {
    baseMsrp *= 1.25;
  }
  
  return Math.round(baseMsrp);
}

/**
 * Calculate depreciation based on age using industry curves
 */
function calculateDepreciation(vehicle: Vehicle, baseMsrp: number): number {
  const currentYear = new Date().getFullYear();
  const ageYears = currentYear - vehicle.year;
  
  // Get depreciation curve for vehicle type
  const curveKey = vehicle.vehicleType || "gas";
  const curve = DEPRECIATION_CURVES[curveKey] || DEPRECIATION_CURVES.gas;
  
  let remainingValue = baseMsrp;
  
  for (let year = 0; year < ageYears && year < 15; year++) {
    const yearRate = year < curve.length ? curve[year] : curve[curve.length - 1];
    remainingValue *= (1 - yearRate);
  }
  
  return Math.round(remainingValue);
}

/**
 * Calculate mileage adjustment
 */
function calculateMileageAdjustment(
  vehicle: Vehicle,
  baseValue: number
): { adjustedValue: number; adjustmentPerMile: number } {
  const currentYear = new Date().getFullYear();
  const ageYears = Math.max(1, currentYear - vehicle.year);
  const mileage = vehicle.currentMileage || 0;
  
  // Expected annual mileage: 12,000 miles
  const expectedMileage = ageYears * 12000;
  const mileageDiff = mileage - expectedMileage;
  
  // Value adjustment per 1,000 miles over/under expected
  // Typical: -$50 to -$100 per 1,000 miles over expected
  const adjustmentPer1000Miles = Math.round(baseValue * 0.002); // 0.2% per 1,000 miles
  
  const totalAdjustment = (mileageDiff / 1000) * adjustmentPer1000Miles;
  
  // Cap adjustment at ±20% of base value
  const cappedAdjustment = Math.max(
    -baseValue * 0.20,
    Math.min(baseValue * 0.10, -totalAdjustment)
  );
  
  return {
    adjustedValue: Math.round(baseValue + cappedAdjustment),
    adjustmentPerMile: Math.round(adjustmentPer1000Miles / 1000 * 100), // in cents
  };
}

/**
 * Apply condition adjustment
 */
function applyConditionAdjustment(
  value: number,
  condition: string | null | undefined
): number {
  const multiplier = CONDITION_MULTIPLIERS[condition || "Good"] || 1.0;
  return Math.round(value * multiplier);
}

/**
 * Calculate value ranges
 */
function calculateValueRanges(
  marketValue: number,
  comparablesCount: number
): { low: number; high: number; confidence: number } {
  // More comparables = tighter range, higher confidence
  const spreadFactor = comparablesCount > 20 
    ? 0.08 
    : comparablesCount > 10 
      ? 0.12 
      : comparablesCount > 5 
        ? 0.15 
        : 0.20;
  
  const confidence = comparablesCount > 20 
    ? 90 
    : comparablesCount > 10 
      ? 80 
      : comparablesCount > 5 
        ? 70 
        : 60;
  
  return {
    low: Math.round(marketValue * (1 - spreadFactor)),
    high: Math.round(marketValue * (1 + spreadFactor)),
    confidence,
  };
}

/**
 * Calculate dealer, private party, and trade-in values
 */
function calculateTransactionValues(
  marketValue: number
): { dealer: number; privateParty: number; tradeIn: number } {
  return {
    dealer: Math.round(marketValue * 1.12), // Dealer markup ~12%
    privateParty: marketValue,
    tradeIn: Math.round(marketValue * 0.82), // Trade-in discount ~18%
  };
}

/**
 * Calculate future value forecasts
 */
function calculateForecasts(
  vehicle: Vehicle,
  currentValue: number
): { month3: number; month12: number; trend: "up" | "down" | "stable"; monthlyDepreciation: number } {
  const curveKey = vehicle.vehicleType || "gas";
  const curve = DEPRECIATION_CURVES[curveKey] || DEPRECIATION_CURVES.gas;
  
  const currentYear = new Date().getFullYear();
  const ageYears = currentYear - vehicle.year;
  const yearIndex = Math.min(ageYears, curve.length - 1);
  
  // Monthly depreciation rate
  const annualRate = curve[yearIndex];
  const monthlyRate = annualRate / 12;
  const monthlyDepreciation = Math.round(currentValue * monthlyRate);
  
  // 3-month and 12-month forecasts
  const month3 = Math.round(currentValue * Math.pow(1 - monthlyRate, 3));
  const month12 = Math.round(currentValue * (1 - annualRate));
  
  // Trend based on depreciation rate
  const trend: "up" | "down" | "stable" = 
    annualRate > 0.12 ? "down" : 
    annualRate < 0.05 ? "stable" : 
    "down";
  
  return { month3, month12, trend, monthlyDepreciation };
}

/**
 * Main valuation function - combines API data with internal calculations
 */
export async function getVehicleValuation(
  vehicle: Vehicle,
  zipCode?: string
): Promise<ValuationResult> {
  const userZip = zipCode || "90210"; // Default to LA area for broad market
  
  // Try MarketCheck API first
  let apiResponse: MarketCheckPriceResponse | null = null;
  let comparablesResponse: MarketCheckInventoryResponse | null = null;
  
  if (API_KEY && vehicle.vin) {
    [apiResponse, comparablesResponse] = await Promise.all([
      fetchMarketCheckPrice(vehicle, userZip),
      fetchComparableListings(vehicle, userZip),
    ]);
  }
  
  // If API succeeded, use that data
  if (apiResponse?.marketcheck_price) {
    console.log(`[Valuation] MarketCheck data received for ${vehicle.make} ${vehicle.model}`);
    
    const marketValue = apiResponse.marketcheck_price;
    const comparablesCount = apiResponse.comparables?.count || comparablesResponse?.num_found || 0;
    const avgComparablePrice = apiResponse.comparables?.avg_price || 
      comparablesResponse?.stats?.price?.mean || marketValue;
    const avgComparableMiles = apiResponse.comparables?.avg_miles ||
      comparablesResponse?.stats?.miles?.mean || vehicle.currentMileage || 0;
    
    // Calculate derived values
    const { low, high, confidence } = calculateValueRanges(marketValue, comparablesCount);
    const transactionValues = calculateTransactionValues(marketValue);
    const forecasts = calculateForecasts(vehicle, marketValue);
    const { adjustmentPerMile } = calculateMileageAdjustment(vehicle, marketValue);
    
    return {
      success: true,
      marketValueNow: Math.round(marketValue * 100), // Convert to cents
      rangeLow: Math.round(low * 100),
      rangeHigh: Math.round(high * 100),
      dealerRetailValue: Math.round(transactionValues.dealer * 100),
      privatePartyValue: Math.round(transactionValues.privateParty * 100),
      tradeInValue: Math.round(transactionValues.tradeIn * 100),
      comparablesCount,
      avgComparablePrice: Math.round(avgComparablePrice * 100),
      avgComparableMiles: Math.round(avgComparableMiles),
      forecast3Month: Math.round(forecasts.month3 * 100),
      forecast12Month: Math.round(forecasts.month12 * 100),
      forecastTrend: forecasts.trend,
      monthlyDepreciation: Math.round(forecasts.monthlyDepreciation * 100),
      mileageAdjustmentPerMile: adjustmentPerMile,
      dataProvider: "marketcheck",
      providerConfidence: confidence,
      rawResponse: apiResponse,
    };
  }
  
  // Fallback to internal calculations
  console.log(`[Valuation] Using internal valuation for ${vehicle.make} ${vehicle.model}`);
  
  const baseMsrp = estimateBaseMsrp(vehicle);
  const depreciatedValue = calculateDepreciation(vehicle, baseMsrp);
  const { adjustedValue, adjustmentPerMile } = calculateMileageAdjustment(vehicle, depreciatedValue);
  const conditionAdjustedValue = applyConditionAdjustment(adjustedValue, vehicle.condition);
  
  const { low, high, confidence } = calculateValueRanges(conditionAdjustedValue, 0);
  const transactionValues = calculateTransactionValues(conditionAdjustedValue);
  const forecasts = calculateForecasts(vehicle, conditionAdjustedValue);
  
  return {
    success: true,
    marketValueNow: Math.round(conditionAdjustedValue * 100),
    rangeLow: Math.round(low * 100),
    rangeHigh: Math.round(high * 100),
    dealerRetailValue: Math.round(transactionValues.dealer * 100),
    privatePartyValue: Math.round(transactionValues.privateParty * 100),
    tradeInValue: Math.round(transactionValues.tradeIn * 100),
    comparablesCount: 0,
    avgComparablePrice: Math.round(conditionAdjustedValue * 100),
    avgComparableMiles: vehicle.currentMileage || 0,
    forecast3Month: Math.round(forecasts.month3 * 100),
    forecast12Month: Math.round(forecasts.month12 * 100),
    forecastTrend: forecasts.trend,
    monthlyDepreciation: Math.round(forecasts.monthlyDepreciation * 100),
    mileageAdjustmentPerMile: adjustmentPerMile,
    dataProvider: "internal",
    providerConfidence: confidence,
  };
}

/**
 * Check if valuation needs refresh based on staleness rules
 */
export function shouldRefreshValuation(
  valuation: VehicleValuation | null,
  currentMileage: number
): boolean {
  if (!valuation) return true;
  
  // Check time-based staleness (7 days)
  const lastRefresh = valuation.lastRefreshAt;
  if (lastRefresh) {
    const daysSinceRefresh = (Date.now() - new Date(lastRefresh).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceRefresh >= 7) return true;
  }
  
  // Check mileage-based staleness (+3,000 miles)
  const lastMileage = valuation.lastRefreshMileage || 0;
  if (currentMileage - lastMileage >= 3000) return true;
  
  return false;
}

/**
 * Calculate next refresh date (7 days from now)
 */
export function calculateNextRefreshDate(): Date {
  const nextRefresh = new Date();
  nextRefresh.setDate(nextRefresh.getDate() + 7);
  return nextRefresh;
}
