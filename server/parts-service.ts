// Parts recommendation service - generates retailer deep links and optionally fetches nearby mechanics
import type { User, PartListing, PartSearchResponse, PartSearchQuery } from "@shared/schema";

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
 * Generate detailed part listings with prices from multiple retailers
 * Returns mock data for MVP - will be replaced with real API integrations later
 */
export function generatePartListings(params: PartsSearchParams): PartSearchResponse {
  const { partName, vehicleMake, vehicleModel, vehicleYear, zipCode } = params;
  
  // Build search query with vehicle info if available
  const vehiclePrefix = vehicleYear && vehicleMake && vehicleModel
    ? `${vehicleYear} ${vehicleMake} ${vehicleModel} `
    : '';
  
  const fullQuery = `${vehiclePrefix}${partName}`;
  const encodedQuery = encodeURIComponent(fullQuery);
  const zip = zipCode || '90210'; // Default ZIP for location-based searches

  // Generate mock listings for each retailer
  const listings: PartListing[] = [];
  
  // RockAuto - Low price tier
  listings.push({
    id: `rockauto-${Date.now()}-1`,
    retailerId: 'rockauto',
    retailerName: 'RockAuto',
    retailerType: 'online',
    priceTier: 'low',
    productName: `${partName} - Economy`,
    partNumber: 'RA-' + Math.floor(Math.random() * 10000),
    description: `High-quality ${partName} at unbeatable prices. Direct from warehouse, huge selection from multiple brands.`,
    currentPrice: Math.floor(2500 + Math.random() * 2000), // $25-$45
    originalPrice: Math.floor(4000 + Math.random() * 1000),
    savings: 1500,
    savingsPercent: 30,
    inStock: true,
    stockLevel: 'high',
    shippingEta: '3-5 days',
    rating: 4.5,
    reviewCount: 892,
    fitmentConfirmed: !!vehicleYear,
    productUrl: `https://www.rockauto.com/en/catalog${vehicleYear ? `/${vehicleYear},${vehicleMake},${vehicleModel}` : ''}`,
    features: ['Catalog since 1920s', 'Lowest Prices', 'Huge Selection'],
    warranty: '1 Year Limited Warranty'
  });

  // OfferUp - Low price tier (used parts)
  listings.push({
    id: `offerup-${Date.now()}-2`,
    retailerId: 'offerup',
    retailerName: 'OfferUp',
    retailerType: 'online',
    priceTier: 'low',
    productName: `Used ${partName}`,
    description: `Quality used ${partName} from local sellers. Meet locally, inspect before buying.`,
    currentPrice: Math.floor(1500 + Math.random() * 1500), // $15-$30
    inStock: true,
    stockLevel: 'low',
    shippingEta: 'Local pickup',
    pickupAvailable: true,
    rating: 4.0,
    reviewCount: 234,
    productUrl: `https://offerup.com/search/?q=${encodedQuery}`,
    features: ['Local Sellers', 'Inspect Before Buy', 'Great Deals'],
    warranty: 'Varies by Seller'
  });

  // AutoZone - Mid price tier
  listings.push({
    id: `autozone-${Date.now()}-3`,
    retailerId: 'autozone',
    retailerName: 'AutoZone',
    retailerType: 'hybrid',
    priceTier: 'mid',
    productName: `Duralast ${partName}`,
    partNumber: 'AZ-DL-' + Math.floor(Math.random() * 10000),
    sku: 'AZ' + Math.floor(Math.random() * 100000),
    description: `Premium Duralast ${partName} with lifetime warranty. Same-day pickup available at 6,000+ stores nationwide.`,
    currentPrice: Math.floor(4500 + Math.random() * 2000), // $45-$65
    inStock: true,
    stockLevel: 'high',
    shippingEta: 'Same Day',
    pickupAvailable: true,
    rating: 4.7,
    reviewCount: 1523,
    fitmentConfirmed: !!vehicleYear,
    productUrl: `https://www.autozone.com/search?searchText=${encodedQuery}`,
    features: ['Lifetime Warranty', 'Same-Day Pickup', 'Free Testing'],
    warranty: 'Lifetime Limited Warranty'
  });

  // O'Reilly - Mid price tier
  listings.push({
    id: `oreilly-${Date.now()}-4`,
    retailerId: 'oreilly',
    retailerName: "O'Reilly Auto Parts",
    retailerType: 'hybrid',
    priceTier: 'mid',
    productName: `Premium ${partName}`,
    partNumber: 'OR-' + Math.floor(Math.random() * 10000),
    description: `Professional-grade ${partName} trusted by mechanics. Free testing and installation advice available.`,
    currentPrice: Math.floor(4200 + Math.random() * 2300), // $42-$65
    originalPrice: Math.floor(5500 + Math.random() * 1000),
    savings: 1000,
    savingsPercent: 15,
    inStock: true,
    stockLevel: 'medium',
    shippingEta: 'Same Day',
    pickupAvailable: true,
    rating: 4.6,
    reviewCount: 1289,
    fitmentConfirmed: !!vehicleYear,
    productUrl: `https://www.oreillyauto.com/search?q=${encodedQuery}`,
    features: ['5,800+ Stores', 'Expert Staff', 'Price Match'],
    warranty: '1 Year Warranty'
  });

  // NAPA - Mid price tier
  listings.push({
    id: `napa-${Date.now()}-5`,
    retailerId: 'napa',
    retailerName: 'NAPA Auto Parts',
    retailerType: 'hybrid',
    priceTier: 'mid',
    productName: `NAPA Gold ${partName}`,
    partNumber: 'NP-' + Math.floor(Math.random() * 10000),
    description: `NAPA Gold quality ${partName}. Engineered for performance and reliability with expert support.`,
    currentPrice: Math.floor(4800 + Math.random() * 2000), // $48-$68
    inStock: true,
    stockLevel: 'high',
    shippingEta: '1-2 days',
    pickupAvailable: true,
    rating: 4.8,
    reviewCount: 2104,
    fitmentConfirmed: !!vehicleYear,
    productUrl: `https://www.napaonline.com/en/search?text=${encodedQuery}`,
    features: ['6,000+ Locations', 'Quality Parts', 'Expert Advice'],
    warranty: '2 Year Warranty'
  });

  // Amazon - Competitive price tier
  listings.push({
    id: `amazon-${Date.now()}-6`,
    retailerId: 'amazon',
    retailerName: 'Amazon Automotive',
    retailerType: 'online',
    priceTier: 'competitive',
    productName: `${partName} (Amazon's Choice)`,
    description: `Top-rated ${partName} with fast Prime shipping. Thousands of verified customer reviews.`,
    currentPrice: Math.floor(3800 + Math.random() * 2500), // $38-$63
    inStock: true,
    stockLevel: 'high',
    shippingEta: '1-2 days (Prime)',
    rating: 4.4,
    reviewCount: 3847,
    fitmentConfirmed: !!vehicleYear,
    productUrl: `https://www.amazon.com/s?k=${encodedQuery}&i=automotive`,
    features: ['Prime Shipping', 'Easy Returns', '3,000+ Reviews'],
    warranty: 'Varies by Brand'
  });

  // eBay - Competitive price tier
  listings.push({
    id: `ebay-${Date.now()}-7`,
    retailerId: 'ebay',
    retailerName: 'eBay Motors',
    retailerType: 'online',
    priceTier: 'competitive',
    productName: `${partName} - OEM Quality`,
    description: `Genuine OEM and aftermarket ${partName} options. Buyer protection and money-back guarantee.`,
    currentPrice: Math.floor(3200 + Math.random() * 2800), // $32-$60
    inStock: true,
    stockLevel: 'medium',
    shippingEta: '3-7 days',
    rating: 4.3,
    reviewCount: 567,
    productUrl: `https://www.ebay.com/sch/i.html?_nkw=${encodedQuery}&_sacat=6000`,
    features: ['Used & New Parts', 'Rare Finds', 'Auction Format'],
    warranty: 'Varies by Seller'
  });

  // Calculate summary statistics
  const prices = listings.map(l => l.currentPrice);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
  
  const bestPriceListing = listings.find(l => l.currentPrice === minPrice);
  const bestValueListing = listings.sort((a, b) => {
    const aValue = (a.rating || 0) / (a.currentPrice / 1000);
    const bValue = (b.rating || 0) / (b.currentPrice / 1000);
    return bValue - aValue;
  })[0];

  return {
    query: {
      partName,
      vehicleMake,
      vehicleModel,
      vehicleYear,
      zipCode
    },
    listings,
    summary: {
      totalResults: listings.length,
      priceRange: {
        min: minPrice,
        max: maxPrice
      },
      averagePrice: Math.floor(avgPrice),
      bestPriceListing: bestPriceListing?.id,
      bestValueListing: bestValueListing?.id
    }
  };
}

/**
 * Generate deep links to auto parts retailers
 * This works without any API keys - just creates smart search URLs
 * @deprecated Use generatePartListings instead for detailed comparison view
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
