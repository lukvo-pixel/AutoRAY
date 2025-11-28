// Deep Analysis Orchestrator - Generates complete vehicle analytics
// Phase 1: Instant fallback analytics (≤250ms)
// Phase 2: Async AI refinement in background

import { storage } from "./storage";
import type { Vehicle } from "@shared/schema";
import {
  generateSystemHealthScores,
  generateSmartAnalytics,
  generateLongTermForecasts,
  calculateSystemHealth,
} from "./analysis-core";
import { notifySSEClients } from "./sse-manager";

/**
 * Phase 1: Generate instant fallback analytics (≤250ms)
 * Creates comprehensive analytics using heuristic-based calculations
 */
export async function generateFastFallbackAnalytics(
  userId: string,
  vehicleId: string
): Promise<{
  success: boolean;
  systemHealthCount: number;
  smartAnalyticsGenerated: boolean;
  forecastsCount: number;
  usedFallback: true;
}> {
  const startTime = Date.now();
  
  try {
    console.log(`🚀 Starting fast fallback analytics for vehicle ${vehicleId}...`);
    
    // Get vehicle and maintenance records
    const [vehicle, maintenanceRecords] = await Promise.all([
      storage.getVehicle(vehicleId),
      storage.getMaintenanceRecords(userId, vehicleId),
    ]);

    if (!vehicle) {
      throw new Error(`Vehicle ${vehicleId} not found`);
    }

    // Generate all analytics in parallel
    const systemHealthScores = generateSystemHealthScores(vehicle, maintenanceRecords);
    const smartAnalytics = generateSmartAnalytics(vehicle, maintenanceRecords);
    const longTermForecasts = generateLongTermForecasts(vehicle, maintenanceRecords);

    console.log(`✓ Generated fallback analytics:
      - System Health: ${systemHealthScores.length} systems
      - Smart Analytics: ${smartAnalytics ? 'Yes' : 'No'}
      - Forecasts: ${longTermForecasts.length} items
      Duration: ${Date.now() - startTime}ms`);

    // Persist asynchronously (fire-and-forget)
    setImmediate(async () => {
      try {
        console.log(`💾 Persisting fallback analytics for vehicle ${vehicleId}...`);
        
        // Persist all analytics to database
        await Promise.all([
          // System Health Scores
          storage.updateSystemHealthScores(
            vehicleId,
            systemHealthScores.map(score => ({ ...score, userId })),
            userId
          ),
          
          // Smart Analytics (upsert single row per vehicle - userId handled by storage layer)
          storage.upsertPredictiveAnalytics(smartAnalytics, userId),
          
          // Long-Term Forecasts
          storage.updateMaintenanceForecasts(
            vehicleId,
            longTermForecasts.map(forecast => ({ ...forecast, userId })),
            userId
          ),
        ]);

        console.log(`✓ Fallback analytics persisted for vehicle ${vehicleId}`);
        
        // Notify SSE clients that analytics are ready
        notifySSEClients(userId, 'analysis:fallback', {
          vehicleId,
          phase: 'fallback',
          systemHealthCount: systemHealthScores.length,
          smartAnalyticsGenerated: true,
          forecastsCount: longTermForecasts.length,
          duration: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        });
      } catch (persistError) {
        console.error(`❌ Failed to persist fallback analytics for ${vehicleId}:`, persistError);
        
        // Notify about persistence failure
        notifySSEClients(userId, 'analysis:error', {
          vehicleId,
          phase: 'persistence',
          error: persistError instanceof Error ? persistError.message : String(persistError),
          timestamp: new Date().toISOString(),
        });
      }
    });
    
    // Return immediately with in-memory results
    return {
      success: true,
      systemHealthCount: systemHealthScores.length,
      smartAnalyticsGenerated: true,
      forecastsCount: longTermForecasts.length,
      usedFallback: true,
    };
  } catch (error) {
    console.error("❌ Error generating fast fallback analytics:", error);
    throw error;
  }
}

/**
 * Simplified orchestrator - just generates fallback analytics
 * AI refinement is handled separately via the chat interface
 */
export async function orchestrateDeepAnalysis(userId: string, vehicleId: string) {
  try {
    console.log(`🔍 Orchestrating deep analysis for vehicle ${vehicleId}...`);
    
    // Generate fast fallback analytics (≤250ms)
    const result = await generateFastFallbackAnalytics(userId, vehicleId);

    // Also recalculate Smart Analytics + Market Value in background
    setImmediate(async () => {
      try {
        await storage.recalculateVehicleAnalytics(userId, vehicleId);
        console.log(`✓ Smart analytics recalculated for ${vehicleId}`);
      } catch (error) {
        console.error(`❌ Failed to recalculate analytics for ${vehicleId}:`, error);
      }
    });
    
    console.log(`✓ Deep analysis orchestration completed for ${vehicleId}`);
    return result;
  } catch (error) {
    console.error("❌ Orchestrator failed:", error);
    // Return error - don't silently succeed on failure
    throw error;
  }
}
