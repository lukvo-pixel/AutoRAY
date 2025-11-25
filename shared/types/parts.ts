export type PartQualityTier = "OEM" | "Premium" | "Midrange" | "Budget";

export interface StoreRating {
  name: string;
  rating: number;
  reviewCount: number;
}

export interface DeliveryInfo {
  availability: "In-Store" | "Same-Day" | "Next-Day" | "Standard";
  estimatedDays: number;
  shippingCost: number;
}

export interface PartOffer {
  id: string;
  provider: "AutoZone" | "OReilly" | "Advance" | "NAPA" | "OfferUp";
  store: StoreRating;
  title: string;
  brand: string;
  partNumber?: string;
  qualityTier: PartQualityTier;
  price: number;
  url: string;
  delivery: DeliveryInfo;
  distanceMiles?: number;
  inStock: boolean;
}

export interface EvoScoreBreakdown {
  priceScore: number;
  qualityScore: number;
  deliveryScore: number;
  ratingScore: number;
}

export interface OfferScore {
  offerId: string;
  evoScore: number;
  breakdown: EvoScoreBreakdown;
  reasoning: string;
}

export interface EvoScoreResult {
  bestOfferId: string | null;
  scores: OfferScore[];
  summary: string;
}

export interface PartsSearchResponse {
  query: string;
  location?: string;
  offers: PartOffer[];
  evoScore: EvoScoreResult;
}
