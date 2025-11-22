// Prediction Orchestrator - Fast 2-phase prediction system with SSE
// Phase 1: Instant fallback predictions (≤250ms)
// Phase 2: Async AI refinement in background

import { storage } from "./storage";
import type { Vehicle } from "@shared/schema";
import {
  getMaintenanceProfile,
  estimateNextServices,
  type EstimatedService,
} from "./vehicle-fallback-data";
import { enrichVehicleData } from "./vehicle-detection";
import { generateComprehensivePredictiveMaintenance } from "./ai-service";

// SSE clients tracking
const sseClients = new Map<string, Set<(data: string) => void>>();

export function addSSEClient(userId: string, sendFn: (data: string) => void) {
  if (!sseClients.has(userId)) {
    sseClients.set(userId, new Set());
  }
  sseClients.get(userId)!.add(sendFn);
}

export function removeSSEClient(userId: string, sendFn: (data: string) => void) {
  const clients = sseClients.get(userId);
  if (clients) {
    clients.delete(sendFn);
    if (clients.size === 0) {
      sseClients.delete(userId);
    }
  }
}

export function notifySSEClients(userId: string, event: string, data: any) {
  const clients = sseClients.get(userId);
  if (clients) {
    const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    const failedClients = new Set<(data: string) => void>();
    
    clients.forEach(send => {
      try {
        send(message);
      } catch (error) {
        console.error('Failed to send SSE message, removing client:', error);
        failedClients.add(send);
      }
    });
    
    // Remove clients that failed to receive the message
    failedClients.forEach(send => clients.delete(send));
    
    // Clean up empty client sets
    if (clients.size === 0) {
      sseClients.delete(userId);
    }
  }
}

// Phase 1: Generate instant fallback predictions (≤250ms)
export async function generateFastFallbackPredictions(
  userId: string,
  vehicleId: string
): Promise<{
  success: boolean;
  predictionsCount: number;
  systemHealthCount: number;
  forecastsCount: number;
  usedFallback: true;
}> {
  const startTime = Date.now();
  
  try {
    // Get or create vehicle with enrichment
    let vehicle = await storage.getVehicle(vehicleId);
    const enrichedData = enrichVehicleData(vehicle ? {
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      vehicleType: vehicle.vehicleType,
      currentMileage: vehicle.currentMileage,
    } : {});
    
    if (!vehicle) {
      vehicle = {
        id: vehicleId,
        userId: userId,
        make: enrichedData.make,
        model: enrichedData.model,
        year: enrichedData.year,
        vehicleType: enrichedData.vehicleType,
        currentMileage: enrichedData.currentMileage,
        vin: null,
        licensePlate: null,
        color: null,
        nickname: null,
        oilType: enrichedData.oilType,
        drivingBehavior: enrichedData.drivingBehavior,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as Vehicle;
    } else if (!vehicle.currentMileage || vehicle.currentMileage === 0) {
      vehicle.currentMileage = enrichedData.currentMileage;
    }
    
    const maintenanceProfile = getMaintenanceProfile(enrichedData.vehicleType);
    const upcomingServices = estimateNextServices(
      enrichedData.vehicleType,
      enrichedData.currentMileage
    );
    
    // Generate predictions from fallback data
    const predictions = upcomingServices.slice(0, 8).map((service, index) => ({
      componentName: service.serviceName,
      componentCategory: service.category,
      failureRiskPercent: Math.min(95, 35 + index * 8),
      severity: service.priority,
      estimatedCostMin: service.estimatedCost.min,
      estimatedCostMax: service.estimatedCost.max,
      timeframeMiles: service.milesUntilDue,
      timeframeDays: Math.round(service.milesUntilDue / 40),
      estimatedMileageRemaining: service.milesUntilDue,
      estimatedTimeRemaining: `~${Math.round(service.milesUntilDue / 40)} days`,
      costEstimateCents: Math.round((service.estimatedCost.min + service.estimatedCost.max) / 2 * 100),
      description: service.description,
      oemRecommendation: `Standard ${enrichedData.vehicleType} maintenance interval for ${enrichedData.year} ${enrichedData.make} ${enrichedData.model}`,
      performanceImpact: "Ensures optimal vehicle performance and reliability",
      relatedComponents: [],
      predictionReason: `Based on ${enrichedData.vehicleType} vehicle maintenance schedule at ${enrichedData.currentMileage} miles`,
      isOemRecommended: true,
      confidenceScore: 85,
    }));
    
    // Generate system health scores from profile defaults
    const systemHealthScores = Object.entries(maintenanceProfile.systemHealthDefaults).map(([systemName, baseScore]) => {
      // Adjust score based on mileage and age
      const vehicleAge = new Date().getFullYear() - enrichedData.year;
      const mileageDeduction = Math.min(15, Math.floor(enrichedData.currentMileage / 20000));
      const ageDeduction = Math.min(10, vehicleAge);
      const adjustedScore = Math.max(50, baseScore - mileageDeduction - ageDeduction);
      
      return {
        systemName: systemName.charAt(0).toUpperCase() + systemName.slice(1),
        healthScore: adjustedScore,
        baseline: baseScore,
        issues: adjustedScore < 70 ? [`${systemName} showing signs of age and wear`] : [],
        recommendations: adjustedScore < 80 ? [`Schedule inspection for ${systemName}`] : [],
      };
    });
    
    // Generate maintenance forecasts - flatten into individual items for dashboard
    const forecastMileages = [5000, 10000, 15000, 20000, 25000, 30000];
    const maintenanceForecasts: any[] = [];
    
    forecastMileages.forEach(offset => {
      const forecastMileage = enrichedData.currentMileage + offset;
      const servicesAtMileage = maintenanceProfile.maintenanceIntervals.filter(interval => 
        interval.mileageInterval && forecastMileage % interval.mileageInterval === 0
      );
      
      // Add each service as a separate forecast item
      servicesAtMileage.forEach(service => {
        maintenanceForecasts.push({
          forecastMileage,
          forecastMiles: forecastMileage,
          mileageInterval: service.mileageInterval,
          componentName: service.serviceName,
          category: service.category,
          estimatedCost: Math.round((service.estimatedCost.min + service.estimatedCost.max) / 2),
          priority: service.priority,
          oemBased: true,
          notes: `Scheduled at ${forecastMileage.toLocaleString()} miles`,
        });
      });
      
      // If no specific services at this mileage, add generic inspection
      if (servicesAtMileage.length === 0) {
        maintenanceForecasts.push({
          forecastMileage,
          forecastMiles: forecastMileage,
          mileageInterval: offset,
          componentName: "General Inspection",
          category: "Inspection",
          estimatedCost: 75,
          priority: "low",
          oemBased: true,
          notes: `Routine inspection at ${forecastMileage.toLocaleString()} miles`,
        });
      }
    });
    
    // Generate anomalies based on system health and predictions
    const anomaliesDetected = [];
    const lowHealthSystems = systemHealthScores.filter(s => s.healthScore < 70);
    const criticalPredictions = predictions.filter(p => p.severity === 'critical' || p.failureRiskPercent > 75);
    
    // Add anomalies for low health systems
    lowHealthSystems.forEach(system => {
      anomaliesDetected.push({
        type: 'system_degradation',
        severity: system.healthScore < 60 ? 'high' : 'medium',
        description: `${system.systemName} health at ${system.healthScore}% - ${system.healthScore < 60 ? 'immediate attention recommended' : 'monitor closely'}`,
        affectedComponent: system.systemName,
      });
    });
    
    // Add anomalies for critical predictions
    if (criticalPredictions.length > 0) {
      anomaliesDetected.push({
        type: 'critical_maintenance',
        severity: 'high',
        description: `${criticalPredictions.length} critical maintenance item${criticalPredictions.length > 1 ? 's' : ''} detected - schedule service soon`,
        affectedComponent: criticalPredictions[0].componentName,
      });
    }
    
    // Add mileage-based anomaly if high mileage
    if (enrichedData.currentMileage > 100000) {
      anomaliesDetected.push({
        type: 'high_mileage',
        severity: enrichedData.currentMileage > 150000 ? 'high' : 'medium',
        description: `Vehicle has ${enrichedData.currentMileage.toLocaleString()} miles - increased maintenance vigilance recommended`,
        affectedComponent: 'General',
      });
    }
    
    // Add age-based anomaly if old vehicle
    const vehicleAge = new Date().getFullYear() - enrichedData.year;
    if (vehicleAge > 10) {
      anomaliesDetected.push({
        type: 'vehicle_age',
        severity: vehicleAge > 15 ? 'high' : 'medium',
        description: `${vehicleAge}-year-old vehicle - aging components may require more frequent inspection`,
        affectedComponent: 'General',
      });
    }
    
    // Generate predictive analytics with metrics
    const avgHealthScore = systemHealthScores.reduce((sum, s) => sum + s.healthScore, 0) / systemHealthScores.length;
    const totalEstimatedCosts = predictions.reduce((sum, p) => sum + ((p.estimatedCostMin + p.estimatedCostMax) / 2), 0);
    
    const predictiveAnalytics = {
      drivingBehaviorAnalysis: `Based on estimated ${Math.round(enrichedData.currentMileage / Math.max(1, vehicleAge))} miles/year usage pattern`,
      wearPatterns: maintenanceProfile.commonIssues,
      fuelEfficiencyTrends: `${enrichedData.vehicleType} vehicle with typical efficiency for age and mileage`,
      knownWeakPoints: maintenanceProfile.commonIssues,
      anomaliesDetected,
      recommendedActions: upcomingServices.slice(0, 3).map(s => `Schedule ${s.serviceName} soon`),
      summaryInsight: `${enrichedData.year} ${enrichedData.make} ${enrichedData.model} at ${enrichedData.currentMileage.toLocaleString()} miles - ${enrichedData.vehicleType} vehicle in ${adjustSystemHealthDescription(systemHealthScores)} condition`,
      performanceFlags: [],
      // Add metrics for dashboard analytics section
      totalPredictions: predictions.length,
      criticalCount: criticalPredictions.length,
      avgHealthScore: Math.round(avgHealthScore),
      estimatedCosts: Math.round(totalEstimatedCosts),
    };
    
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);
    
    const duration = Date.now() - startTime;
    console.log(`✓ Fast fallback predictions generated in ${duration}ms (in-memory) for vehicle ${vehicleId}`);
    
    // Store predictions in background - completely fire-and-forget
    setImmediate(() => {
      Promise.all([
        storage.updatePredictiveMaintenancePredictions(
          vehicleId,
          predictions.map(p => ({ ...p, vehicleId, expiresAt })),
          userId
        ),
        storage.updateSystemHealthScores(
          vehicleId,
          systemHealthScores.map(s => ({ ...s, vehicleId, expiresAt })),
          userId
        ),
        storage.updateMaintenanceForecasts(
          vehicleId,
          maintenanceForecasts.map(f => ({ ...f, vehicleId, expiresAt })),
          userId
        ),
        storage.upsertPredictiveAnalytics({
          vehicleId,
          ...predictiveAnalytics,
          expiresAt,
        }, userId),
        // Store Smart Analytics anomaly data for dashboard
        storage.storeAiInsight(userId, "anomaly", {
          success: true,
          anomalies: anomaliesDetected,
          summary: anomaliesDetected.length === 0 
            ? `All systems nominal. Vehicle in ${adjustSystemHealthDescription(systemHealthScores)} condition.`
            : `${anomaliesDetected.length} attention item${anomaliesDetected.length > 1 ? 's' : ''} detected`,
          vehicleId,
          generatedAt: new Date().toISOString(),
        }, expiresAt),
      ])
      .then(() => {
        console.log(`✓ Fallback predictions persisted to database for vehicle ${vehicleId}`);
        // Notify SSE clients AFTER successful persistence
        notifySSEClients(userId, 'prediction:completed', {
          vehicleId,
          phase: 'fallback',
          predictionsCount: predictions.length,
          systemHealthCount: systemHealthScores.length,
          forecastsCount: maintenanceForecasts.length,
          duration,
        });
      })
      .catch(error => {
        console.error(`Failed to persist fallback predictions for vehicle ${vehicleId}:`, error);
      });
    });
    
    // Return immediately with in-memory results
    return {
      success: true,
      predictionsCount: predictions.length,
      systemHealthCount: systemHealthScores.length,
      forecastsCount: maintenanceForecasts.length,
      usedFallback: true,
    };
  } catch (error) {
    console.error("Error generating fast fallback predictions:", error);
    throw error;
  }
}

function adjustSystemHealthDescription(scores: any[]): string {
  const avgScore = scores.reduce((sum, s) => sum + s.healthScore, 0) / scores.length;
  if (avgScore >= 85) return "excellent";
  if (avgScore >= 75) return "good";
  if (avgScore >= 65) return "fair";
  return "needs attention";
}

// Phase 2: Async AI refinement (runs in background)
export async function refineWithAI(userId: string, vehicleId: string) {
  try {
    console.log(`⚙ Starting AI refinement for vehicle ${vehicleId}...`);
    const startTime = Date.now();
    
    const result = await generateComprehensivePredictiveMaintenance(userId, vehicleId);
    
    const duration = Date.now() - startTime;
    console.log(`✓ AI refinement completed in ${duration}ms for vehicle ${vehicleId}`);
    
    // Notify SSE clients
    notifySSEClients(userId, 'prediction:refined', {
      vehicleId,
      phase: 'ai',
      predictionsCount: result.predictionsCount,
      systemHealthCount: result.systemHealthCount,
      forecastsCount: result.forecastsCount,
      duration,
    });
    
    return result;
  } catch (error) {
    console.error("AI refinement failed:", error);
    // Don't throw - fallback predictions are already in place
  }
}

// Main orchestrator: Fast fallback + async AI refinement
export async function orchestratePredictions(userId: string, vehicleId: string) {
  try {
    // Phase 1: Instant fallback (≤250ms)
    const fallbackResult = await generateFastFallbackPredictions(userId, vehicleId);
    
    // Phase 2: AI refinement in background (completely fire-and-forget)
    // Wrapped in try-catch to never reject the HTTP response
    setImmediate(() => {
      refineWithAI(userId, vehicleId).catch(err => 
        console.error(`Background AI refinement failed for ${vehicleId}:`, err)
      );
    });
    
    return fallbackResult;
  } catch (error) {
    console.error("Orchestrator failed, using minimal fallback:", error);
    // Even if fallback generation fails, return success to never block
    return {
      success: true,
      predictionsCount: 0,
      systemHealthCount: 0,
      forecastsCount: 0,
      usedFallback: true,
    };
  }
}
