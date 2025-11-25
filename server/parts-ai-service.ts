import type { PartOffer, EvoScoreResult } from "@shared/types/parts";
import OpenAI from "openai";

function normalizeScore(value: number, min: number, max: number): number {
  if (max === min) return 50;
  return Math.round(((value - min) / (max - min)) * 100);
}

function getQualityScoreMultiplier(tier: string): number {
  const multipliers: Record<string, number> = {
    OEM: 100,
    Premium: 85,
    Midrange: 60,
    Budget: 40,
  };
  return multipliers[tier] || 60;
}

function calculateOfferScores(offers: PartOffer[]) {
  // Find price range
  const prices = offers.map((o) => o.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  // Find delivery ranges
  const deliveryDays = offers.map((o) => o.delivery.estimatedDays);
  const maxDays = Math.max(...deliveryDays);

  // Calculate scores for each offer
  return offers.map((offer) => {
    // Price Score (lower price = higher score)
    const priceScore = normalizeScore(maxPrice - offer.price, 0, maxPrice - minPrice);

    // Quality Score (based on tier)
    const qualityScore = getQualityScoreMultiplier(offer.qualityTier);

    // Delivery Score (faster = higher score)
    const deliverySpeedScore = normalizeScore(maxDays - offer.delivery.estimatedDays, 0, maxDays);
    const shippingCostScore = offer.delivery.shippingCost === 0 ? 100 : Math.max(0, 100 - offer.delivery.shippingCost * 5);
    const deliveryScore = (deliverySpeedScore + shippingCostScore) / 2;

    // Rating Score (based on store rating and review count)
    const ratingScore = (offer.store.rating / 5) * 100;

    // Weighted EvoScore
    const evoScore = Math.round(
      priceScore * 0.4 + qualityScore * 0.3 + deliveryScore * 0.2 + ratingScore * 0.1
    );

    return {
      offerId: offer.id,
      evoScore,
      breakdown: {
        priceScore: Math.round(priceScore),
        qualityScore: Math.round(qualityScore),
        deliveryScore: Math.round(deliveryScore),
        ratingScore: Math.round(ratingScore),
      },
      offer,
    };
  });
}

export async function generatePartsComparison(
  query: string,
  offers: PartOffer[],
  vehicleContext?: string
): Promise<EvoScoreResult> {
  if (offers.length === 0) {
    return {
      bestOfferId: null,
      scores: [],
      summary: "No offers found for your search.",
    };
  }

  const scoredOffers = calculateOfferScores(offers);
  const bestOffer = scoredOffers.reduce((best, current) => (current.evoScore > best.evoScore ? current : best));

  // Use OpenAI to generate reasoning
  const offersList = scoredOffers
    .map(
      (s) =>
        `- ${s.offer.brand} ${s.offer.title} (${s.offer.qualityTier}): $${s.offer.price.toFixed(2)} at ${s.offer.store.name} (${s.offer.store.rating}⭐), EvoScore: ${s.evoScore}/100`
    )
    .join("\n");

  const prompt = `You are EvoSync, an expert automotive parts advisor. Analyze these ${query} part offers and provide brief, practical reasoning for each option.

Offers:
${offersList}

${vehicleContext ? `Vehicle Context: ${vehicleContext}` : ""}

For each offer, provide a one-sentence explanation of its key strength (e.g., "Best overall value", "Premium OEM quality", "Fastest delivery", "Budget-friendly option").

Then provide a 1-2 sentence overall recommendation explaining why the best option (highest EvoScore) is recommended.

Format your response as JSON:
{
  "explanations": {
    "[offerId]": "brief one-liner explanation"
  },
  "summary": "overall recommendation"
}`;

  try {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 500,
    });

    const content = response.choices[0]?.message?.content || "{}";
    const parsed = JSON.parse(content);

    const scores = scoredOffers.map((s) => ({
      offerId: s.offerId,
      evoScore: s.evoScore,
      breakdown: s.breakdown,
      reasoning: parsed.explanations?.[s.offerId] || "Reliable option for your needs.",
    }));

    return {
      bestOfferId: bestOffer.offerId,
      scores,
      summary: parsed.summary || "Select the option that best fits your needs and budget.",
    };
  } catch (error) {
    console.error("Error generating parts comparison:", error);

    // Fallback scoring without AI
    return {
      bestOfferId: bestOffer.offerId,
      scores: scoredOffers.map((s) => ({
        offerId: s.offerId,
        evoScore: s.evoScore,
        breakdown: s.breakdown,
        reasoning: s.offer.qualityTier === "OEM" 
          ? "Factory original specification"
          : s.offer.price === Math.min(...offers.map(o => o.price))
          ? "Best price option"
          : "Reliable choice",
      })),
      summary: `${bestOffer.offer.brand} ${bestOffer.offer.title} offers the best overall value at $${bestOffer.offer.price.toFixed(2)} from ${bestOffer.offer.store.name}.`,
    };
  }
}
