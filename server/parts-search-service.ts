import type { PartOffer, PartQualityTier } from "@shared/types/parts";

interface ProviderAdapter {
  name: "AutoZone" | "OReilly" | "Advance" | "NAPA" | "OfferUp";
  getOffers(query: string, location?: string): PartOffer[];
}

const QUALITY_TIERS: Record<string, PartQualityTier> = {
  bosch: "Premium",
  denso: "Premium",
  ac_delco: "OEM",
  mopar: "OEM",
  genuine: "OEM",
  motorcraft: "OEM",
  fram: "Midrange",
  mann: "Midrange",
  hastings: "Midrange",
  lumax: "Budget",
  carquest: "Budget",
};

function getQualityTier(brand: string): PartQualityTier {
  const lower = brand.toLowerCase();
  for (const [key, tier] of Object.entries(QUALITY_TIERS)) {
    if (lower.includes(key)) return tier;
  }
  return "Midrange";
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

const autoZoneAdapter: ProviderAdapter = {
  name: "AutoZone",
  getOffers: (query: string, location?: string): PartOffer[] => [
    {
      id: generateId(),
      provider: "AutoZone",
      store: { name: "AutoZone", rating: 4.3, reviewCount: 8542 },
      title: query,
      brand: "AC Delco",
      partNumber: "PF2232",
      qualityTier: "OEM",
      price: 12.99,
      url: `https://www.autozone.com/search?q=${encodeURIComponent(query)}`,
      delivery: { availability: "In-Store", estimatedDays: 0, shippingCost: 0 },
      distanceMiles: location ? Math.floor(Math.random() * 15) : undefined,
      inStock: true,
    },
    {
      id: generateId(),
      provider: "AutoZone",
      store: { name: "AutoZone", rating: 4.3, reviewCount: 8542 },
      title: query,
      brand: "FRAM",
      partNumber: "PH2232",
      qualityTier: "Midrange",
      price: 8.49,
      url: `https://www.autozone.com/search?q=${encodeURIComponent(query)}`,
      delivery: { availability: "In-Store", estimatedDays: 0, shippingCost: 0 },
      distanceMiles: location ? Math.floor(Math.random() * 12) : undefined,
      inStock: true,
    },
  ],
};

const oReillyAdapter: ProviderAdapter = {
  name: "OReilly",
  getOffers: (query: string, location?: string): PartOffer[] => [
    {
      id: generateId(),
      provider: "OReilly",
      store: { name: "O'Reilly Auto Parts", rating: 4.1, reviewCount: 6821 },
      title: query,
      brand: "Bosch",
      partNumber: "6038",
      qualityTier: "Premium",
      price: 15.99,
      url: `https://www.oreillyauto.com/search?q=${encodeURIComponent(query)}`,
      delivery: { availability: "Same-Day", estimatedDays: 0, shippingCost: 0 },
      distanceMiles: location ? Math.floor(Math.random() * 18) : undefined,
      inStock: true,
    },
  ],
};

const advanceAdapter: ProviderAdapter = {
  name: "Advance",
  getOffers: (query: string, location?: string): PartOffer[] => [
    {
      id: generateId(),
      provider: "Advance",
      store: { name: "Advance Auto Parts", rating: 3.9, reviewCount: 5234 },
      title: query,
      brand: "Lumax",
      partNumber: "LX2232",
      qualityTier: "Budget",
      price: 6.99,
      url: `https://shop.advanceautoparts.com/web/SearchResults?searchTerm=${encodeURIComponent(query)}`,
      delivery: { availability: "Next-Day", estimatedDays: 1, shippingCost: 5.99 },
      distanceMiles: location ? Math.floor(Math.random() * 20) : undefined,
      inStock: true,
    },
  ],
};

const napaAdapter: ProviderAdapter = {
  name: "NAPA",
  getOffers: (query: string, location?: string): PartOffer[] => [
    {
      id: generateId(),
      provider: "NAPA",
      store: { name: "NAPA Auto Parts", rating: 4.4, reviewCount: 7654 },
      title: query,
      brand: "Denso",
      partNumber: "DQ0048",
      qualityTier: "Premium",
      price: 18.49,
      url: `https://www.napaonline.com/en/search?text=${encodeURIComponent(query)}`,
      delivery: { availability: "Same-Day", estimatedDays: 0, shippingCost: 0 },
      distanceMiles: location ? Math.floor(Math.random() * 10) : undefined,
      inStock: true,
    },
  ],
};

const offerupAdapter: ProviderAdapter = {
  name: "OfferUp",
  getOffers: (query: string, location?: string): PartOffer[] => [
    {
      id: generateId(),
      provider: "OfferUp",
      store: { name: "OfferUp Marketplace", rating: 3.7, reviewCount: 3421 },
      title: query,
      brand: "Generic",
      qualityTier: "Budget",
      price: 5.99,
      url: `https://offerup.com/search/?q=${encodeURIComponent(query)}`,
      delivery: { availability: "Standard", estimatedDays: 3, shippingCost: 3.99 },
      distanceMiles: location ? Math.floor(Math.random() * 25) : undefined,
      inStock: true,
    },
  ],
};

const adapters: ProviderAdapter[] = [autoZoneAdapter, oReillyAdapter, advanceAdapter, napaAdapter, offerupAdapter];

export function searchPartOffers(query: string, location?: string): PartOffer[] {
  const allOffers: PartOffer[] = [];

  for (const adapter of adapters) {
    const offers = adapter.getOffers(query, location);
    allOffers.push(...offers);
  }

  return allOffers;
}
