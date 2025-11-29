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
import { addSSEClient, removeSSEClient, notifySSEClients } from "./sse-manager";

// Re-export SSE functions for backwards compatibility
export { addSSEClient, removeSSEClient, notifySSEClients };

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
    
    // PHASE 1 FIX: Generate predictions from REAL risk signals, not fake sequential numbers
    // Import risk scoring engine
    const { calculateRiskScore } = await import("./risk-scoring-engine");
    
    // Generate predictions with data-driven risk scores
    let predictions = upcomingServices.slice(0, 8).map((service) => {
      // Calculate real risk based on mileage, time, driving conditions
      const riskResult = calculateRiskScore(
        {
          intervalMiles: service.milesUntilDue,
          intervalMonths: 6, // Approximate
          serviceName: service.serviceName,
        },
        vehicle,
        vehicle.lastServiceMileage,
        vehicle.lastServiceDate,
        vehicle.drivingBehavior || "normal",
        vehicle.drivingEnvironment || "mixed",
        vehicle.climate || "mild"
      );

      return {
        componentName: service.serviceName,
        componentCategory: service.category,
        failureRiskPercent: riskResult.failureRiskPercent, // NOW DATA-DRIVEN!
        confidence: riskResult.confidenceLevel,
        riskExplanation: riskResult.riskExplanation,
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
        predictionReason: `Based on ${enrichedData.vehicleType} vehicle maintenance schedule at ${enrichedData.currentMileage} miles. ${riskResult.riskExplanation}`,
        isOemRecommended: 1,
        confidenceScore: Math.round(
          riskResult.confidenceLevel === "high"
            ? 90
            : riskResult.confidenceLevel === "medium"
              ? 70
              : 50
        ),
      };
    });

    // PHASE 4: Apply failure cascades (fixes: "No Failure Cascades – Treats components independently")
    const { adjustRiskWithCascades } = await import("./failure-cascade-engine");
    predictions = predictions.map(pred => {
      const { adjustedRisk, cascadeNote } = adjustRiskWithCascades(pred.componentName, predictions);
      return {
        ...pred,
        failureRiskPercent: adjustedRisk,
        cascadeNote: cascadeNote,
        predictionReason: cascadeNote ? `${pred.predictionReason}. ${cascadeNote}` : pred.predictionReason,
      };
    });
    
    // DASHBOARD FIX: Generate REAL system health scores using the same risk engine as predictions
    // Map each system to its related predictions to calculate actual health
    const systemHealthScores = Object.entries(maintenanceProfile.systemHealthDefaults).map(([systemName, baseScore]) => {
      // Find all predictions related to this system
      const systemPredictions = predictions.filter(p => 
        p.componentCategory?.toLowerCase().includes(systemName.toLowerCase()) ||
        systemName.toLowerCase().includes(p.componentCategory?.toLowerCase() || '')
      );
      
      // Calculate health from predictions' risk scores
      const avgFailureRisk = systemPredictions.length > 0 
        ? Math.round(systemPredictions.reduce((sum, p) => sum + p.failureRiskPercent, 0) / systemPredictions.length)
        : 0;
      
      // Health = 100 - risk (e.g., 30% risk = 70% health)
      const healthPercent = Math.max(5, Math.min(100, 100 - avgFailureRisk));
      const topPrediction = systemPredictions.length > 0 ? systemPredictions[0] : null;
      
      // Build topFactors array from predictions for tooltip
      const topFactors: string[] = [];
      if (topPrediction?.predictionReason) {
        topFactors.push(topPrediction.predictionReason);
      }
      if (topPrediction?.riskExplanation) {
        topFactors.push(topPrediction.riskExplanation);
      }
      if (systemPredictions.length > 1) {
        topFactors.push(`${systemPredictions.length} systems monitored in this category`);
      }
      if (topFactors.length === 0) {
        topFactors.push(`System health based on ${systemPredictions.length} components`);
      }
      
      return {
        systemName: systemName.charAt(0).toUpperCase() + systemName.slice(1),
        healthScore: healthPercent,
        failureRiskPercent: avgFailureRisk,
        confidence: topPrediction?.confidence || "medium",
        topFactors: topFactors,
        baseline: baseScore,
        issues: healthPercent < 70 ? [topPrediction?.predictionReason || `${systemName} showing elevated risk`] : [],
        recommendations: healthPercent < 80 ? [`Review ${systemName} maintenance schedule`] : [],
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
      wearPatterns: maintenanceProfile.commonIssues.join(", "),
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
        // Notify SSE clients about the persistence failure
        notifySSEClients(userId, 'prediction:error', {
          vehicleId,
          phase: 'fallback',
          error: error.message || "Failed to persist predictions",
          timestamp: new Date().toISOString(),
        });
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

// Simplified orchestrator - just generates fallback predictions
// AI refinement is handled separately via the chat interface
export async function orchestratePredictions(userId: string, vehicleId: string) {
  try {
    // Generate fast fallback predictions (≤250ms)
    const result = await generateFastFallbackPredictions(userId, vehicleId);
    return result;
  } catch (error) {
    console.error("Orchestrator failed:", error);
    // Return error - don't silently succeed on failure
    throw error;
  }
}
