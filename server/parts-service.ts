// Parts recommendation service - generates retailer deep links and optionally fetches nearby mechanics
import type { User } from "@shared/schema";

export interface PartsSearchParams {
  partName: string;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleYear?: number;
  zipCode?: string;
  latitude?: string;
  longitude?: string;
}

export interface RetailerLink {
  retailer: string;
  name: string;
  url: string;
  icon: string; // Icon name from lucide-react (e.g., 'ShoppingCart', 'Wrench')
  description: string;
}

export interface MechanicResult {
  name: string;
  address: string;
  rating?: number;
  userRatingsTotal?: number;
  phoneNumber?: string;
  isOpen?: boolean;
  latitude: number;
  longitude: number;
  placeId?: string;
}

/**
 * Generate deep links to auto parts retailers
 * This works without any API keys - just creates smart search URLs
 */
export function generateRetailerLinks(params: PartsSearchParams): RetailerLink[] {
  const { partName, vehicleMake, vehicleModel, vehicleYear, zipCode } = params;
  
  // Build search query with vehicle info if available
  const vehiclePrefix = vehicleYear && vehicleMake && vehicleModel
    ? `${vehicleYear} ${vehicleMake} ${vehicleModel} `
    : '';
  
  const fullQuery = `${vehiclePrefix}${partName}`;
  const encodedQuery = encodeURIComponent(fullQuery);
  const encodedPartOnly = encodeURIComponent(partName);
  const zip = zipCode || '90210'; // Default ZIP for location-based searches

  // Build RockAuto URL with proper encoding
  let rockAutoUrl = 'https://www.rockauto.com/en/catalog';
  if (vehicleYear && vehicleMake && vehicleModel) {
    const encodedMake = encodeURIComponent(vehicleMake);
    const encodedModel = encodeURIComponent(vehicleModel);
    rockAutoUrl += `/${vehicleYear},${encodedMake},${encodedModel}`;
  }

  return [
    {
      retailer: 'autozone',
      name: 'AutoZone',
      url: `https://www.autozone.com/search?searchText=${encodedQuery}`,
      icon: 'Wrench',
      description: 'Same-day pickup, expert advice, lifetime warranties'
    },
    {
      retailer: 'oreilly',
      name: "O'Reilly Auto Parts",
      url: `https://www.oreillyauto.com/search?q=${encodedQuery}`,
      icon: 'Tool',
      description: 'Local stores, professional-grade parts, free testing'
    },
    {
      retailer: 'napa',
      name: 'NAPA Auto Parts',
      url: `https://www.napaonline.com/en/search?text=${encodedQuery}`,
      icon: 'Star',
      description: 'Quality parts, expert advice, 6,000+ locations'
    },
    {
      retailer: 'advance',
      name: 'Advance Auto Parts',
      url: `https://shop.advanceautoparts.com/find/${encodedQuery}`,
      icon: 'Car',
      description: 'Speed Perks rewards, free store pickup, pro discounts'
    },
    {
      retailer: 'pepboys',
      name: 'Pep Boys',
      url: `https://www.pepboys.com/search?searchTerm=${encodedQuery}`,
      icon: 'Tool',
      description: 'Service & parts, 1,000+ locations, tires & installation'
    },
    {
      retailer: 'rockauto',
      name: 'RockAuto',
      url: rockAutoUrl,
      icon: 'TrendingUp',
      description: 'Lowest prices, huge catalog, parts since 1920s'
    },
    {
      retailer: 'amazon',
      name: 'Amazon Automotive',
      url: `https://www.amazon.com/s?k=${encodedQuery}&i=automotive`,
      icon: 'ShoppingCart',
      description: 'Wide selection, fast shipping, customer reviews'
    },
    {
      retailer: 'ebay',
      name: 'eBay Motors',
      url: `https://www.ebay.com/sch/i.html?_nkw=${encodedQuery}&_sacat=6000`,
      icon: 'Globe',
      description: 'Used & new parts, rare finds, auction format'
    },
    {
      retailer: 'offerup',
      name: 'OfferUp',
      url: `https://offerup.com/search/?q=${encodedQuery}`,
      icon: 'Package',
      description: 'Local marketplace, meet locally, great deals on used parts'
    }
  ];
}

export interface MechanicsResponse {
  mechanics: MechanicResult[];
  fallbackLinks: RetailerLink[];
  source: 'api' | 'fallback';
}

/**
 * Find nearby auto repair shops using Google Places API
 * Always returns fallback links for graceful degradation
 */
export async function findNearbyMechanics(
  latitude: string,
  longitude: string,
  zipCode?: string,
  radiusMeters: number = 8000
): Promise<MechanicsResponse> {
  const fallbackLinks = getMechanicSearchLinks(zipCode);
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  
  if (!apiKey) {
    console.log('Google Maps API key not configured, returning fallback search links');
    return {
      mechanics: [],
      fallbackLinks,
      source: 'fallback'
    };
  }

  try {
    const url = 'https://places.googleapis.com/v1/places:searchNearby';
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.nationalPhoneNumber,places.currentOpeningHours,places.id'
      },
      body: JSON.stringify({
        includedTypes: ['car_repair'],
        maxResultCount: 10,
        locationRestriction: {
          circle: {
            center: {
              latitude: parseFloat(latitude),
              longitude: parseFloat(longitude)
            },
            radius: radiusMeters
          }
        },
        rankPreference: 'DISTANCE'
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Google Places API error:', response.status, errorText);
      return {
        mechanics: [],
        fallbackLinks,
        source: 'fallback'
      };
    }

    const data = await response.json();
    const places = data.places || [];

    const mechanics = places.map((place: any) => ({
      name: place.displayName?.text || 'Auto Repair Shop',
      address: place.formattedAddress || 'Address not available',
      rating: place.rating,
      userRatingsTotal: place.userRatingCount,
      phoneNumber: place.nationalPhoneNumber,
      isOpen: place.currentOpeningHours?.openNow,
      latitude: place.location?.latitude || 0,
      longitude: place.location?.longitude || 0,
      placeId: place.id
    }));

    return {
      mechanics,
      fallbackLinks,
      source: 'api'
    };
  } catch (error) {
    console.error('Error fetching nearby mechanics:', error);
    return {
      mechanics: [],
      fallbackLinks,
      source: 'fallback'
    };
  }
}

/**
 * Get fallback mechanic search links when Google Places API is not available
 */
export function getMechanicSearchLinks(zipCode?: string): RetailerLink[] {
  const zip = zipCode || '';
  const encodedZip = encodeURIComponent(zip);
  
  return [
    {
      retailer: 'google',
      name: 'Google Maps',
      url: zip 
        ? `https://www.google.com/maps/search/auto+repair+near+${encodedZip}`
        : 'https://www.google.com/maps/search/auto+repair+near+me',
      icon: 'MapPin',
      description: 'Find local mechanics with reviews and directions'
    },
    {
      retailer: 'yelp',
      name: 'Yelp',
      url: zip
        ? `https://www.yelp.com/search?find_desc=auto+repair&find_loc=${encodedZip}`
        : 'https://www.yelp.com/search?find_desc=auto+repair',
      icon: 'Star',
      description: 'Reviews, photos, and ratings from customers'
    },
    {
      retailer: 'yellowpages',
      name: 'Yellow Pages',
      url: zip
        ? `https://www.yellowpages.com/search?search_terms=auto+repair&geo_location_terms=${encodedZip}`
        : 'https://www.yellowpages.com/search?search_terms=auto+repair',
      icon: 'Book',
      description: 'Directory of local auto repair services'
    }
  ];
}

/**
 * Update user's preferred location
 */
export interface UpdateLocationParams {
  latitude?: string;
  longitude?: string;
  locationName?: string;
  zipCode?: string;
}
