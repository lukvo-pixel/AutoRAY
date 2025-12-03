export interface StoreInfo {
  name: string;
  type: "Retailer" | "Marketplace" | "OEM" | "Specialty";
  rating: number;
  delivery: string;
  warranty?: string;
  quality: string;
  pickup: boolean;
  condition: "New" | "Used" | "OEM" | "Aftermarket" | "Mixed";
  getDeepLink: (query: string, partNumber?: string) => string;
  getProductUrl: (query: string, year?: number, make?: string, model?: string) => string;
  reliabilityTier: "A" | "B" | "C";
  pickupEtaHours?: number;
  warrantyType?: "none" | "30-day" | "90-day" | "1-year" | "lifetime";
  installationAvailable?: boolean;
  sellerRating?: number;
  sellerReviewCount?: number;
}

export const storeMetadata: Record<string, StoreInfo> = {
  autozone: {
    name: "AutoZone",
    type: "Retailer",
    rating: 4.6,
    delivery: "Same-day pickup, 1-2 day delivery",
    warranty: "90-day warranty",
    quality: "Standard Quality",
    pickup: true,
    condition: "New",
    getDeepLink: (query) => `https://www.autozone.com/search?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.autozone.com/search?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "A",
    pickupEtaHours: 2,
    warrantyType: "90-day",
    installationAvailable: true,
  },
  oreilly: {
    name: "O'Reilly Auto Parts",
    type: "Retailer",
    rating: 4.5,
    delivery: "Same-day pickup, 1-2 day delivery",
    warranty: "90-day warranty",
    quality: "Standard Quality",
    pickup: true,
    condition: "New",
    getDeepLink: (query) => `https://www.oreillyauto.com/search?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.oreillyauto.com/search?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "A",
    pickupEtaHours: 2,
    warrantyType: "90-day",
    installationAvailable: true,
  },
  advance: {
    name: "Advance Auto Parts",
    type: "Retailer",
    rating: 4.3,
    delivery: "Same-day pickup, 2-3 day delivery",
    warranty: "30-day warranty",
    quality: "Economy Quality",
    pickup: true,
    condition: "New",
    getDeepLink: (query) => `https://shop.advanceautoparts.com/web/SearchResults?searchTerm=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://shop.advanceautoparts.com/web/SearchResults?searchTerm=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "B",
    pickupEtaHours: 3,
    warrantyType: "30-day",
  },
  napa: {
    name: "NAPA Auto Parts",
    type: "Retailer",
    rating: 4.7,
    delivery: "Professional installation available",
    warranty: "Lifetime warranty on selected parts",
    quality: "Premium Quality",
    pickup: true,
    condition: "New",
    getDeepLink: (query) => `https://www.napaonline.com/en/search?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.napaonline.com/en/search?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "A",
    pickupEtaHours: 4,
    warrantyType: "lifetime",
    installationAvailable: true,
  },
  walmart: {
    name: "Walmart Auto",
    type: "Retailer",
    rating: 4.2,
    delivery: "Home delivery, 2-5 days",
    warranty: "Return within 30 days",
    quality: "Economy Quality",
    pickup: false,
    condition: "New",
    getDeepLink: (query) => `https://www.walmart.com/search?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.walmart.com/search?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "B",
    warrantyType: "30-day",
  },
  amazon: {
    name: "Amazon Automotive",
    type: "Retailer",
    rating: 4.4,
    delivery: "Prime delivery, 1-2 days",
    warranty: "Amazon Guarantee",
    quality: "Standard Quality",
    pickup: false,
    condition: "New",
    getDeepLink: (query) => `https://www.amazon.com/s?k=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.amazon.com/s?k=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "B",
    warrantyType: "1-year",
  },
  rockauto: {
    name: "RockAuto",
    type: "Specialty",
    rating: 4.1,
    delivery: "5-7 day shipping",
    warranty: "1-year warranty",
    quality: "Standard Quality",
    pickup: false,
    condition: "New",
    getDeepLink: (query) => `https://www.rockauto.com/en/search?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.rockauto.com/en/search?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "C",
    warrantyType: "1-year",
  },
  carparts: {
    name: "CarParts.com",
    type: "Specialty",
    rating: 4.3,
    delivery: "3-5 day delivery",
    warranty: "1-year warranty",
    quality: "Standard Quality",
    pickup: false,
    condition: "New",
    getDeepLink: (query) => `https://www.carparts.com/search?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.carparts.com/search?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "C",
    warrantyType: "1-year",
  },
  oneaauto: {
    name: "1A Auto",
    type: "Specialty",
    rating: 4.5,
    delivery: "2-3 day delivery",
    warranty: "Lifetime warranty",
    quality: "Premium Quality",
    pickup: false,
    condition: "New",
    getDeepLink: (query) => `https://www.1aauto.com/shop?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.1aauto.com/shop?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "B",
    warrantyType: "lifetime",
  },
  ebay: {
    name: "eBay Motors",
    type: "Marketplace",
    rating: 4.0,
    delivery: "5-7 day shipping",
    warranty: "Seller-dependent",
    quality: "Variable",
    pickup: false,
    condition: "Mixed",
    getDeepLink: (query) => `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "C",
    sellerRating: 3.5,
    sellerReviewCount: 25,
  },
  partsgeek: {
    name: "Parts Geek",
    type: "Specialty",
    rating: 4.2,
    delivery: "3-5 day delivery",
    warranty: "1-year warranty",
    quality: "Standard Quality",
    pickup: false,
    condition: "New",
    getDeepLink: (query) => `https://www.partsgeek.com/search?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.partsgeek.com/search?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "C",
    warrantyType: "1-year",
  },
  tirerack: {
    name: "TireRack",
    type: "Specialty",
    rating: 4.8,
    delivery: "1-2 day shipping",
    warranty: "Manufacturer warranty",
    quality: "Premium Quality",
    pickup: false,
    condition: "New",
    getDeepLink: (query) => `https://www.tirerack.com/content/tirerack/desktop/en/search/search-results.html?searchTerm=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.tirerack.com/content/tirerack/desktop/en/search/search-results.html?searchTerm=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "A",
    warrantyType: "1-year",
  },
  fcpeuro: {
    name: "FCP Euro",
    type: "Specialty",
    rating: 4.7,
    delivery: "3-5 day delivery",
    warranty: "Lifetime warranty",
    quality: "Premium Quality",
    pickup: false,
    condition: "New",
    getDeepLink: (query) => `https://www.fcpeuro.com/search?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.fcpeuro.com/search?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "B",
    warrantyType: "lifetime",
  },
  lkq: {
    name: "LKQ Used OEM",
    type: "OEM",
    rating: 4.0,
    delivery: "5-7 day shipping",
    warranty: "30-day warranty",
    quality: "Premium (OEM)",
    pickup: false,
    condition: "Used",
    getDeepLink: (query) => `https://www.lkqonline.com/search?keywords=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.lkqonline.com/search?keywords=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "B",
    warrantyType: "30-day",
  },
  offerup: {
    name: "OfferUp",
    type: "Marketplace",
    rating: 3.9,
    delivery: "Local pickup or shipping",
    warranty: "None",
    quality: "Variable",
    pickup: true,
    condition: "Mixed",
    getDeepLink: (query) => `https://offerup.com/search/?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://offerup.com/search/?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "C",
    pickupEtaHours: 1,
    sellerRating: 3.2,
    sellerReviewCount: 8,
  },
  facebook: {
    name: "Facebook Marketplace",
    type: "Marketplace",
    rating: 3.8,
    delivery: "Local pickup",
    warranty: "None",
    quality: "Variable",
    pickup: true,
    condition: "Mixed",
    getDeepLink: (query) => `https://www.facebook.com/marketplace/search/?query=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.facebook.com/marketplace/search/?query=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "C",
    pickupEtaHours: 1,
    sellerRating: 2.8,
    sellerReviewCount: 3,
  },
  carid: {
    name: "CARiD",
    type: "Specialty",
    rating: 4.4,
    delivery: "2-4 day delivery",
    warranty: "Manufacturer warranty",
    quality: "Premium Quality",
    pickup: false,
    condition: "New",
    getDeepLink: (query) => `https://www.carid.com/search/?query=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.carid.com/search/?query=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "B",
    warrantyType: "1-year",
  },
  autoanything: {
    name: "AutoAnything",
    type: "Specialty",
    rating: 4.3,
    delivery: "2-5 day delivery",
    warranty: "1-year warranty",
    quality: "Standard Quality",
    pickup: false,
    condition: "New",
    getDeepLink: (query) => `https://www.autoanything.com/search?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.autoanything.com/search?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "C",
    warrantyType: "1-year",
  },
  jcwhitney: {
    name: "JC Whitney",
    type: "Specialty",
    rating: 4.1,
    delivery: "3-5 day delivery",
    warranty: "1-year warranty",
    quality: "Standard Quality",
    pickup: false,
    condition: "New",
    getDeepLink: (query) => `https://www.jcwhitney.com/search?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.jcwhitney.com/search?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "C",
    warrantyType: "1-year",
  },
  summitracing: {
    name: "Summit Racing",
    type: "Specialty",
    rating: 4.5,
    delivery: "2-3 day delivery",
    warranty: "Manufacturer warranty",
    quality: "Premium Quality",
    pickup: false,
    condition: "New",
    getDeepLink: (query) => `https://www.summitracing.com/search?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.summitracing.com/search?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "B",
    warrantyType: "1-year",
  },
  pepboys: {
    name: "Pep Boys",
    type: "Retailer",
    rating: 4.2,
    delivery: "Same-day pickup available",
    warranty: "90-day warranty",
    quality: "Standard Quality",
    pickup: true,
    condition: "New",
    getDeepLink: (query) => `https://www.pepboys.com/search?q=${encodeURIComponent(query)}`,
    getProductUrl: (query, year, make, model) => {
      const vehicleStr = year && make && model ? `+${year}+${make}+${model}` : "";
      return `https://www.pepboys.com/search?q=${encodeURIComponent(query)}${vehicleStr}`;
    },
    reliabilityTier: "B",
    pickupEtaHours: 3,
    warrantyType: "90-day",
  },
};

export function getStoreMetadata(storeName: string): StoreInfo | null {
  const key = Object.keys(storeMetadata).find(
    k => storeMetadata[k].name.toLowerCase() === storeName.toLowerCase()
  );
  return key ? storeMetadata[key] : null;
}
