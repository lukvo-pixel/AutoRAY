import { InternationalPart, InternationalPartsSearch } from "@shared/schema";

// This service integrates with external car parts APIs for international sourcing
// Currently uses mock data with realistic international manufacturer/supplier information
// Can be connected to real APIs like API-Car.com, VehicleDatabases, or RapidAPI

interface InternationalPartsSearchResponse {
  parts: InternationalPart[];
  totalResults: number;
  filters: {
    manufacturers: string[];
    countries: string[];
    categories: string[];
  };
}

// List of global car parts manufacturers by country
const MANUFACTURERS_BY_COUNTRY: Record<string, string[]> = {
  Japan: ['Toyota', 'Honda', 'Nissan', 'Mazda', 'Subaru', 'Mitsubishi', 'Denso', 'Aisin'],
  Germany: ['Bosch', 'Continental', 'ZF', 'Mahle', 'Brembo', 'Mann+Hummel', 'Schaeffler'],
  USA: ['Delphi', 'TRW', 'Motorcraft', 'AC Delco', 'Mopar', 'Tenneco'],
  'South Korea': ['Hyundai Mobis', 'Mando', 'Hanon Systems', 'Hyundai-Kia'],
  China: ['Wanxiang', 'Fuyao Glass', 'Yanfeng', 'CATL'],
  Italy: ['Magneti Marelli', 'Brembo', 'Pirelli'],
  France: ['Valeo', 'Faurecia', 'Michelin'],
  UK: ['GKN', 'Dunlop'],
};

// Popular international parts suppliers
const INTERNATIONAL_SUPPLIERS = [
  { name: 'RockAuto International', country: 'USA', url: 'https://www.rockauto.com' },
  { name: 'FCP Euro', country: 'USA', url: 'https://www.fcpeuro.com' },
  { name: 'Autodoc', country: 'Germany', url: 'https://www.autodoc.com' },
  { name: 'Carparts.com Global', country: 'USA', url: 'https://www.carparts.com' },
  { name: 'Parts Geek Worldwide', country: 'USA', url: 'https://www.partsgeek.com' },
  { name: 'Advance Auto International', country: 'USA', url: 'https://www.advanceautoparts.com' },
  { name: 'Euro Car Parts', country: 'UK', url: 'https://www.eurocarparts.com' },
  { name: 'Japan Parts Direct', country: 'Japan', url: 'https://www.japanpartsdirect.com' },
];

// Simple hash function for deterministic "random" values
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

// Deterministic "random" number generator based on a seed
function seededRandom(seed: string, min: number, max: number): number {
  const hash = simpleHash(seed);
  const normalized = (hash % 10000) / 10000; // 0-1 range
  return Math.floor(min + (normalized * (max - min)));
}

// Generate realistic international parts listings
export async function searchInternationalParts(
  query: InternationalPartsSearch
): Promise<InternationalPartsSearchResponse> {
  const { partName, vehicleMake, vehicleModel, vehicleYear, manufacturer, country, category, oemOnly } = query;

  const parts: InternationalPart[] = [];
  const manufacturers: Set<string> = new Set();
  const countries: Set<string> = new Set();
  const categories: Set<string> = new Set();

  // Normalize filters for case-insensitive matching
  const normalizedCountry = country?.toLowerCase().trim();
  const normalizedManufacturer = manufacturer?.toLowerCase().trim();

  // Determine which countries to search (case-insensitive)
  const countriesToSearch = normalizedCountry
    ? Object.keys(MANUFACTURERS_BY_COUNTRY).filter(c => c.toLowerCase() === normalizedCountry)
    : Object.keys(MANUFACTURERS_BY_COUNTRY);

  // If country filter doesn't match any known country, return empty results
  if (normalizedCountry && countriesToSearch.length === 0) {
    return {
      parts: [],
      totalResults: 0,
      filters: {
        manufacturers: [],
        countries: [],
        categories: [],
      },
    };
  }

  let partCounter = 0;

  // Generate parts from each country
  for (const countryName of countriesToSearch) {
    const manufacturersInCountry = MANUFACTURERS_BY_COUNTRY[countryName] || [];
    
    // Filter by manufacturer if specified (case-insensitive)
    const relevantManufacturers = normalizedManufacturer
      ? manufacturersInCountry.filter(m => m.toLowerCase().includes(normalizedManufacturer))
      : manufacturersInCountry;

    for (const manufacturerName of relevantManufacturers) {
      // Create deterministic seed for this manufacturer + part combination
      const seed = `${manufacturerName}-${partName}`;
      
      // Deterministic parts count (1-2 parts per manufacturer)
      const partsCount = seededRandom(seed + '-count', 1, 3);
      
      for (let i = 0; i < partsCount && partCounter < 20; i++) {
        const partSeed = `${seed}-${i}`;
        
        // Deterministic OEM status (70% OEM parts)
        const isOEM = seededRandom(partSeed + '-oem', 0, 10) > 3;
        
        // Skip if oemOnly filter is true and this isn't an OEM part
        if (oemOnly && !isOEM) {
          continue;
        }

        // Deterministic supplier selection
        const supplierIndex = seededRandom(partSeed + '-supplier', 0, INTERNATIONAL_SUPPLIERS.length);
        const supplier = INTERNATIONAL_SUPPLIERS[supplierIndex];
        
        // Deterministic price based on country and quality
        const basePrice = seededRandom(partSeed + '-price', 10000, 40000);
        const qualityMultiplier = isOEM ? 1.5 : 1.0;
        const price = Math.floor(basePrice * qualityMultiplier);

        // Deterministic quality
        const qualityOptions = ['Premium', 'Standard', 'Economy'];
        const quality = isOEM ? 'OEM' : qualityOptions[seededRandom(partSeed + '-quality', 0, qualityOptions.length)];

        // Build vehicle info string
        const vehicleInfo = vehicleYear && vehicleMake && vehicleModel
          ? `${vehicleYear} ${vehicleMake} ${vehicleModel}`
          : 'Universal';

        const part: InternationalPart = {
          id: `intl-${simpleHash(partSeed)}-${partCounter}`,
          partNumber: `${manufacturerName.substring(0, 3).toUpperCase()}-${seededRandom(partSeed + '-pn', 10000, 100000)}`,
          manufacturerPartNumber: `MFR-${seededRandom(partSeed + '-mpn', 100000, 1000000)}`,
          
          name: `${manufacturerName} ${partName}${isOEM ? ' (OEM)' : ''}`,
          description: `Genuine ${quality.toLowerCase()} ${partName} manufactured by ${manufacturerName} in ${countryName}. ${isOEM ? 'Original Equipment Manufacturer part, direct replacement.' : 'High-quality aftermarket replacement.'} Compatible with ${vehicleInfo}. International shipping available.`,
          category: category || 'Automotive Parts',
          subcategory: null,
          
          manufacturer: manufacturerName,
          manufacturerId: `MFR-${manufacturerName.replace(/\s/g, '').toLowerCase()}`,
          manufacturerCountry: countryName,
          
          compatibleMakes: vehicleMake ? [vehicleMake] : null,
          compatibleModels: vehicleModel ? [vehicleModel] : null,
          compatibleYearStart: vehicleYear ? vehicleYear - 2 : null,
          compatibleYearEnd: vehicleYear ? vehicleYear + 2 : null,
          
          price,
          currency: 'USD',
          availabilityStatus: seededRandom(partSeed + '-avail', 0, 10) > 2 ? 'In Stock' : 'Ships in 5-7 days',
          
          supplierName: supplier.name,
          supplierCountry: supplier.country,
          supplierUrl: supplier.url,
          
          shippingAvailable: 'International',
          estimatedDeliveryDays: seededRandom(partSeed + '-ship', 7, 22), // 7-21 days
          
          specifications: {
            warranty: isOEM ? '2 years / 24,000 miles' : '1 year / 12,000 miles',
            origin: countryName,
            partType: quality,
          },
          imageUrl: null,
          weight: seededRandom(partSeed + '-weight', 500, 5500), // 500g - 5.5kg
          dimensions: {
            length: seededRandom(partSeed + '-length', 100, 600),
            width: seededRandom(partSeed + '-width', 50, 350),
            height: seededRandom(partSeed + '-height', 30, 230),
          },
          
          isOEM: isOEM ? 1 : 0,
          quality,
          warranty: isOEM ? '2 years / 24,000 miles' : '1 year / 12,000 miles',
          
          dataSource: 'Mock International Database',
          externalId: `EXT-${seededRandom(partSeed + '-extid', 100000, 1000000)}`,
          
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        parts.push(part);
        manufacturers.add(manufacturerName);
        countries.add(countryName);
        if (part.category) {
          categories.add(part.category);
        }
        partCounter++;
      }
    }
  }

  // Sort by price (cheapest first) by default
  parts.sort((a, b) => (a.price || 0) - (b.price || 0));

  return {
    parts,
    totalResults: parts.length,
    filters: {
      manufacturers: Array.from(manufacturers).sort(),
      countries: Array.from(countries).sort(),
      categories: Array.from(categories).sort(),
    },
  };
}

// Get list of all available countries
export function getAvailableCountries(): string[] {
  return Object.keys(MANUFACTURERS_BY_COUNTRY).sort();
}

// Get manufacturers for a specific country
export function getManufacturersByCountry(country: string): string[] {
  return MANUFACTURERS_BY_COUNTRY[country] || [];
}

// Get all manufacturers
export function getAllManufacturers(): string[] {
  const allManufacturers = new Set<string>();
  Object.values(MANUFACTURERS_BY_COUNTRY).forEach(manufacturers => {
    manufacturers.forEach(m => allManufacturers.add(m));
  });
  return Array.from(allManufacturers).sort();
}
