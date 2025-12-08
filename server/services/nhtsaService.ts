import pRetry from 'p-retry';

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

export interface NhtsaData {
  vinDecoded: NhtsaVinDecodeResult | null;
  recalls: NhtsaRecall[];
  safetyRatings: NhtsaSafetyRating | null;
  lastUpdated: Date;
}

const NHTSA_VIN_DECODE_URL = 'https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended';
const NHTSA_RECALLS_URL = 'https://api.nhtsa.gov/recalls/vehicles';
const NHTSA_SAFETY_RATINGS_URL = 'https://api.nhtsa.gov/SafetyRatings';

async function fetchWithRetry(url: string): Promise<any> {
  return pRetry(
    async () => {
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'EvoSync/1.0 (AutoRAY Automotive Platform)',
        },
      });
      
      if (!response.ok) {
        throw new Error(`NHTSA API error: ${response.status} ${response.statusText}`);
      }
      
      return response.json();
    },
    {
      retries: 3,
      minTimeout: 1000,
      maxTimeout: 5000,
      onFailedAttempt: (error) => {
        console.log(`NHTSA API attempt ${error.attemptNumber} failed. ${error.retriesLeft} retries left.`);
      },
    }
  );
}

export async function decodeVin(vin: string): Promise<NhtsaVinDecodeResult | null> {
  if (!vin || vin.length !== 17) {
    console.log('Invalid VIN provided for decoding:', vin);
    return null;
  }

  try {
    const url = `${NHTSA_VIN_DECODE_URL}/${vin}?format=json`;
    const data = await fetchWithRetry(url);
    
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
    const data = await fetchWithRetry(url);
    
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
    
    const data = await fetchWithRetry(url);
    
    if (!data.Results || data.Results.length === 0) {
      console.log(`No safety ratings found for ${year} ${make} ${model}`);
      return null;
    }

    const vehicleId = data.Results[0].VehicleId;
    if (!vehicleId) {
      return null;
    }

    const detailUrl = `${NHTSA_SAFETY_RATINGS_URL}/VehicleId/${vehicleId}`;
    const detailData = await fetchWithRetry(detailUrl);
    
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

export async function fetchAllNhtsaData(
  vin: string | null,
  make: string,
  model: string,
  year: number
): Promise<NhtsaData> {
  const [vinDecoded, recalls, safetyRatings] = await Promise.all([
    vin ? decodeVin(vin) : Promise.resolve(null),
    vin ? getRecalls(vin) : Promise.resolve([]),
    getSafetyRatings(make, model, year),
  ]);

  return {
    vinDecoded,
    recalls,
    safetyRatings,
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
