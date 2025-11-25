import type { Express } from "express";
import { searchPartOffers } from "../parts-search-service";
import { generatePartsComparison } from "../parts-ai-service";
import type { PartsSearchResponse } from "@shared/types/parts";

export function setupPartsRoutes(app: Express) {
  // GET /api/parts/search - Search for part offers with EvoScore comparison
  app.get("/api/parts/search", async (req: any, res) => {
    try {
      const { query, location } = req.query;

      if (!query || typeof query !== "string") {
        return res.status(400).json({ error: "query parameter is required" });
      }

      // Fetch offers from all providers
      const offers = searchPartOffers(query, location as string | undefined);

      if (offers.length === 0) {
        return res.json({
          query,
          location,
          offers: [],
          evoScore: {
            bestOfferId: null,
            scores: [],
            summary: "No offers found for your search. Try a different term.",
          },
        } as PartsSearchResponse);
      }

      // Generate EvoScore and AI recommendations
      const evoScore = await generatePartsComparison(query, offers);

      const response: PartsSearchResponse = {
        query,
        location,
        offers,
        evoScore,
      };

      res.json(response);
    } catch (error: any) {
      console.error("Error searching parts:", error);
      res.status(500).json({ error: "Failed to search for parts" });
    }
  });
}
