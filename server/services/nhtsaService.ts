import pRetry from 'p-retry';
import pLimit from 'p-limit';

// Rate limiter: max 2 concurrent NHTSA requests
const nhtsaRateLimiter = pLimit(2);

// Simple in-memory cache to prevent duplicate requests within same session
const requestCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour in-memory cache

function getCachedRequest(key: string): any | null {
  const cached = requestCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }
  requestCache.delete(key);
  return null;
}

function setCachedRequest(key: string, data: any): void {
  requestCache.set(key, { data, timestamp: Date.now() });
}

export interface NhtsaVinDecodeResult {
  make: string;
  model: string;
  year: number;
  vehicleType: string;
  fuelType: string;
  engineCylinders: string;
  engineDisplacement: string;
  driveType: string;
  transmissionType: string;
  bodyClass: string;
  doors: string;
  plantCountry: string;
  plantCity: string;
  manufacturerName: string;
  errorCode: string;
  errorText: string;
}

export interface NhtsaRecall {
  campaignNumber: string;
  recallDate: string;
  component: string;
  summary: string;
  consequence: string;
  remedy: string;
  manufacturer: string;
}

export interface NhtsaSafetyRating {
  overallRating: string;
  frontCrashRating: string;
  sideCrashRating: string;
  rolloverRating: string;
  overallFrontCrashDriversideRating: string;
  overallFrontCrashPassengersideRating: string;
  overallSideCrashDriversideRating: string;
  overallSideCrashPassengersideRating: string;
  vehicleId: number;
  vehicleDescription: string;
}

export interface NhtsaComplaint {
  odiNumber: string;
  manufacturer: string;
  crash: boolean;
  fire: boolean;
  numberOfInjuries: number;
  numberOfDeaths: number;
  dateOfIncident: string;
  dateComplaintFiled: string;
  components: string;
  summary: string;
  products: string;
}

export interface NhtsaInvestigation {
  investigationId: string;
  manufacturer: string;
  subject: string;
  components: string;
  summary: string;
  consequence: string;
  correctedAction: string;
  openedDate: string;
  closedDate: string;
  investigationType: string;
  potentialNumberOfUnitsAffected: number;
}

export interface NhtsaCommunication {
  communicationNumber: string;
  manufacturer: string;
  type: string;
  dateAdded: string;
  subject: string;
  summary: string;
  components: string;
}

export interface NhtsaCrashTest {
  vehicleId: number;
  vehicleDescription: string;
  overallRating: string;
  frontCrashDriverside: string;
  frontCrashPassengerside: string;
  sideCrashDriverside: string;
  sideCrashPassengerside: string;
  sidePoleDriverside: string;
  rolloverRating: string;
  rolloverPossibility: number;
  dynamicTipResult: string;
  sideBarrierDriversideRating: string;
  sideBarrierPassengersideRating: string;
  combinedSideBarrierPoleDriversideRating: string;
  combinedSideBarrierPolePassengersideRating: string;
  nhtsa5StarOverall: boolean;
}

export interface NhtsaData {
  vinDecoded: NhtsaVinDecodeResult | null;
  recalls: NhtsaRecall[];
  safetyRatings: NhtsaSafetyRating | null;
  complaints: NhtsaComplaint[];
  investigations: NhtsaInvestigation[];
  communications: NhtsaCommunication[];
  crashTests: NhtsaCrashTest | null;
  lastUpdated: Date;
}

const NHTSA_VIN_DECODE_URL = 'https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended';
const NHTSA_RECALLS_URL = 'https://api.nhtsa.gov/recalls/vehicles';
const NHTSA_SAFETY_RATINGS_URL = 'https://api.nhtsa.gov/SafetyRatings';
const NHTSA_COMPLAINTS_URL = 'https://api.nhtsa.gov/complaints/complaintsByVehicle';
const NHTSA_INVESTIGATIONS_URL = 'https://api.nhtsa.gov/recalls/investigationsByMakeModel';
const NHTSA_COMMUNICATIONS_URL = 'https://api.nhtsa.gov/recalls/communicationsByMakeModel';

async function fetchWithRetry(url: string, cacheKey?: string): Promise<any> {
  // Check in-memory cache first
  if (cacheKey) {
    const cached = getCachedRequest(cacheKey);
    if (cached) {
      console.log(`[NHTSA] Using cached response for: ${cacheKey}`);
      return cached;
    }
  }

  // Use rate limiter to prevent overwhelming the API
  return nhtsaRateLimiter(async () => {
    return pRetry(
      async () => {
        const response = await fetch(url, {
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'EvoSync/1.0 (AutoRAY Automotive Platform)',
          },
          signal: AbortSignal.timeout(15000), // 15 second timeout
        });
        
        // Handle rate limiting specifically
        if (response.status === 403 || response.status === 429) {
          console.log(`[NHTSA] Rate limited (${response.status}), will retry with backoff`);
          throw new Error(`NHTSA API rate limited: ${response.status}`);
        }
        
        if (!response.ok) {
          throw new Error(`NHTSA API error: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        
        // Cache successful response
        if (cacheKey) {
          setCachedRequest(cacheKey, data);
        }
        
        return data;
      },
      {
        retries: 2, // Reduced retries to avoid hammering the API
        minTimeout: 2000, // Start with 2 second delay
        maxTimeout: 10000, // Max 10 second delay
        factor: 3, // Exponential backoff factor
        randomize: true, // Add jitter
        onFailedAttempt: (error) => {
          console.log(`[NHTSA] API attempt ${error.attemptNumber} failed. ${error.retriesLeft} retries left.`);
        },
      }
    );
  });
}

export async function decodeVin(vin: string): Promise<NhtsaVinDecodeResult | null> {
  if (!vin || vin.length !== 17) {
    console.log('Invalid VIN provided for decoding:', vin);
    return null;
  }

  try {
    const url = `${NHTSA_VIN_DECODE_URL}/${vin}?format=json`;
    const data = await fetchWithRetry(url, `vin-decode:${vin}`);
    
    if (!data.Results || data.Results.length === 0) {
      console.log('No results from VIN decode for:', vin);
      return null;
    }

    const result = data.Results[0];
    
    if (result.ErrorCode && result.ErrorCode !== '0') {
      console.log('VIN decode error:', result.ErrorText);
      return null;
    }

    return {
      make: normalizeString(result.Make),
      model: normalizeString(result.Model),
      year: parseInt(result.ModelYear) || 0,
      vehicleType: normalizeString(result.VehicleType),
      fuelType: normalizeString(result.FuelTypePrimary),
      engineCylinders: normalizeString(result.EngineCylinders),
      engineDisplacement: normalizeString(result.DisplacementL),
      driveType: normalizeString(result.DriveType),
      transmissionType: normalizeString(result.TransmissionStyle),
      bodyClass: normalizeString(result.BodyClass),
      doors: normalizeString(result.Doors),
      plantCountry: normalizeString(result.PlantCountry),
      plantCity: normalizeString(result.PlantCity),
      manufacturerName: normalizeString(result.Manufacturer),
      errorCode: result.ErrorCode || '0',
      errorText: result.ErrorText || '',
    };
  } catch (error: any) {
    console.error('Error decoding VIN:', error);
    return null;
  }
}

export async function getRecalls(vin: string): Promise<NhtsaRecall[]> {
  if (!vin || vin.length !== 17) {
    console.log('Invalid VIN provided for recalls lookup:', vin);
    return [];
  }

  try {
    const url = `${NHTSA_RECALLS_URL}?vin=${vin}`;
    const data = await fetchWithRetry(url, `recalls:${vin}`);
    
    if (!data.results || data.results.length === 0) {
      return [];
    }

    return data.results.map((recall: any) => ({
      campaignNumber: recall.NHTSACampaignNumber || recall.campaignNumber || '',
      recallDate: recall.ReportReceivedDate || recall.recallDate || '',
      component: recall.Component || recall.component || '',
      summary: recall.Summary || recall.summary || '',
      consequence: recall.Consequence || recall.consequence || '',
      remedy: recall.Remedy || recall.remedy || '',
      manufacturer: recall.Manufacturer || recall.manufacturer || '',
    }));
  } catch (error) {
    console.error('Error fetching recalls:', error);
    return [];
  }
}

export async function getSafetyRatings(
  make: string,
  model: string,
  year: number
): Promise<NhtsaSafetyRating | null> {
  if (!make || !model || !year) {
    console.log('Missing required parameters for safety ratings lookup');
    return null;
  }

  try {
    const encodedMake = encodeURIComponent(make.toLowerCase());
    const encodedModel = encodeURIComponent(model.toLowerCase());
    const url = `${NHTSA_SAFETY_RATINGS_URL}/modelyear/${year}/make/${encodedMake}/model/${encodedModel}`;
    
    const cacheKey = `safety:${make}:${model}:${year}`;
    const data = await fetchWithRetry(url, cacheKey);
    
    if (!data.Results || data.Results.length === 0) {
      console.log(`No safety ratings found for ${year} ${make} ${model}`);
      return null;
    }

    const vehicleId = data.Results[0].VehicleId;
    if (!vehicleId) {
      return null;
    }

    const detailUrl = `${NHTSA_SAFETY_RATINGS_URL}/VehicleId/${vehicleId}`;
    const detailData = await fetchWithRetry(detailUrl, `safety-detail:${vehicleId}`);
    
    if (!detailData.Results || detailData.Results.length === 0) {
      return null;
    }

    const rating = detailData.Results[0];
    
    return {
      overallRating: rating.OverallRating || 'Not Rated',
      frontCrashRating: rating.OverallFrontCrashRating || 'Not Rated',
      sideCrashRating: rating.OverallSideCrashRating || 'Not Rated',
      rolloverRating: rating.RolloverRating || 'Not Rated',
      overallFrontCrashDriversideRating: rating.OverallFrontCrashDriversideRating || 'Not Rated',
      overallFrontCrashPassengersideRating: rating.OverallFrontCrashPassengersideRating || 'Not Rated',
      overallSideCrashDriversideRating: rating.OverallSideCrashDriversideRating || 'Not Rated',
      overallSideCrashPassengersideRating: rating.OverallSideCrashPassengersideRating || 'Not Rated',
      vehicleId: vehicleId,
      vehicleDescription: `${year} ${make} ${model}`,
    };
  } catch (error) {
    console.error('Error fetching safety ratings:', error);
    return null;
  }
}

export async function getComplaints(
  make: string,
  model: string,
  year: number
): Promise<NhtsaComplaint[]> {
  if (!make || !model || !year) {
    return [];
  }

  try {
    const encodedMake = encodeURIComponent(make);
    const encodedModel = encodeURIComponent(model);
    const url = `${NHTSA_COMPLAINTS_URL}?make=${encodedMake}&model=${encodedModel}&modelYear=${year}`;
    
    const data = await fetchWithRetry(url, `complaints:${make}:${model}:${year}`);
    
    if (!data.results || data.results.length === 0) {
      return [];
    }

    return data.results.slice(0, 50).map((c: any) => ({
      odiNumber: c.odiNumber || '',
      manufacturer: c.manufacturer || '',
      crash: c.crash === 'Y' || c.crash === true,
      fire: c.fire === 'Y' || c.fire === true,
      numberOfInjuries: parseInt(c.numberOfInjuries) || 0,
      numberOfDeaths: parseInt(c.numberOfDeaths) || 0,
      dateOfIncident: c.dateOfIncident || '',
      dateComplaintFiled: c.dateComplaintFiled || '',
      components: c.components || '',
      summary: c.summary || '',
      products: c.products || '',
    }));
  } catch (error) {
    console.error('Error fetching complaints:', error);
    return [];
  }
}

export async function getInvestigations(
  make: string,
  model: string,
  year: number
): Promise<NhtsaInvestigation[]> {
  if (!make || !model || !year) {
    return [];
  }

  try {
    const encodedMake = encodeURIComponent(make);
    const encodedModel = encodeURIComponent(model);
    const url = `${NHTSA_INVESTIGATIONS_URL}?make=${encodedMake}&model=${encodedModel}&modelYear=${year}`;
    
    const data = await fetchWithRetry(url, `investigations:${make}:${model}:${year}`);
    
    if (!data.results || data.results.length === 0) {
      return [];
    }

    return data.results.map((inv: any) => ({
      investigationId: inv.nhtInvestigationNumber || inv.investigationId || '',
      manufacturer: inv.manufacturer || '',
      subject: inv.subject || '',
      components: inv.components || inv.component || '',
      summary: inv.summary || '',
      consequence: inv.consequence || '',
      correctedAction: inv.correctedAction || '',
      openedDate: inv.openedDate || '',
      closedDate: inv.closedDate || '',
      investigationType: inv.investigationType || '',
      potentialNumberOfUnitsAffected: parseInt(inv.potentialNumberOfUnitsAffected) || 0,
    }));
  } catch (error) {
    console.error('Error fetching investigations:', error);
    return [];
  }
}

export async function getCommunications(
  make: string,
  model: string,
  year: number
): Promise<NhtsaCommunication[]> {
  if (!make || !model || !year) {
    return [];
  }

  try {
    const encodedMake = encodeURIComponent(make);
    const encodedModel = encodeURIComponent(model);
    const url = `${NHTSA_COMMUNICATIONS_URL}?make=${encodedMake}&model=${encodedModel}&modelYear=${year}`;
    
    const data = await fetchWithRetry(url, `communications:${make}:${model}:${year}`);
    
    if (!data.results || data.results.length === 0) {
      return [];
    }

    return data.results.map((comm: any) => ({
      communicationNumber: comm.communicationNumber || comm.nhtRecallNumber || '',
      manufacturer: comm.manufacturer || '',
      type: comm.type || comm.commType || 'TSB',
      dateAdded: comm.dateAdded || comm.datePublished || '',
      subject: comm.subject || '',
      summary: comm.summary || '',
      components: comm.components || comm.component || '',
    }));
  } catch (error) {
    console.error('Error fetching communications/TSBs:', error);
    return [];
  }
}

export async function getCrashTests(
  make: string,
  model: string,
  year: number
): Promise<NhtsaCrashTest | null> {
  if (!make || !model || !year) {
    return null;
  }

  try {
    const encodedMake = encodeURIComponent(make.toLowerCase());
    const encodedModel = encodeURIComponent(model.toLowerCase());
    const url = `${NHTSA_SAFETY_RATINGS_URL}/modelyear/${year}/make/${encodedMake}/model/${encodedModel}`;
    
    const cacheKey = `crashtest:${make}:${model}:${year}`;
    const data = await fetchWithRetry(url, cacheKey);
    
    if (!data.Results || data.Results.length === 0) {
      return null;
    }

    const vehicleId = data.Results[0].VehicleId;
    if (!vehicleId) {
      return null;
    }

    const detailUrl = `${NHTSA_SAFETY_RATINGS_URL}/VehicleId/${vehicleId}`;
    const detailData = await fetchWithRetry(detailUrl, `crashtest-detail:${vehicleId}`);
    
    if (!detailData.Results || detailData.Results.length === 0) {
      return null;
    }

    const r = detailData.Results[0];
    const overallNum = parseInt(r.OverallRating);
    
    return {
      vehicleId: vehicleId,
      vehicleDescription: `${year} ${make} ${model}`,
      overallRating: r.OverallRating || 'Not Rated',
      frontCrashDriverside: r.OverallFrontCrashDriversideRating || 'Not Rated',
      frontCrashPassengerside: r.OverallFrontCrashPassengersideRating || 'Not Rated',
      sideCrashDriverside: r.OverallSideCrashDriversideRating || 'Not Rated',
      sideCrashPassengerside: r.OverallSideCrashPassengersideRating || 'Not Rated',
      sidePoleDriverside: r.OverallSidePoleDriversideRating || 'Not Rated',
      rolloverRating: r.RolloverRating || 'Not Rated',
      rolloverPossibility: parseFloat(r.RolloverPossibility) || 0,
      dynamicTipResult: r.DynamicTipResult || '',
      sideBarrierDriversideRating: r.SideBarrierDriversideRating || 'Not Rated',
      sideBarrierPassengersideRating: r.SideBarrierPassengersideRating || 'Not Rated',
      combinedSideBarrierPoleDriversideRating: r.CombinedSideBarrierPoleDriversideRating || 'Not Rated',
      combinedSideBarrierPolePassengersideRating: r.CombinedSideBarrierPolePassengersideRating || 'Not Rated',
      nhtsa5StarOverall: !isNaN(overallNum) && overallNum === 5,
    };
  } catch (error) {
    console.error('Error fetching crash tests:', error);
    return null;
  }
}

export function isValidVin(vin: string | null | undefined): boolean {
  return !!vin && vin.length === 17 && /^[A-HJ-NPR-Z0-9]{17}$/i.test(vin);
}

export function getEmptyNhtsaData(): NhtsaData {
  return {
    vinDecoded: null,
    recalls: [],
    safetyRatings: null,
    complaints: [],
    investigations: [],
    communications: [],
    crashTests: null,
    lastUpdated: new Date(),
  };
}

export async function fetchAllNhtsaData(
  vin: string | null,
  make: string,
  model: string,
  year: number
): Promise<NhtsaData> {
  if (!isValidVin(vin)) {
    console.log(`[NHTSA] Skipping fetch - no valid VIN provided (got: ${vin || 'null'})`);
    return getEmptyNhtsaData();
  }

  const safeCall = async <T>(fn: () => Promise<T>, fallback: T): Promise<T> => {
    try {
      return await fn();
    } catch (error) {
      console.log(`[NHTSA] API call failed, using fallback:`, error);
      return fallback;
    }
  };

  const [vinDecoded, recalls, safetyRatings, complaints, investigations, communications, crashTests] = await Promise.all([
    safeCall(() => decodeVin(vin!), null),
    safeCall(() => getRecalls(vin!), []),
    safeCall(() => getSafetyRatings(make, model, year), null),
    safeCall(() => getComplaints(make, model, year), []),
    safeCall(() => getInvestigations(make, model, year), []),
    safeCall(() => getCommunications(make, model, year), []),
    safeCall(() => getCrashTests(make, model, year), null),
  ]);

  return {
    vinDecoded,
    recalls,
    safetyRatings,
    complaints,
    investigations,
    communications,
    crashTests,
    lastUpdated: new Date(),
  };
}

function normalizeString(value: string | null | undefined): string {
  if (!value || value === 'Not Applicable' || value === 'N/A') {
    return '';
  }
  return value.trim();
}

export function calculateRecallSeverity(recalls: NhtsaRecall[]): {
  count: number;
  severity: 'none' | 'low' | 'medium' | 'high' | 'critical';
  impactScore: number;
} {
  if (!recalls || recalls.length === 0) {
    return { count: 0, severity: 'none', impactScore: 0 };
  }

  const count = recalls.length;
  
  const criticalKeywords = ['fire', 'crash', 'death', 'fatal', 'explosion', 'rollover'];
  const highKeywords = ['injury', 'airbag', 'brake failure', 'steering loss', 'fuel leak'];
  const mediumKeywords = ['stall', 'warning light', 'acceleration', 'door latch'];

  let hasCritical = false;
  let hasHigh = false;
  let hasMedium = false;

  for (const recall of recalls) {
    const text = `${recall.summary} ${recall.consequence}`.toLowerCase();
    
    if (criticalKeywords.some(kw => text.includes(kw))) {
      hasCritical = true;
    } else if (highKeywords.some(kw => text.includes(kw))) {
      hasHigh = true;
    } else if (mediumKeywords.some(kw => text.includes(kw))) {
      hasMedium = true;
    }
  }

  let severity: 'none' | 'low' | 'medium' | 'high' | 'critical';
  let impactScore: number;

  if (hasCritical) {
    severity = 'critical';
    impactScore = 25 + (count * 5);
  } else if (hasHigh) {
    severity = 'high';
    impactScore = 15 + (count * 3);
  } else if (hasMedium) {
    severity = 'medium';
    impactScore = 8 + (count * 2);
  } else {
    severity = 'low';
    impactScore = 3 + count;
  }

  return { count, severity, impactScore: Math.min(impactScore, 50) };
}

export function calculateSafetyScore(ratings: NhtsaSafetyRating | null): number {
  if (!ratings) {
    return 50;
  }

  const parseRating = (r: string): number => {
    const num = parseInt(r);
    return isNaN(num) ? 3 : num;
  };

  const overall = parseRating(ratings.overallRating);
  const front = parseRating(ratings.frontCrashRating);
  const side = parseRating(ratings.sideCrashRating);
  const rollover = parseRating(ratings.rolloverRating);

  const score = (overall * 0.4 + front * 0.2 + side * 0.2 + rollover * 0.2) * 20;
  return Math.round(score);
}
