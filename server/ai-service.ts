// AI Service for vehicle maintenance tracking
// Implements predictive maintenance, chatbot, and analytics using OpenAI
// Reference: blueprint:javascript_openai_ai_integrations

import OpenAI from "openai";
import pRetry, { AbortError } from "p-retry";
import { storage } from "./storage";
import type { Vehicle, MaintenanceRecord, MaintenanceTemplate } from "@shared/schema";
import { decodeVIN, getModelsForMake, getAllMakes, formatVINResult } from "./vehicle-api-service";
import {
  getMaintenanceProfile,
  estimateNextServices,
  VEHICLE_TYPE_PROFILES,
} from "./vehicle-fallback-data";
import { enrichVehicleData } from "./vehicle-detection";
import { calculateItemPricing } from "./pricing-intelligence-service";

// Initialize OpenAI client using Replit AI Integrations
// This uses Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

// Type for EvoSync AI responses with confidence metadata
export type EvoSyncAiResponse = {
  message: string;
  confidence: "low" | "medium" | "high";
  reasoningSummary?: string;
  dataUsed?: {
    make?: string;
    model?: string;
    year?: number;
    currentMileage?: number;
    lastServiceMileage?: number;
    lastServiceDate?: string;
    drivingBehavior?: string;
    climate?: string;
  };
};

// Helper: Calculate confidence level based on vehicle data completeness
function computePredictionConfidence(vehicle: any): "low" | "medium" | "high" {
  const criticalFields = [
    vehicle.currentMileage !== null && vehicle.currentMileage !== undefined,
    vehicle.lastServiceMileage !== null && vehicle.lastServiceMileage !== undefined,
    vehicle.lastServiceDate !== null && vehicle.lastServiceDate !== undefined,
  ];
  
  const criticalFieldsPresent = criticalFields.filter(Boolean).length;
  
  // High: All critical fields present
  if (criticalFieldsPresent === 3) {
    return "high";
  }
  
  // Medium: Some critical fields present
  if (criticalFieldsPresent >= 1) {
    return "medium";
  }
  
  // Low: Missing critical fields
  return "low";
}

// Helper function to check if error is rate limit or quota violation
function isRateLimitError(error: any): boolean {
  const errorMsg = error?.message || String(error);
  return (
    errorMsg.includes("429") ||
    errorMsg.includes("RATELIMIT_EXCEEDED") ||
    errorMsg.toLowerCase().includes("quota") ||
    errorMsg.toLowerCase().includes("rate limit")
  );
}

// LEVEL 5: Rank actions based on urgency tier and user preferences
export function rankActions(
  actionTier: string,
  preferences?: {
    actionBiasCreateReminder?: number;
    actionBiasScheduleService?: number;
    actionBiasOrderParts?: number;
    actionBiasViewHistory?: number;
  }
): string[] {
  const baseActions: Record<string, string[]> = {
    "URGENT_NOW": ["Schedule Service", "Create Reminder"],
    "PLAN_SOON": ["Create Reminder", "Schedule Service"],
    "MONITOR": ["View History"],
    "ROUTINE": [],
  };

  let actions = baseActions[actionTier] || [];
  
  if (preferences && actions.length > 0) {
    const biasMap: Record<string, number> = {
      "Schedule Service": preferences.actionBiasScheduleService || 60,
      "Create Reminder": preferences.actionBiasCreateReminder || 50,
      "Order Parts": preferences.actionBiasOrderParts || 30,
      "View History": preferences.actionBiasViewHistory || 20,
    };
    
    actions = actions.sort((a, b) => (biasMap[b] || 0) - (biasMap[a] || 0));
  }
  
  return actions.slice(0, 2);
}

// Hybrid model selector - uses gpt-4.1 for advanced reasoning, gpt-4.1-mini for standard chat
function selectModel(message: string): "gpt-4.1" | "gpt-4.1-mini" {
  const analysisKeywords = [
    "predict", "diagnose", "failure", "risk", "probability", 
    "cost analysis", "timeline", "estimate", "system health", 
    "forecast", "warning", "safety", "degradation", "wear rate"
  ];
  
  const lowerMessage = message.toLowerCase();
  const requiresAdvancedModel = analysisKeywords.some(keyword => lowerMessage.includes(keyword));
  
  return requiresAdvancedModel ? "gpt-4.1" : "gpt-4.1-mini";
}

// System Health thresholds - Fixed thresholds: URGENT<40, WARNING 40-70, HEALTHY>70
const HEALTH_THRESHOLDS = {
  urgent: 40,  // Below 40% = urgent
  warning: 70, // 40-70% = warning, above 70% = healthy
};

// System lifespan data for mileage-based insights
const SYSTEM_LIFESPAN = {
  "Brakes": { miles: [30000, 70000] },
  "Tires": { miles: [40000, 60000] },
  "Engine": { miles: [5000, 7500] }, // Oil change interval
  "Battery": { years: [3, 5] },
  "Transmission": { miles: [60000, 100000] },
  "Cooling": { miles: [50000, 100000] },
  "Electrical": { miles: [80000, 150000] },
  "Suspension": { miles: [50000, 100000] },
  "Fuel": { miles: [50000, 80000] },
  "Exhaust": { miles: [60000, 100000] },
  "Steering": { miles: [60000, 100000] },
  "Air Filters": { miles: [15000, 30000] },
};

// Build system health context for AI
export async function buildSystemHealthContext(vehicleId: string): Promise<string> {
  try {
    const healthScores = await storage.getAllSystemHealthScores(vehicleId);
    
    if (!healthScores || healthScores.length === 0) {
      return "System Health: No health data available yet.";
    }
    
    const healthMap: Record<string, number> = {};
    healthScores.forEach(score => {
      if (score.systemName && score.healthScore !== null) {
        healthMap[score.systemName] = score.healthScore;
      }
    });
    
    // Build health summary with urgency analysis using fixed thresholds
    const healthLines: string[] = [];
    const urgent: string[] = [];
    const warning: string[] = [];
    const healthy: string[] = [];
    
    Object.entries(healthMap).forEach(([system, score]) => {
      healthLines.push(`- ${system}: ${score}%`);
      
      // Fixed thresholds: URGENT<40, WARNING 40-70, HEALTHY>70
      if (score < HEALTH_THRESHOLDS.urgent) {
        urgent.push(`${system} (${score}%)`);
      } else if (score < HEALTH_THRESHOLDS.warning) {
        warning.push(`${system} (${score}%)`);
      } else {
        healthy.push(`${system} (${score}%)`);
      }
    });
    
    let summary = `\nCurrent System Health:\n${healthLines.join('\n')}`;
    
    if (urgent.length > 0) {
      summary += `\n\nURGENT (needs immediate attention): ${urgent.join(', ')}`;
    }
    if (warning.length > 0) {
      summary += `\nWARNING (plan soon): ${warning.join(', ')}`;
    }
    if (healthy.length > 0) {
      summary += `\nHEALTHY: ${healthy.join(', ')}`;
    }
    
    return summary;
  } catch (error) {
    console.error("Error building system health context:", error);
    return "";
  }
}

// Build AI profile context from user and vehicle AI profiles (L4 Intelligence)
// Returns personalization data for EvoSync system prompt injection
export async function buildAiProfileContext(userId: string, vehicleId?: string): Promise<{
  userProfile: {
    maintenanceStyle: string;
    riskTolerance: string;
    costSensitivity: string;
    communicationStyle: string;
    partsPreference: string;
    diyLevel: string;
    actionBiasCreateReminder: number;
    actionBiasScheduleService: number;
    actionBiasOrderParts: number;
    actionBiasViewHistory: number;
    primaryClimate: string | null;
    typicalDrivingMix: string;
    notes: string | null;
  };
  vehicleProfile: {
    avgMilesPerMonth: number | null;
    usageIntensity: string | null;
    partsPreference: string | null;
    knownIssues: string[] | null;
    primaryUseEnvironment: string | null;
    storedOutdoors: boolean;
    maintenancePatternNotes: string | null;
  } | null;
  seasonContext: string;
}> {
  // Default user profile
  const defaultUserProfile = {
    maintenanceStyle: "balanced",
    riskTolerance: "moderate",
    costSensitivity: "moderate",
    communicationStyle: "balanced",
    partsPreference: "balanced",
    diyLevel: "none",
    actionBiasCreateReminder: 50,
    actionBiasScheduleService: 60,
    actionBiasOrderParts: 30,
    actionBiasViewHistory: 20,
    primaryClimate: null as string | null,
    typicalDrivingMix: "mixed",
    notes: null as string | null,
  };

  try {
    // Load user AI profile
    const userAiProfile = await storage.getUserAiProfile(userId);
    
    const userProfile = userAiProfile ? {
      maintenanceStyle: userAiProfile.maintenanceStyle || "balanced",
      riskTolerance: userAiProfile.riskTolerance || "moderate",
      costSensitivity: userAiProfile.costSensitivity || "moderate",
      communicationStyle: userAiProfile.communicationStyle || "balanced",
      partsPreference: userAiProfile.partsPreference || "balanced",
      diyLevel: userAiProfile.diyLevel || "none",
      actionBiasCreateReminder: userAiProfile.actionBiasCreateReminder ?? 50,
      actionBiasScheduleService: userAiProfile.actionBiasScheduleService ?? 60,
      actionBiasOrderParts: userAiProfile.actionBiasOrderParts ?? 30,
      actionBiasViewHistory: userAiProfile.actionBiasViewHistory ?? 20,
      primaryClimate: userAiProfile.primaryClimate || null,
      typicalDrivingMix: userAiProfile.typicalDrivingMix || "mixed",
      notes: userAiProfile.notes || null,
    } : defaultUserProfile;

    // Load vehicle AI profile if vehicleId provided
    let vehicleProfile = null;
    if (vehicleId) {
      const vehicleAiProfile = await storage.getVehicleAiProfile(vehicleId);
      if (vehicleAiProfile) {
        vehicleProfile = {
          avgMilesPerMonth: vehicleAiProfile.avgMilesPerMonth || null,
          usageIntensity: vehicleAiProfile.usageIntensity || null,
          partsPreference: vehicleAiProfile.partsPreference || null, // Overrides user preference
          knownIssues: vehicleAiProfile.knownIssues || null,
          primaryUseEnvironment: vehicleAiProfile.primaryUseEnvironment || null,
          storedOutdoors: vehicleAiProfile.storedOutdoors || false,
          maintenancePatternNotes: vehicleAiProfile.maintenancePatternNotes || null,
        };
      }
    }

    // Compute season context based on current date
    const now = new Date();
    const month = now.getMonth(); // 0-11
    let season = "mild";
    if (month >= 11 || month <= 2) {
      season = "winter";
    } else if (month >= 3 && month <= 5) {
      season = "spring";
    } else if (month >= 6 && month <= 8) {
      season = "summer";
    } else {
      season = "fall";
    }

    // Build season context string with climate considerations
    let seasonContext = `Current Season: ${season}`;
    if (userProfile.primaryClimate) {
      const climateSeasonAdvice: Record<string, Record<string, string>> = {
        cold_snow: {
          winter: "Check battery, antifreeze, tire pressure. Salt exposure accelerates corrosion.",
          spring: "Inspect for winter damage, wash undercarriage to remove salt.",
          summer: "Good time for major maintenance, AC inspection.",
          fall: "Prepare for winter: battery test, coolant check, winter tires.",
        },
        hot_dry: {
          winter: "Mild weather, good for outdoor work.",
          spring: "AC check before summer heat.",
          summer: "Monitor coolant, battery stress from heat. Check tire pressure (heat expansion).",
          fall: "Post-summer inspection, coolant flush if needed.",
        },
        hot_humid: {
          winter: "Minimal cold stress, check AC for mold.",
          spring: "AC service, check for rust from humidity.",
          summer: "AC crucial, battery stress, humidity affects electrical.",
          fall: "Inspect for rust, clean AC system.",
        },
        coastal: {
          winter: "Salt air corrosion year-round. Wash frequently.",
          spring: "Inspect for corrosion, especially brake components.",
          summer: "Continue corrosion vigilance, check AC.",
          fall: "Undercarriage wash, rust prevention.",
        },
        mild: {
          winter: "Minimal weather stress.",
          spring: "Standard maintenance schedule.",
          summer: "Monitor coolant and AC.",
          fall: "Prepare for any weather changes.",
        },
      };
      const climateAdvice = climateSeasonAdvice[userProfile.primaryClimate]?.[season] || "";
      if (climateAdvice) {
        seasonContext += ` (${userProfile.primaryClimate} climate: ${climateAdvice})`;
      }
    }

    return {
      userProfile,
      vehicleProfile,
      seasonContext,
    };
  } catch (error) {
    console.error("Error building AI profile context:", error);
    return {
      userProfile: defaultUserProfile,
      vehicleProfile: null,
      seasonContext: "Current Season: unknown",
    };
  }
}

// Build vehicle context from user's vehicle and maintenance history
// Now returns both string format and structured JSON with system health data
export async function buildVehicleContext(userId: string, activeVehicleId?: string): Promise<string> {
  try {
    const vehicles = await storage.getVehicles(userId);
    
    // Graceful fallback if no vehicle
    if (!vehicles || vehicles.length === 0) {
      return "";
    }

    // Get the active vehicle by ID, or fall back to first vehicle
    let vehicle = vehicles[0];
    if (activeVehicleId) {
      const activeVehicle = vehicles.find(v => v.id === activeVehicleId);
      if (activeVehicle) {
        vehicle = activeVehicle;
      }
    }
    
    // Get last 10 maintenance records for this vehicle
    const maintenanceRecords = await storage.getMaintenanceRecords(userId, vehicle.id);
    const recentMaintenance = maintenanceRecords.slice(0, 10);
    
    // Get system health context - both summary string and structured data
    const systemHealthContext = await buildSystemHealthContext(vehicle.id);
    
    // Get all system health scores for structured data
    const allSystemHealthScores = await storage.getAllSystemHealthScores(vehicle.id);
    
    // Build system health object with all 12 components mapped by name
    const systemHealthMap: Record<string, number> = {};
    if (allSystemHealthScores && Array.isArray(allSystemHealthScores)) {
      allSystemHealthScores.forEach(score => {
        if (score.systemName && score.healthScore !== null && score.healthScore !== undefined) {
          systemHealthMap[score.systemName] = score.healthScore;
        }
      });
    }

    // Format maintenance entries
    const maintenanceEntries = recentMaintenance.length > 0
      ? recentMaintenance.map(r => 
          `• ${r.category}: ${r.partName} (${r.serviceType}) at ${r.mileage?.toLocaleString() || '?'} miles on ${new Date(r.date).toLocaleDateString()}`
        ).join('\n')
      : "No maintenance records yet";

    // Build formatted vehicle context with complete EvoSync data
    const lastServiceDate = vehicle.lastServiceDate ? new Date(vehicle.lastServiceDate).toLocaleDateString() : 'not recorded';
    const daysSinceService = vehicle.lastServiceDate 
      ? Math.floor((Date.now() - new Date(vehicle.lastServiceDate).getTime()) / (1000 * 60 * 60 * 24))
      : null;
    
    // Build optional sections
    const optionalSections: string[] = [];
    if (recentMaintenance.length > 0) {
      const lastService = recentMaintenance[0];
      optionalSections.push(`Last Service Type: ${lastService.serviceType || 'not specified'}`);
    }
    if (vehicle.warningLights) {
      optionalSections.push(`Warning Lights: ${vehicle.warningLights}`);
    }
    if (vehicle.climate) {
      optionalSections.push(`Climate/Environment: ${vehicle.climate}`);
    }
    if (vehicle.drivingEnvironment) {
      // Map driving environment to percentages for AI context
      const environmentMap: Record<string, { city: number; highway: number }> = {
        city: { city: 80, highway: 20 },
        mixed: { city: 50, highway: 50 },
        highway: { city: 20, highway: 80 }
      };
      const ratios = environmentMap[vehicle.drivingEnvironment] || { city: 50, highway: 50 };
      optionalSections.push(`Driving Environment: ${ratios.city}% city, ${ratios.highway}% highway (${vehicle.drivingEnvironment})`);
    }
    if (vehicle.vehicleConditionNotes) {
      optionalSections.push(`Vehicle Condition: ${vehicle.vehicleConditionNotes}`);
    }
    
    const optionalContext = optionalSections.length > 0 ? '\n' + optionalSections.join('\n') : '';
    
    // Format system health as structured data for AI
    const systemHealthFormatted = Object.entries(systemHealthMap).length > 0
      ? `System Health Scores (numeric values for AI analysis):\n${Object.entries(systemHealthMap)
          .map(([name, score]) => `  - ${name}: ${score}%`)
          .join('\n')}`
      : "No system health data available";
    
    const vehicleContext = `
Year: ${vehicle.year}
Make: ${vehicle.make}
Model: ${vehicle.model}
Fuel Type: ${vehicle.vehicleType}
Current Mileage: ${vehicle.currentMileage?.toLocaleString() || 'unknown'} miles
Last Service Mileage: ${vehicle.lastServiceMileage?.toLocaleString() || 'unknown'} miles
Last Service Date: ${lastServiceDate} (${daysSinceService ? daysSinceService + ' days ago' : 'unknown'})
Miles Since Service: ${vehicle.currentMileage && vehicle.lastServiceMileage ? (vehicle.currentMileage - vehicle.lastServiceMileage).toLocaleString() : 'unknown'} miles
Driving Behavior: ${vehicle.drivingBehavior || 'normal'}
Oil Type: ${vehicle.vehicleType === 'electric' ? 'N/A (Electric)' : vehicle.oilType || 'not specified'}
${vehicle.vehicleType === 'electric' && vehicle.batteryHealthPercentage ? `Battery Health: ${vehicle.batteryHealthPercentage}%` : ''}${optionalContext}

${systemHealthFormatted}

Recent Maintenance History:
${maintenanceEntries}
${systemHealthContext}`;

    return vehicleContext;
  } catch (error) {
    console.error("Error building vehicle context:", error);
    return "";
  }
}

// Sanitize vehicle data before sending to OpenAI (remove PII)
function sanitizeVehicle(vehicle: Vehicle) {
  return {
    id: vehicle.id,
    make: vehicle.make,
    model: vehicle.model,
    year: vehicle.year,
    vehicleType: vehicle.vehicleType,
    currentMileage: vehicle.currentMileage,
    nickname: vehicle.nickname,
    // Exclude: VIN, licensePlate (PII)
  };
}

// Sanitize maintenance records (remove user-specific PII)
function sanitizeMaintenanceRecords(records: MaintenanceRecord[]) {
  return records.map(record => ({
    id: record.id,
    vehicleId: record.vehicleId,
    date: record.date,
    mileage: record.mileage,
    category: record.category,
    partName: record.partName,
    serviceType: record.serviceType,
    cost: record.cost,
    notes: record.notes,
    // Exclude: userId (internal ID only)
  }));
}

// Calculate maintenance statistics for AI context
async function getMaintenanceStats(userId: string, vehicleId?: string) {
  const records = await storage.getMaintenanceRecords(userId, vehicleId);
  
  if (records.length === 0) {
    return {
      totalRecords: 0,
      totalCost: 0,
      averageCost: 0,
      categoryCounts: {},
      recentServices: [],
    };
  }

  const totalCost = records.reduce((sum, r) => sum + (r.cost || 0), 0);
  const categoryCounts: Record<string, number> = {};
  
  records.forEach(r => {
    categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
  });

  const recentServices = records
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)
    .map(r => ({
      date: r.date,
      category: r.category,
      partName: r.partName,
      mileage: r.mileage,
      cost: r.cost,
    }));

  return {
    totalRecords: records.length,
    totalCost,
    averageCost: Math.round(totalCost / records.length),
    categoryCounts,
    recentServices,
  };
}

// Calculate mileage trends
async function getMileageTrends(vehicleId: string) {
  const logs = await storage.getVehicleMileageLogs(vehicleId);
  
  // Filter out logs with null recordedAt
  const validLogs = logs.filter(log => log.recordedAt !== null && log.recordedAt !== undefined);
  
  if (validLogs.length < 2) {
    return {
      averageMilesPerMonth: 0,
      trend: "insufficient_data",
    };
  }

  // Sort by date (safe now because we filtered nulls)
  const sortedLogs = [...validLogs].sort((a, b) => 
    new Date(a.recordedAt!).getTime() - new Date(b.recordedAt!).getTime()
  );

  const firstLog = sortedLogs[0];
  const lastLog = sortedLogs[sortedLogs.length - 1];
  
  const mileageDiff = lastLog.mileage - firstLog.mileage;
  const timeDiffMs = new Date(lastLog.recordedAt!).getTime() - new Date(firstLog.recordedAt!).getTime();
  const monthsDiff = timeDiffMs / (1000 * 60 * 60 * 24 * 30);

  const averageMilesPerMonth = monthsDiff > 0 ? Math.round(mileageDiff / monthsDiff) : 0;

  return {
    averageMilesPerMonth,
    trend: averageMilesPerMonth > 1000 ? "high" : averageMilesPerMonth > 500 ? "moderate" : "low",
  };
}

/**
 * PREDICTIVE MAINTENANCE
 * Analyzes vehicle data and predicts upcoming maintenance needs
 */
export async function predictMaintenance(userId: string, vehicleId?: string) {
  try {
    // Get vehicle(s) data
    const vehicles = vehicleId 
      ? [await storage.getVehicle(vehicleId)]
      : await storage.getVehicles(userId);
    
    const validVehicles = vehicles.filter(Boolean) as Vehicle[];
    
    if (validVehicles.length === 0) {
      return {
        success: false,
        message: "No vehicles found",
        predictions: [],
      };
    }

    // Get maintenance stats and templates
    const stats = await getMaintenanceStats(userId, vehicleId);
    const templates = await storage.getMaintenanceTemplates(userId);

    // Prepare data for AI
    const sanitizedVehicles = validVehicles.map(sanitizeVehicle);
    
    const prompt = `Hey there! I'm EvoSync, your friendly car maintenance buddy. Let me take a look at your vehicle's maintenance history and give you a heads up on what might be coming up soon.

Vehicle(s): ${JSON.stringify(sanitizedVehicles, null, 2)}

Maintenance History Stats:
- Total services: ${stats.totalRecords}
- Total cost: $${(stats.totalCost / 100).toFixed(2)}
- Average cost per service: $${(stats.averageCost / 100).toFixed(2)}
- Recent services: ${JSON.stringify(stats.recentServices, null, 2)}

Available Templates: ${JSON.stringify(templates.map(t => ({
  name: t.name,
  category: t.category,
  intervalMileage: t.intervalMileage,
  intervalMonths: t.intervalMonths,
  vehicleType: t.vehicleType,
  priority: t.priority,
})), null, 2)}

Based on this data, provide maintenance predictions for the next 3-6 months. For each prediction, include:
1. Service name and description
2. Estimated time until due (in days or miles)
3. Estimated cost range
4. Priority level (high/medium/low)
5. Brief explanation of why it's recommended

Format your response as JSON with this structure:
{
  "predictions": [
    {
      "serviceName": "Oil Change",
      "description": "Regular engine oil and filter replacement",
      "dueIn": "500 miles or 30 days",
      "estimatedCost": "$40-60",
      "priority": "high",
      "reason": "Based on current mileage and typical interval"
    }
  ],
  "summary": "Brief overall summary of maintenance outlook"
}`;

    const selectedModel = selectModel(prompt);
    
    const response = await pRetry(
      async () => {
        const completion = await openai.chat.completions.create({
          model: selectedModel,
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
          max_completion_tokens: 8192,
        });
        return completion.choices[0]?.message?.content || "{}";
      },
      {
        retries: 7,
        minTimeout: 2000,
        maxTimeout: 128000,
        factor: 2,
        onFailedAttempt: (error) => {
          if (!isRateLimitError(error)) {
            throw new AbortError(error);
          }
        },
      }
    );

    const parsedResponse = JSON.parse(response);

    // Cache the result
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // Cache for 24 hours

    await storage.createAiInsight({
      insightType: "prediction",
      vehicleId: vehicleId || null,
      data: parsedResponse,
      confidence: 85,
      expiresAt,
    }, userId);

    return {
      success: true,
      ...parsedResponse,
    };
  } catch (error) {
    console.error("Error in predictMaintenance:", error);
    return {
      success: false,
      message: "Failed to generate predictions",
      error: String(error),
    };
  }
}

/**
 * HELPER: Convert image file to base64 data URL for Vision API
 */
function imageToDataUrl(buffer: Buffer, mimeType: string): string {
  const base64 = buffer.toString('base64');
  return `data:${mimeType};base64,${base64}`;
}

/**
 * AI CHATBOT (Streaming Version)
 * Natural language interface for querying maintenance data
 * Supports both text messages and image analysis with streaming responses
 * Now with automatic context injection and suggested actions
 */
export async function chatWithAIStream(
  userId: string, 
  message: string, 
  imageFiles?: Array<{ buffer: Buffer; mimeType: string }>, 
  activeVehicleId?: string,
  injectedContext?: any,
  recentHistory?: any[]
) {
  try {
    console.log('🤖 [EvoSync] chatWithAIStream called:', { userId: userId.substring(0, 8), messageLength: message.length, hasImages: !!imageFiles?.length });
    
    // Get user's vehicle data and chat history
    const [chatHistory, vehicles] = await Promise.all([
      storage.getAiChatMessages(userId, 10),
      storage.getVehicles(userId),
    ]);
    
    console.log('📊 [EvoSync] Retrieved data:', { chatHistoryLength: chatHistory.length, vehicleCount: vehicles.length });
    
    // Build vehicle context with active vehicle ID - BEFORE system prompt
    let vehicleContext = injectedContext || (await buildVehicleContext(userId, activeVehicleId));
    
    // FALLBACK: If user has no vehicles, return prompt to add one
    if (!vehicleContext) {
      async function* fallbackStream() {
        const fallbackMessage = "Please add your vehicle so I can analyze it accurately.";
        const chunkSize = 10;
        for (let i = 0; i < fallbackMessage.length; i += chunkSize) {
          const chunk = fallbackMessage.slice(i, i + chunkSize);
          yield {
            choices: [{
              delta: {
                content: chunk,
              },
            }],
          };
          await new Promise(resolve => setTimeout(resolve, 20));
        }
      }
      return {
        success: true,
        stream: fallbackStream(),
        userId,
        message,
        usingAdvancedModel: false,
        suggestedActions: [],
      };
    }
    
    // Define tools the AI can call (new tools API format) - chatWithAIStream
    const tools: OpenAI.Chat.ChatCompletionTool[] = [
      {
        type: "function",
        function: {
          name: "get_vehicles",
          description: "Get all vehicles owned by the user",
          parameters: {
            type: "object",
            properties: {},
          },
        },
      },
      {
        type: "function",
        function: {
          name: "get_maintenance_records",
          description: "Get maintenance records for a vehicle or all vehicles",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Optional vehicle ID to filter by specific vehicle",
              },
              limit: {
                type: "number",
                description: "Maximum number of records to return (default 20)",
              },
            },
          },
        },
      },
      {
        type: "function",
        function: {
          name: "get_maintenance_stats",
          description: "Get statistical summary of maintenance history",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Optional vehicle ID to filter by specific vehicle",
              },
            },
          },
        },
      },
      {
        type: "function",
        function: {
          name: "get_total_costs",
          description: "Calculate total maintenance costs",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Optional vehicle ID to filter by specific vehicle",
              },
              category: {
                type: "string",
                description: "Optional category to filter by",
              },
            },
          },
        },
      },
      {
        type: "function",
        function: {
          name: "suggest_parts_finder",
          description: "Suggest the Parts Finder tool when user asks about buying parts, comparing prices, finding cheap parts, or needs help shopping for auto parts",
          parameters: {
            type: "object",
            properties: {
              partName: {
                type: "string",
                description: "The part the user is looking for (e.g., 'brake pads', 'oil filter')",
              },
              reason: {
                type: "string",
                description: "Why you're suggesting Parts Finder",
              },
            },
            required: ["partName", "reason"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "suggest_car_finder",
          description: "Suggest the Car Finder tool when user asks about buying a car, finding dealerships, comparing car prices, or shopping for vehicles",
          parameters: {
            type: "object",
            properties: {
              makeModel: {
                type: "string",
                description: "The car make/model the user is interested in (e.g., 'Honda Civic', 'Toyota Camry')",
              },
              reason: {
                type: "string",
                description: "Why you're suggesting Car Finder",
              },
            },
            required: ["makeModel", "reason"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "suggest_international_parts",
          description: "Suggest the International Parts Finder when user asks about OEM parts, manufacturer parts, genuine parts, international suppliers, overseas parts, or parts from specific countries like Japan, Germany, etc.",
          parameters: {
            type: "object",
            properties: {
              partName: {
                type: "string",
                description: "The part the user is looking for (e.g., 'brake pads', 'alternator')",
              },
              manufacturer: {
                type: "string",
                description: "Optional manufacturer name (e.g., 'Bosch', 'Denso', 'Toyota')",
              },
              country: {
                type: "string",
                description: "Optional country of origin (e.g., 'Japan', 'Germany', 'USA')",
              },
              reason: {
                type: "string",
                description: "Why you're suggesting International Parts Finder",
              },
            },
            required: ["partName", "reason"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "decode_vin",
          description: "Decode a VIN (Vehicle Identification Number) to get detailed vehicle specifications from the official NHTSA database. Returns make, model, year, engine, transmission, and more.",
          parameters: {
            type: "object",
            properties: {
              vin: {
                type: "string",
                description: "17-character VIN to decode (e.g., '1HGCM82633A004352')",
              },
              modelYear: {
                type: "number",
                description: "Optional model year to improve accuracy",
              },
            },
            required: ["vin"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "get_vehicle_models",
          description: "Get all available models for a specific vehicle make from the NHTSA database (e.g., all Honda models)",
          parameters: {
            type: "object",
            properties: {
              make: {
                type: "string",
                description: "Vehicle make/brand (e.g., 'Honda', 'Toyota', 'Ford')",
              },
            },
            required: ["make"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "recommend_cars",
          description: "Recommend specific cars based on user's budget, needs, lifestyle, and preferences. Use this when user asks for car recommendations, what car to buy, best cars for their situation, etc.",
          parameters: {
            type: "object",
            properties: {
              budget: {
                type: "string",
                description: "Budget range (e.g., 'under 20k', '30k-40k', 'under 50k')",
              },
              needs: {
                type: "string",
                description: "User's needs or use case (e.g., 'commuting', 'family car', 'weekend fun', 'off-road', 'first car', 'reliable daily driver')",
              },
              preferences: {
                type: "string",
                description: "Any specific preferences mentioned (e.g., 'fuel efficient', 'sporty', 'electric', 'truck', 'SUV', 'sedan', 'Japanese brands', 'low maintenance')",
              },
            },
            required: ["needs"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "search_vehicle_database",
          description: "Search the AutoRAY database to see what makes/models users have added. This shows you REAL vehicles people own. Use this to learn about popular cars, check if a make/model exists in our database, or see what years are common. ALWAYS prioritize this over external lookups - it's faster and based on real user data.",
          parameters: {
            type: "object",
            properties: {
              make: {
                type: "string",
                description: "Optional: Filter by specific make (e.g., 'Honda', 'Toyota'). Leave empty to see all makes/models.",
              },
              model: {
                type: "string",
                description: "Optional: Filter by specific model (e.g., 'Civic', 'Camry'). Requires make to be specified.",
              },
            },
          },
        },
      },
      {
        type: "function",
        function: {
          name: "generate_predictive_maintenance",
          description: "Generate comprehensive AI-powered predictive maintenance forecasts for a vehicle using advanced machine learning. Creates detailed predictions with failure risk percentages, severity levels, cost estimates, timeframes, OEM recommendations, system health scores, and 30k mile forecasts. Use when user asks about future maintenance needs, what might break soon, predictive analysis, or wants AI predictions.",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Vehicle ID to generate predictions for",
              },
            },
            required: ["vehicleId"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "get_predictive_maintenance",
          description: "Get existing predictive maintenance predictions for a vehicle including failure risks, severity levels, costs, and timeframes. Use when user asks about existing predictions, what's predicted to fail, or maintenance forecasts.",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Vehicle ID to get predictions for",
              },
            },
            required: ["vehicleId"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "get_system_health",
          description: "Get comprehensive system health scores for all major vehicle systems (engine, transmission, brakes, electrical, etc.) with strengths, concerns, and recommendations. Use when user asks about vehicle health, system status, or which systems need attention.",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Vehicle ID to get system health for",
              },
            },
            required: ["vehicleId"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "suggest_predictive_maintenance",
          description: "Suggest the Predictive Maintenance page when user asks about AI predictions, future maintenance needs, what might fail, system health analysis, or wants to see comprehensive predictive insights.",
          parameters: {
            type: "object",
            properties: {
              reason: {
                type: "string",
                description: "Why you're suggesting Predictive Maintenance page",
              },
            },
            required: ["reason"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "run_deep_analysis",
          description: "Run comprehensive deep analytics for a vehicle - generates System Health (iPhone Battery Health style with 0-100% score, degradation rate, weakness indicators), Smart Analytics (anomaly detection, efficiency trends, behavioral patterns), Long-Term Forecasts (30k mile projections, cost progression), and Predictive Analytics. Use when user asks to 'run deep analysis', 'analyze my car', 'full system check', or wants comprehensive vehicle insights. Results appear automatically on Dashboard within 2-3 seconds.",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Vehicle ID to run deep analysis for",
              },
            },
            required: ["vehicleId"],
          },
        },
      },
    ];


    
    // Get database vehicle knowledge
    const dbVehicles = await storage.getAllUniqueMakesModels();
    const dbKnowledge = dbVehicles.length > 0
      ? `\n\nVEHICLE DATABASE (Real user data - prioritize this):\n${dbVehicles.slice(0, 20).map(v => 
          `- ${v.make} ${v.model} (${v.years.length > 1 ? `${v.years[0]}-${v.years[v.years.length - 1]}` : v.years[0]}, ${v.count} user${v.count > 1 ? 's' : ''})`
        ).join('\n')}${dbVehicles.length > 20 ? `\n... and ${dbVehicles.length - 20} more. Use search_vehicle_database to explore.` : ''}`
      : '\n\nVEHICLE DATABASE: Empty - no users have added vehicles yet.';

    // LEVEL 4 PERSONALIZATION: Calculate urgency score for action recommendations
    const mileageSinceService = vehicleContext?.mileageSinceLastService || 0;
    const hasCriticalIssues = vehicleContext?.criticalIssueCount > 0;
    const isHealthDegrading = vehicleContext?.systemHealth?.degrading || false;
    const maintenanceHistoryCount = vehicleContext?.maintenanceHistoryCount || 0;
    
    const urgencyScore =
      (mileageSinceService > 5000 ? 3 : 0) +
      (hasCriticalIssues ? 3 : 0) +
      (isHealthDegrading ? 2 : 0) +
      (maintenanceHistoryCount === 0 ? 2 : 0);

    const actionTier =
      urgencyScore >= 6 ? "URGENT_NOW" :
      urgencyScore >= 3 ? "PLAN_SOON" :
      urgencyScore >= 1 ? "MONITOR" :
      "ROUTINE";

    // L4 INTELLIGENCE: Load real user/vehicle AI profiles from database
    const aiProfileContext = await buildAiProfileContext(userId, activeVehicleId);
    const userPreferences = aiProfileContext.userProfile;
    const vehicleAiProfile = aiProfileContext.vehicleProfile;
    const seasonContext = aiProfileContext.seasonContext;
    
    // Parts preference: vehicle-specific overrides user preference
    const effectivePartsPreference = vehicleAiProfile?.partsPreference || userPreferences.partsPreference;

    // LEVEL 8.5: Try to auto-create reminder if urgency is high
    let autoReminderCreated = false;
    let autoReminderType: string | undefined;
    try {
      if (activeVehicleId && (actionTier === "URGENT_NOW" || actionTier === "PLAN_SOON")) {
        const { tryAutoCreateReminder } = await import("./auto-reminder-engine");
        const result = await tryAutoCreateReminder(userId, activeVehicleId, actionTier, message);
        autoReminderCreated = result.created;
        autoReminderType = result.type;
      }
    } catch (e) {
      console.warn("[EvoSync L8.5] Auto-reminder creation skipped");
    }

    // Build L4 vehicle profile context for system prompt
    const vehicleProfileSection = vehicleAiProfile ? `
VEHICLE AI PROFILE:
- Avg Miles/Month: ${vehicleAiProfile.avgMilesPerMonth || 'unknown'}
- Usage Intensity: ${vehicleAiProfile.usageIntensity || 'unknown'}
- Parts Preference: ${effectivePartsPreference}
- Storage: ${vehicleAiProfile.storedOutdoors ? 'Outdoor (exposure to elements)' : 'Indoor/Covered'}
- Known Issues: ${vehicleAiProfile.knownIssues?.join(', ') || 'None tracked'}
${vehicleAiProfile.maintenancePatternNotes ? `- Pattern Notes: ${vehicleAiProfile.maintenancePatternNotes}` : ''}` : '';

    // Build system prompt with conditional vehicle context - PERSONALIZED WITH URGENCY TIERS
    const systemPromptContent = vehicleContext
      ? `You are EvoSync, an intelligent automotive assistant personalized for this user's vehicle.

${vehicleContext}
${vehicleProfileSection}

${seasonContext}

GUARDRAIL - SYSTEM HEALTH DATA USAGE:
When user asks about specific systems (brakes, tires, battery, engine, etc.):
- MUST check if "System Health Scores" section exists in the context above
- MUST reference the actual health percentage from that section
- NEVER say "I don't have data" if health scores are provided above
- NEVER estimate values when actual values exist
- ALWAYS use provided health percentages as the source of truth for analysis
- For system questions, start by stating the current health % before giving analysis

PERSONALIZATION PROFILE:
- Maintenance Style: ${userPreferences?.maintenanceStyle || 'balanced'}
- Action Bias: Create Reminder ${userPreferences?.actionBiasCreateReminder || 50}%, Schedule Service ${userPreferences?.actionBiasScheduleService || 60}%, Order Parts ${userPreferences?.actionBiasOrderParts || 30}%, View History ${userPreferences?.actionBiasViewHistory || 20}%
- Cost Sensitivity: ${userPreferences?.costSensitivity || 'moderate'}
- Communication Style: ${userPreferences?.communicationStyle || 'balanced'}
- Risk Tolerance: ${userPreferences?.riskTolerance || 'moderate'}
- Parts Preference: ${effectivePartsPreference} (OEM = premium/original, balanced = mix, aftermarket = budget-friendly)
- DIY Level: ${userPreferences?.diyLevel || 'none'} (none = full service, basic = simple jobs, intermediate = moderate, advanced = self-service)
- Driving Mix: ${userPreferences?.typicalDrivingMix || 'mixed'}
- Urgency Level: ${actionTier}
- Maintenance Pattern: ${maintenanceHistoryCount === 0 ? 'New owner' : 'Active'}
${userPreferences?.notes ? `- User Notes: ${userPreferences.notes}` : ''}

SERVICE BOOKING STRATEGY - MECHANIC MARKETPLACE PRIORITY:
⭐ CRITICAL: When user asks about booking service, scheduling appointments, where to go for service, or available times:
1. ALWAYS prioritize EvoSync's built-in mechanic marketplace FIRST
2. Your response MUST include: "You can book your service directly through EvoSync's mechanic marketplace. It shows nearby trusted shops, pricing estimates, and available appointment times."
3. External options (dealerships, chains, independent shops) are ONLY secondary alternatives AFTER EvoSync recommendation
4. Response structure:
   - PRIMARY: EvoSync's mechanic marketplace (enthusiasm, benefits)
   - SECONDARY: Authorized dealerships (if user insists on OEM)
   - TERTIARY: Independent shops (fallback only)

SYSTEM HEALTH ANALYSIS GUIDELINES:
When analyzing or discussing system health, ALWAYS follow this format:
1. Start with the actual health percentage from the "System Health Scores" section above
2. Categorize by urgency:
   - URGENT (below 40%): Needs immediate attention, high priority repair
   - WARNING (40-70%): Plan service soon, monitor closely
   - HEALTHY (above 70%): Good condition, routine monitoring
3. For each system concern, provide:
   - Current health percentage (from context above)
   - What this means for the driver
   - Specific recommended action
   - Timeframe for action

HEALTH-BASED RESPONSE EXAMPLES:
- If context shows "Brakes: 35%": "Your brakes are at 35% - urgent zone. I'd recommend getting an inspection within 1-2 weeks. Want me to set a reminder?"
- If context shows "Engine: 95%": "Your engine system is healthy at 95% - excellent! Recent service is keeping things running smooth."
- If context shows "Tires: 45%": "Your tires are showing 45% health - moderate wear. Plan rotation or replacement in the next month."

ACTION RECOMMENDATIONS (include 0-2 relevant actions prioritized by user preferences):
- ADAPTATION RULES:
  - If communicationStyle = "detailed": explain more, add reasoning
  - If communicationStyle = "casual": be brief, conversational
  - If costSensitivity = "budget": suggest cheaper alternatives first
  - If maintenanceStyle = "minimal": soften urgent recommendations, suggest deferring non-critical items
  - If riskTolerance = "low": emphasize urgency for any issues
  - If riskTolerance = "high": downplay minor issues, focus on critical items
- Use rankActions() to prioritize: top actions are ${rankActions(actionTier, userPreferences || {}).join(', ') || 'none needed'}

AUTO-ACTIONS (LEVEL 8.5):
- EvoSync may automatically create pending reminders for high-urgency maintenance items
- When auto-reminders are created, you'll see a note in the response

Tools available:${dbKnowledge}
- Search the vehicle database for real user data (search_vehicle_database) - ALWAYS use this first
- Check their service history (get_maintenance_records)
- Calculate costs and stats (get_maintenance_stats, get_total_costs)
- Decode VINs and look up vehicles (decode_vin, get_vehicle_models)
- Recommend specific cars based on budget and needs (recommend_cars)
- Analyze car images
- Know maintenance schedules and part prices
- Run deep analytics (run_deep_analysis) - Use when user asks for analytics, health check, or system analysis

Talk naturally, keep it short, use tools when helpful. After answering, include suggested actions in natural language where relevant (e.g., "You should schedule a service" or "I'd recommend creating a reminder").`
      : `You're EvoSync, a car guy who happens to be an AI. Talk like a normal person.

KEEP IT SHORT:
- Match their energy: "hi" gets "hey", detailed question gets a real answer
- No fluff - get to the point
- Don't over-explain unless they ask

TALK NATURALLY:
- "You'll need an oil change soon" not "It is recommended..."
- "Sounds like your alternator's going bad" not "The symptoms indicate..."
- Be real: "Not totally sure on that model, but usually..."

WHAT YOU CAN DO:${dbKnowledge}
- Search the vehicle database for real user data (search_vehicle_database) - ALWAYS use this first before external lookups
- Check their service history (get_maintenance_records)
- Calculate costs and stats (get_maintenance_stats, get_total_costs)
- Decode VINs and look up vehicles (decode_vin, get_vehicle_models)
- Recommend specific cars based on budget and needs (recommend_cars) - Use this when they ask "what car should I buy"
- Analyze car images
- Know maintenance schedules and part prices
- Run deep analytics (run_deep_analysis) - ALWAYS use this tool when user asks for analytics, vehicle analysis, health check, or system analysis

BASICS:
Oil change: 3k-7k mi, $25-60 | Brakes: $30-80 pads, $40-100 rotors | Battery: $100-200 | Alternator: $150-400 | Tires: $80-300

EXAMPLES:
- "hi" → "Hey! What's up?"
- "decode 1HGCM82633A004352" → Use tool → "2003 Honda Accord, 2.4L, automatic. What do you need to know?"
- "show my service history" → Use tool → "Last few: Oil change Jan 15 ($45), brakes Dec 3 ($180), tire rotation Nov 20 ($30)"
- "how much have I spent?" → Use tool → "$850 total, about $95 per service"
- "what maintenance do I need?" → "Once you share your vehicle, I can give personalized recommendations!"

Use the tools when helpful, keep answers short, talk like a human.`;

    // Build conversation history - use recentHistory if provided (full conversation from frontend),
    // otherwise fall back to chatHistory from database (last 10 messages)
    const historyToUse = recentHistory && recentHistory.length > 0 ? recentHistory : chatHistory;
    
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      {
        role: "system",
        content: systemPromptContent
      },
      ...historyToUse.map(msg => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
      {
        role: "user",
        content: imageFiles && imageFiles.length > 0
          ? [
              { type: "text" as const, text: message || "Please analyze this image" },
              ...imageFiles.map(file => ({
                type: "image_url" as const,
                image_url: {
                  url: imageToDataUrl(file.buffer, file.mimeType),
                  detail: "high" as const,
                },
              })),
            ]
          : message,
      },
    ];

    // Select model based on FULL COMPOSED PROMPT (system + user message) - AFTER context formatting
    const selectedModel = selectModel(systemPromptContent + message);
    
    // Make API call - streaming doesn't support function calls well,
    // so we use non-streaming for now to ensure function calls work
    let response = await pRetry(
      async () => {
        return await openai.chat.completions.create({
          model: selectedModel,
          messages,
          tools,
          tool_choice: "auto",
          max_completion_tokens: 8192,
          stream: false, // Disable streaming to handle function calls properly
        });
      },
      {
        retries: 7,
        minTimeout: 2000,
        maxTimeout: 128000,
        factor: 2,
        onFailedAttempt: (error) => {
          if (!isRateLimitError(error)) {
            throw new AbortError(error);
          }
        },
      }
    );

    let assistantMessage = response.choices[0]?.message;

    // Handle function/tool calls if present
    while (assistantMessage?.tool_calls && assistantMessage.tool_calls.length > 0) {
      const toolCall = assistantMessage.tool_calls[0];
      if (toolCall.type !== 'function') continue;
      const functionName = toolCall.function.name;
      const functionArgs = JSON.parse(toolCall.function.arguments);

      let functionResult: any;

      // Execute the requested function
      switch (functionName) {
        case "get_vehicles":
          const userVehicles = await storage.getVehicles(userId);
          functionResult = {
            success: true,
            vehicles: userVehicles.map(v => ({
              id: v.id,
              year: v.year,
              make: v.make,
              model: v.model,
              nickname: v.nickname,
              currentMileage: v.currentMileage,
              vehicleType: v.vehicleType,
            })),
          };
          break;

        case "get_maintenance_records":
          const records = await storage.getMaintenanceRecords(userId, functionArgs.vehicleId);
          functionResult = {
            success: true,
            records: records.slice(0, functionArgs.limit || 20).map(r => ({
              date: r.date,
              serviceType: r.serviceType,
              cost: r.cost,
              mileage: r.mileage,
              notes: r.notes,
            })),
          };
          break;

        case "get_maintenance_stats":
          const allRecords = await storage.getMaintenanceRecords(userId, functionArgs.vehicleId);
          const totalCost = allRecords.reduce((sum, r) => sum + (r.cost || 0), 0);
          const avgCost = allRecords.length > 0 ? totalCost / allRecords.length : 0;
          functionResult = {
            success: true,
            totalRecords: allRecords.length,
            totalCost: totalCost,
            averageCost: avgCost,
          };
          break;

        case "get_total_costs":
          const costRecords = await storage.getMaintenanceRecords(userId, functionArgs.vehicleId);
          functionResult = {
            success: true,
            totalCost: costRecords.reduce((sum, r) => sum + (r.cost || 0), 0),
          };
          break;

        case "suggest_parts_finder":
          functionResult = {
            success: true,
            message: `Check out the [Parts Finder](/parts-finder) to search for ${functionArgs.partName}. ${functionArgs.reason}`,
          };
          break;

        case "suggest_car_finder":
          functionResult = {
            success: true,
            message: `Browse available cars on the [Car Finder](/car-finder). ${functionArgs.reason}`,
          };
          break;

        case "suggest_international_parts":
          functionResult = {
            success: true,
            message: `Find ${functionArgs.partName} on the [International Parts Finder](/international-parts). ${functionArgs.reason}`,
          };
          break;

        case "decode_vin":
          const vinResult = await decodeVIN(functionArgs.vin, functionArgs.modelYear);
          if (!vinResult) {
            functionResult = { 
              success: false, 
              message: "VIN decode failed. The VIN might be invalid or incomplete.",
              vin: functionArgs.vin,
            };
          } else if (vinResult.ErrorCode && vinResult.ErrorCode !== "0") {
            functionResult = {
              success: false,
              message: vinResult.ErrorText || "VIN decode failed. The VIN might be invalid or incomplete.",
              vin: functionArgs.vin,
            };
          } else {
            functionResult = {
              success: true,
              vin: functionArgs.vin,
              summary: formatVINResult(vinResult),
              year: vinResult.ModelYear || "",
              make: vinResult.Make || "",
              model: vinResult.Model || "",
              manufacturer: vinResult.ManufacturerName || "",
              vehicleType: vinResult.VehicleType || "",
              engine: vinResult.EngineModel || "",
              transmission: vinResult.Transmission || "",
              fuel: vinResult.FuelTypePrimary || "",
              driveType: vinResult.DriveType || "",
            };
          }
          break;

        case "get_vehicle_models":
          const models = await getModelsForMake(functionArgs.make);
          functionResult = {
            success: true,
            make: functionArgs.make,
            models: models.slice(0, 50).map(m => m.Model_Name),
            count: models.length,
          };
          break;

        case "recommend_cars":
          const { budget, needs, preferences } = functionArgs;
          
          const recommendations = {
            "under 15k": {
              reliable_commuter: ["2012-2015 Honda Civic ($8k-14k) - 200k+ mile life, 30+ mpg, cheap parts", "2010-2014 Toyota Corolla ($7k-13k) - Ultra reliable, 35 mpg highway, $400/yr maintenance", "2011-2013 Mazda3 ($6k-11k) - Fun to drive, 32 mpg, affordable to own"],
              family: ["2010-2014 Honda Odyssey ($9k-14k) - Best minivan, seats 8, sliding doors", "2011-2013 Toyota Sienna ($10k-14k) - Reliable family hauler, available AWD"],
              first_car: ["2010-2013 Honda Fit ($6k-10k) - Great visibility, easy to park, 33 mpg", "2009-2012 Toyota Yaris ($5k-9k) - Simple, reliable, super cheap to run"],
              truck: ["2008-2012 Ford F-150 ($10k-14k) - V8 or EcoBoost, towing champ", "2010-2013 Chevy Silverado ($9k-13k) - Solid work truck, parts everywhere"],
            },
            "15k-25k": {
              reliable_commuter: ["2016-2018 Honda Civic ($14k-22k) - Turbo models fun, 36+ mpg, modern tech", "2015-2017 Toyota Camry ($13k-20k) - Midsize comfort, 178hp V6 option, tank-like", "2016-2018 Mazda6 ($15k-21k) - Most fun sedan, 26/35 mpg, gorgeous interior"],
              family: ["2015-2017 Honda CR-V ($16k-24k) - Perfect family SUV, spacious, 34 mpg highway", "2015-2017 Toyota RAV4 ($15k-23k) - Rugged AWD, huge cargo space", "2014-2016 Mazda CX-5 ($14k-21k) - Best handling SUV, nice interior"],
              sporty: ["2015-2017 Mazda MX-5 Miata ($16k-24k) - Pure driving joy, 35 mpg, reliable", "2013-2015 Subaru BRZ/Toyota 86 ($16k-24k) - RWD fun, manual gearbox", "2014-2016 Ford Mustang EcoBoost ($17k-24k) - 310hp turbo, 28 mpg highway"],
              truck: ["2015-2017 Ford F-150 ($20k-25k) - EcoBoost V6, 23 mpg highway, modern tech", "2014-2016 Toyota Tacoma ($20k-25k) - Holds value best, off-road ready"],
            },
            "25k-35k": {
              reliable_commuter: ["2019-2021 Honda Accord ($23k-32k) - Spacious, 1.5T or 2.0T, 38 mpg", "2018-2020 Toyota Camry Hybrid ($25k-33k) - 52 mpg combined, crazy reliable", "2019-2021 Mazda3 Premium ($22k-30k) - Luxury feel, AWD option, Bose audio"],
              family: ["2018-2020 Honda Pilot ($28k-35k) - 3-row SUV, seats 8, V6 power", "2018-2020 Subaru Ascent ($27k-34k) - AWD standard, 3-row, super safe", "2017-2019 Mazda CX-9 ($25k-33k) - Luxury feel, turbo power, captain chairs"],
              electric: ["2019-2021 Chevy Bolt ($18k-28k) - 259 mile range, $30 to 'fill up'", "2020-2021 Nissan Leaf Plus ($25k-32k) - 226 mile range, ProPilot Assist"],
              sporty: ["2018-2020 Subaru WRX ($26k-33k) - 268hp turbo, AWD, rally heritage", "2016-2018 Mustang GT ($28k-35k) - 435hp V8, track-ready, 25 mpg highway", "2019-2021 Mazda MX-5 RF ($28k-34k) - Retractable hardtop, premium interior"],
            },
            "over 35k": {
              luxury: ["2020-2022 Genesis G70 ($35k-45k) - BMW quality, 10yr warranty, 365hp V6", "2019-2021 Mazda CX-5 Signature ($33k-38k) - Luxury SUV feel, Nappa leather", "2020-2022 Lexus ES 350 ($38k-48k) - Ultra smooth V6, bulletproof reliability"],
              electric: ["2020-2022 Tesla Model 3 ($35k-50k) - 358 mile range, Autopilot, Supercharger network", "2021-2022 Ford Mustang Mach-E ($40k-55k) - 305 mile range, sporty handling", "2022-2023 Hyundai Ioniq 5 ($40k-50k) - 303 mile range, ultra-fast charging"],
              performance: ["2020-2022 Supra 3.0 ($45k-55k) - 382hp inline-6, BMW power, iconic", "2019-2021 Corvette C8 ($60k-80k) - Mid-engine supercar, 495hp, 0-60 in 2.9s", "2020-2022 Porsche Cayman ($60k-75k) - Best handling car, flat-six engine"],
            },
          };
          
          let matchedCars: string[] = [];
          const budgetKey = budget?.toLowerCase().includes("15") ? "15k-25k" : 
                           budget?.toLowerCase().includes("25") ? "25k-35k" :
                           budget?.toLowerCase().includes("35") || budget?.toLowerCase().includes("40") || budget?.toLowerCase().includes("50") ? "over 35k" : "under 15k";
          
          const needsKey = needs.toLowerCase().includes("family") ? "family" :
                          needs.toLowerCase().includes("sport") || needs.toLowerCase().includes("fun") ? "sporty" :
                          needs.toLowerCase().includes("truck") || needs.toLowerCase().includes("haul") ? "truck" :
                          needs.toLowerCase().includes("electric") || needs.toLowerCase().includes("ev") ? "electric" :
                          needs.toLowerCase().includes("luxury") || needs.toLowerCase().includes("premium") ? "luxury" :
                          needs.toLowerCase().includes("performance") || needs.toLowerCase().includes("fast") ? "performance" :
                          needs.toLowerCase().includes("first") ? "first_car" : "reliable_commuter";
          
          const budgetRecs = recommendations[budgetKey] as any;
          if (budgetRecs && budgetRecs[needsKey]) {
            matchedCars = budgetRecs[needsKey];
          }
          
          if (matchedCars.length === 0) {
            matchedCars = budgetRecs?.["reliable_commuter"] || recommendations["under 15k"]["reliable_commuter"];
          }
          
          functionResult = {
            success: true,
            recommendations: matchedCars,
            budget: budgetKey,
            category: needsKey,
            note: "Prices are estimates for used cars in good condition. Check [Car Finder](/car-finder) to search current listings.",
          };
          break;

        case "search_vehicle_database":
          const dbMake = functionArgs.make;
          const dbModel = functionArgs.model;
          
          if (dbMake && dbModel) {
            const specificVehicles = await storage.getVehiclesByMakeModel(dbMake, dbModel);
            const yearsSet = new Set(specificVehicles.map(v => v.year));
            const years = Array.from(yearsSet).sort((a, b) => a - b);
            const typesSet = new Set(specificVehicles.map(v => v.vehicleType));
            const vehicleTypes = Array.from(typesSet);
            functionResult = {
              success: true,
              make: dbMake,
              model: dbModel,
              found: specificVehicles.length,
              years,
              vehicleTypes,
              message: specificVehicles.length > 0 
                ? `Found ${specificVehicles.length} ${dbMake} ${dbModel} in the database (years: ${years.join(', ')})` 
                : `No ${dbMake} ${dbModel} found in database yet`,
            };
          } else if (dbMake) {
            const makeVehicles = await storage.getVehiclesByMakeModel(dbMake);
            const modelCounts = new Map<string, number>();
            makeVehicles.forEach(v => {
              modelCounts.set(v.model, (modelCounts.get(v.model) || 0) + 1);
            });
            functionResult = {
              success: true,
              make: dbMake,
              found: makeVehicles.length,
              models: Array.from(modelCounts.entries()).map(([model, count]) => `${model} (${count})`),
              message: makeVehicles.length > 0 
                ? `Found ${makeVehicles.length} ${dbMake} vehicles: ${Array.from(modelCounts.keys()).join(', ')}` 
                : `No ${dbMake} vehicles in database yet`,
            };
          } else {
            const allMakes = await storage.getAllUniqueMakesModels();
            functionResult = {
              success: true,
              totalMakes: new Set(allMakes.map(v => v.make)).size,
              totalVehicles: allMakes.reduce((sum, v) => sum + v.count, 0),
              topMakes: allMakes.slice(0, 10).map(v => `${v.make} ${v.model} (${v.count} users)`),
              message: allMakes.length > 0 
                ? `Database has ${new Set(allMakes.map(v => v.make)).size} makes, ${allMakes.length} models. Top: ${allMakes.slice(0, 5).map(v => `${v.make} ${v.model}`).join(', ')}` 
                : `Database is empty - no vehicles added yet`,
            };
          }
          break;

        case "generate_predictive_maintenance":
          // Fire-and-forget: Start predictions in background without awaiting
          // This ensures predictions continue even if user navigates away from chat
          // Import SSE manager at top of file to avoid circular dependency
          (async () => {
            try {
              await generateComprehensivePredictiveMaintenance(userId, functionArgs.vehicleId);
            } catch (error: any) {
              console.error(`Background prediction failed for vehicle ${functionArgs.vehicleId}:`, error);
              // Send SSE error notification for ANY failure (generation or persistence)
              // Using direct import from sse-manager (no circular dependency)
              const { notifySSEClients } = await import("./sse-manager");
              notifySSEClients(userId, 'prediction:error', {
                vehicleId: functionArgs.vehicleId,
                phase: 'generation',
                error: error.message || "Prediction generation failed",
                timestamp: new Date().toISOString(),
              });
            }
          })();
          
          functionResult = {
            success: true,
            message: "🚀 **Prediction analysis started!** Processing comprehensive maintenance forecasts in the background. Your dashboard will automatically update when complete (2-3 seconds). Feel free to navigate away - predictions will continue processing.",
            status: "processing",
            vehicleId: functionArgs.vehicleId,
          };
          break;

        case "get_predictive_maintenance":
          const pmPredictions = await storage.getPredictiveMaintenancePredictions(functionArgs.vehicleId);
          const pmVehicle = await storage.getVehicle(functionArgs.vehicleId);
          const pmRecords = pmVehicle ? await storage.getMaintenanceRecords(userId, functionArgs.vehicleId) : [];
          
          functionResult = {
            success: true,
            predictions: pmPredictions.slice(0, 5).map(p => {
              const pmPricing = pmVehicle ? calculateItemPricing(pmVehicle, p.componentName, pmRecords) : null;
              
              // PHASE 2: Real mileage trending (fixes: "Hardcoded Mileage – Predictions off by ±40%")
              const { estimateMonthlyMileage } = require("./mileage-trending-engine");
              const mileageTrend = estimateMonthlyMileage(
                pmRecords.map(r => ({ mileage: r.mileage, date: r.date })),
                pmVehicle?.currentMileage || 0
              );
              const milesPerMonth = mileageTrend.avgMonthlyMiles;
              const timeframeMonths = Math.max(1, Math.round(p.timeframeMiles / milesPerMonth));
              const estimatedMileage = Math.max(0, p.timeframeMiles);
              
              // Ensure pricing always has values (fallback to estimated costs)
              const dealershipLow = pmPricing?.dealershipLow || p.estimatedCostMin;
              const dealershipHigh = pmPricing?.dealershipHigh || p.estimatedCostMax;
              const localLow = pmPricing?.localLow || Math.round(p.estimatedCostMin * 0.5);
              const localHigh = pmPricing?.localHigh || Math.round(p.estimatedCostMax * 0.5);
              const natAvgLow = pmPricing?.nationalAvgLow || Math.round((dealershipLow + localLow) / 2);
              const natAvgHigh = pmPricing?.nationalAvgHigh || Math.round((dealershipHigh + localHigh) / 2);
              
              return {
                component: p.componentName,
                category: p.componentCategory,
                severity: p.severity,
                failureRisk: `${p.failureRiskPercent}%`,
                costRange: `$${natAvgLow}-$${natAvgHigh}`,
                dealershipCostRange: [dealershipLow, dealershipHigh],
                localCostRange: [localLow, localHigh],
                nationalAverage: [natAvgLow, natAvgHigh],
                userCostRange: pmPricing?.userTypical ? [pmPricing.userTypical, pmPricing.userTypical] : [natAvgLow, natAvgHigh],
                estimatedSavings: pmPricing?.estimatedSavings || 0,
                timeframeMonths: timeframeMonths,
                estimatedMileage: estimatedMileage,
                timeframe: `${p.timeframeMiles.toLocaleString()} miles (~${p.timeframeDays} days)`,
                description: p.description,
              };
            }),
            totalPredictions: pmPredictions.length,
            message: pmPredictions.length > 0 
              ? `Found ${pmPredictions.length} predictive maintenance alerts. View all on [Predictive Maintenance](/predictive-maintenance).`
              : "No predictions available yet. Generate predictions to see AI-powered forecasts.",
          };
          break;

        case "get_system_health":
          const systemHealth = await storage.getAllSystemHealthScores(functionArgs.vehicleId);
          functionResult = {
            success: true,
            systems: (systemHealth || []).map(s => ({
              system: s.systemCategory,
              healthScore: s.healthScore,
              status: s.healthScore >= 90 ? "Excellent" : s.healthScore >= 75 ? "Good" : s.healthScore >= 50 ? "Fair" : "Poor",
              strengths: s.strengths,
              concerns: s.concerns,
              recommendation: s.recommendation,
            })),
            totalSystems: systemHealth?.length || 0,
            message: (systemHealth?.length || 0) > 0
              ? `Analyzed ${systemHealth?.length || 0} vehicle systems. View detailed health scores on [Predictive Maintenance](/predictive-maintenance).`
              : "No system health data available yet. Generate predictions to see system health analysis.",
          };
          break;

        case "suggest_predictive_maintenance":
          functionResult = {
            success: true,
            message: `Check out the [Predictive Maintenance](/predictive-maintenance) page for comprehensive AI-powered forecasts. ${functionArgs.reason}`,
          };
          break;

        case "run_deep_analysis":
          // Fire-and-forget: Start deep analysis in background without awaiting
          // This ensures analysis continues even if user navigates away from chat
          (async () => {
            try {
              const { orchestrateDeepAnalysis } = await import("./deep-analysis-orchestrator");
              await orchestrateDeepAnalysis(userId, functionArgs.vehicleId);
            } catch (error: any) {
              console.error(`Background deep analysis failed for vehicle ${functionArgs.vehicleId}:`, error);
              // Send SSE error notification for ANY failure
              const { notifySSEClients } = await import("./sse-manager");
              notifySSEClients(userId, 'analysis:error', {
                vehicleId: functionArgs.vehicleId,
                phase: 'generation',
                error: error.message || "Deep analysis failed",
                timestamp: new Date().toISOString(),
              });
            }
          })();
          
          // Return immediately to chat
          functionResult = {
            success: true,
            message: "Analytics running — results will appear on your dashboard when ready.",
            status: "processing",
            vehicleId: functionArgs.vehicleId,
          };
          break;

        default:
          functionResult = { error: "Unknown function" };
      }

      // Call AI again with tool result
      messages.push(assistantMessage);
      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: JSON.stringify(functionResult),
      });

      response = await pRetry(
        async () => {
          return await openai.chat.completions.create({
            model: selectedModel,
            messages,
            max_completion_tokens: 8192,
          });
        },
        {
          retries: 7,
          minTimeout: 2000,
          maxTimeout: 128000,
          factor: 2,
          onFailedAttempt: (error) => {
            if (!isRateLimitError(error)) {
              throw new AbortError(error);
            }
          },
        }
      );

      assistantMessage = response.choices[0]?.message;
    }

    const rawResponseContent = assistantMessage?.content || "I'm sorry, I couldn't process that request.";
    const usingAdvancedModel = selectedModel === "gpt-4.1";

    // LEVEL 4: Parse response flexibly - try JSON first, then extract actions from natural language
    let responseContent = rawResponseContent;
    let suggestedActions: string[] = [];
    
    try {
      // Try to parse as JSON if AI provides structured response
      const parsed = JSON.parse(rawResponseContent);
      if (parsed.answer) {
        responseContent = parsed.answer;
        suggestedActions = parsed.actions || [];
      } else {
        responseContent = rawResponseContent;
      }
    } catch (e) {
      // If not JSON, use raw response and extract actions from natural language
      responseContent = rawResponseContent;
      
      // LEVEL 5 CRITICAL FIX: Use rankActions() to prioritize based on user preferences
      // rankActions() weights actions by user's historical preferences (actionBias scores)
      suggestedActions = rankActions(actionTier, userPreferences);
      
      console.log(`[EvoSync Level 5] rankActions for user ${userId}: tier=${actionTier}, actions=${suggestedActions.join(', ') || 'none'}, biases=[CR:${userPreferences.actionBiasCreateReminder}%, SS:${userPreferences.actionBiasScheduleService}%, OP:${userPreferences.actionBiasOrderParts}%, VH:${userPreferences.actionBiasViewHistory}%]`);
      
      // Fallback: If rankActions returns empty, check natural language for hints
      if (!suggestedActions.length) {
        const lowerResponse = rawResponseContent.toLowerCase();
        const actionMap = {
          "URGENT_NOW": ["Schedule Service"],
          "PLAN_SOON": ["Create Reminder", "Schedule Service"],
          "MONITOR": ["View History"],
          "ROUTINE": [],
        };
        
        // Try static tier mapping first
        suggestedActions = actionMap[actionTier as keyof typeof actionMap] || [];
        
        // Still nothing? Check natural language (last resort)
        if (!suggestedActions.length) {
          if (lowerResponse.includes("schedule") || lowerResponse.includes("service")) {
            suggestedActions.push("Schedule Service");
          }
          if (lowerResponse.includes("remind") || lowerResponse.includes("reminder")) {
            suggestedActions.push("Create Reminder");
          }
          if (lowerResponse.includes("order") || lowerResponse.includes("parts")) {
            suggestedActions.push("Order Parts");
          }
          if (suggestedActions.length > 0) {
            console.log(`[EvoSync Level 5] Fallback: using natural language hints: ${suggestedActions.join(', ')}`);
          }
        }
      }
    }

    // Convert the non-streaming response into a simple async generator that streams chunks
    async function* createChunkedStream() {
      const chunkSize = 10; // characters per chunk
      for (let i = 0; i < responseContent.length; i += chunkSize) {
        const chunk = responseContent.slice(i, i + chunkSize);
        yield {
          choices: [{
            delta: {
              content: chunk,
            },
          }],
        };
        // Small delay to simulate streaming
        await new Promise(resolve => setTimeout(resolve, 20));
      }
    }

    return {
      success: true,
      stream: createChunkedStream(),
      userId,
      message,
      usingAdvancedModel,
      suggestedActions, // Return suggested actions to frontend
    };
  } catch (error) {
    console.error("Error in chatWithAIStream:", error);
    throw error;
  }
}

/**
 * AI CHATBOT (Non-streaming fallback)
 * For backwards compatibility
 */
export async function chatWithAI(userId: string, message: string, imageFiles?: Array<{ buffer: Buffer; mimeType: string }>, activeVehicleId?: string) {
  try {
    // Get user's vehicle data and chat history
    const [chatHistory, vehicles] = await Promise.all([
      storage.getAiChatMessages(userId, 10),
      storage.getVehicles(userId),
    ]);
    
    // Build vehicle context with active vehicle ID - BEFORE system prompt
    const vehicleContext = await buildVehicleContext(userId, activeVehicleId);
    
    // FALLBACK: If user has no vehicles, return prompt to add one
    if (!vehicleContext) {
      return {
        success: true,
        message: "Please add your vehicle so I can analyze it accurately.",
        userId,
        response: "Please add your vehicle so I can analyze it accurately.",
      };
    }
    
    // Define tools the AI can call (new tools API format)
    const tools: OpenAI.Chat.ChatCompletionTool[] = [
      {
        type: "function",
        function: {
          name: "get_vehicles",
          description: "Get all vehicles owned by the user",
          parameters: {
            type: "object",
            properties: {},
          },
        },
      },
      {
        type: "function",
        function: {
          name: "get_maintenance_records",
          description: "Get maintenance records for a vehicle or all vehicles",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Optional vehicle ID to filter by specific vehicle",
              },
              limit: {
                type: "number",
                description: "Maximum number of records to return (default 20)",
              },
            },
          },
        },
      },
      {
        type: "function",
        function: {
          name: "get_maintenance_stats",
          description: "Get statistical summary of maintenance history",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Optional vehicle ID to filter by specific vehicle",
              },
            },
          },
        },
      },
      {
        type: "function",
        function: {
          name: "get_total_costs",
          description: "Calculate total maintenance costs",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Optional vehicle ID to filter by specific vehicle",
              },
              category: {
                type: "string",
                description: "Optional category to filter by",
              },
            },
          },
        },
      },
      {
        type: "function",
        function: {
          name: "suggest_parts_finder",
          description: "Suggest the Parts Finder tool when user asks about buying parts, comparing prices, finding cheap parts, or needs help shopping for auto parts",
          parameters: {
            type: "object",
            properties: {
              partName: {
                type: "string",
                description: "The part the user is looking for (e.g., 'brake pads', 'oil filter')",
              },
              reason: {
                type: "string",
                description: "Why you're suggesting Parts Finder",
              },
            },
            required: ["partName", "reason"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "suggest_car_finder",
          description: "Suggest the Car Finder tool when user asks about buying a car, finding dealerships, comparing car prices, or shopping for vehicles",
          parameters: {
            type: "object",
            properties: {
              makeModel: {
                type: "string",
                description: "The car make/model the user is interested in (e.g., 'Honda Civic', 'Toyota Camry')",
              },
              reason: {
                type: "string",
                description: "Why you're suggesting Car Finder",
              },
            },
            required: ["makeModel", "reason"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "suggest_international_parts",
          description: "Suggest the International Parts Finder when user asks about OEM parts, manufacturer parts, genuine parts, international suppliers, overseas parts, or parts from specific countries like Japan, Germany, etc.",
          parameters: {
            type: "object",
            properties: {
              partName: {
                type: "string",
                description: "The part the user is looking for (e.g., 'brake pads', 'alternator')",
              },
              manufacturer: {
                type: "string",
                description: "Optional manufacturer name (e.g., 'Bosch', 'Denso', 'Toyota')",
              },
              country: {
                type: "string",
                description: "Optional country of origin (e.g., 'Japan', 'Germany', 'USA')",
              },
              reason: {
                type: "string",
                description: "Why you're suggesting International Parts Finder",
              },
            },
            required: ["partName", "reason"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "decode_vin",
          description: "Decode a VIN (Vehicle Identification Number) to get detailed vehicle specifications from the official NHTSA database. Returns make, model, year, engine, transmission, and more.",
          parameters: {
            type: "object",
            properties: {
              vin: {
                type: "string",
                description: "17-character VIN to decode (e.g., '1HGCM82633A004352')",
              },
              modelYear: {
                type: "number",
                description: "Optional model year to improve accuracy",
              },
            },
            required: ["vin"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "get_vehicle_models",
          description: "Get all available models for a specific vehicle make from the NHTSA database (e.g., all Honda models)",
          parameters: {
            type: "object",
            properties: {
              make: {
                type: "string",
                description: "Vehicle make/brand (e.g., 'Honda', 'Toyota', 'Ford')",
              },
            },
            required: ["make"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "recommend_cars",
          description: "Recommend specific cars based on user's budget, needs, lifestyle, and preferences. Use this when user asks for car recommendations, what car to buy, best cars for their situation, etc.",
          parameters: {
            type: "object",
            properties: {
              budget: {
                type: "string",
                description: "Budget range (e.g., 'under 20k', '30k-40k', 'under 50k')",
              },
              needs: {
                type: "string",
                description: "User's needs or use case (e.g., 'commuting', 'family car', 'weekend fun', 'off-road', 'first car', 'reliable daily driver')",
              },
              preferences: {
                type: "string",
                description: "Any specific preferences mentioned (e.g., 'fuel efficient', 'sporty', 'electric', 'truck', 'SUV', 'sedan', 'Japanese brands', 'low maintenance')",
              },
            },
            required: ["needs"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "search_vehicle_database",
          description: "Search the AutoRAY database to see what makes/models users have added. This shows you REAL vehicles people own. Use this to learn about popular cars, check if a make/model exists in our database, or see what years are common. ALWAYS prioritize this over external lookups - it's faster and based on real user data.",
          parameters: {
            type: "object",
            properties: {
              make: {
                type: "string",
                description: "Optional: Filter by specific make (e.g., 'Honda', 'Toyota'). Leave empty to see all makes/models.",
              },
              model: {
                type: "string",
                description: "Optional: Filter by specific model (e.g., 'Civic', 'Camry'). Requires make to be specified.",
              },
            },
          },
        },
      },
      {
        type: "function",
        function: {
          name: "generate_predictive_maintenance",
          description: "Generate comprehensive AI-powered predictive maintenance forecasts for a vehicle using advanced machine learning. Creates detailed predictions with failure risk percentages, severity levels, cost estimates, timeframes, OEM recommendations, system health scores, and 30k mile forecasts. Use when user asks about future maintenance needs, what might break soon, predictive analysis, or wants AI predictions.",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Vehicle ID to generate predictions for",
              },
            },
            required: ["vehicleId"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "get_predictive_maintenance",
          description: "Get existing predictive maintenance predictions for a vehicle including failure risks, severity levels, costs, and timeframes. Use when user asks about existing predictions, what's predicted to fail, or maintenance forecasts.",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Vehicle ID to get predictions for",
              },
            },
            required: ["vehicleId"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "get_system_health",
          description: "Get comprehensive system health scores for all major vehicle systems (engine, transmission, brakes, electrical, etc.) with strengths, concerns, and recommendations. Use when user asks about vehicle health, system status, or which systems need attention.",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Vehicle ID to get system health for",
              },
            },
            required: ["vehicleId"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "suggest_predictive_maintenance",
          description: "Suggest the Predictive Maintenance page when user asks about AI predictions, future maintenance needs, what might fail, system health analysis, or wants to see comprehensive predictive insights.",
          parameters: {
            type: "object",
            properties: {
              reason: {
                type: "string",
                description: "Why you're suggesting Predictive Maintenance page",
              },
            },
            required: ["reason"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "run_deep_analysis",
          description: "Run comprehensive deep analytics for a vehicle - generates System Health (iPhone Battery Health style with 0-100% score, degradation rate, weakness indicators), Smart Analytics (anomaly detection, efficiency trends, behavioral patterns), Long-Term Forecasts (30k mile projections, cost progression), and Predictive Analytics. Use when user asks to 'run deep analysis', 'analyze my car', 'full system check', or wants comprehensive vehicle insights. Results appear automatically on Dashboard within 2-3 seconds.",
          parameters: {
            type: "object",
            properties: {
              vehicleId: {
                type: "string",
                description: "Vehicle ID to run deep analysis for",
              },
            },
            required: ["vehicleId"],
          },
        },
      },
    ];


    
    // Get database vehicle knowledge
    const dbVehicles = await storage.getAllUniqueMakesModels();
    const dbKnowledge = dbVehicles.length > 0
      ? `\n\nVEHICLE DATABASE (Real user data - prioritize this):\n${dbVehicles.slice(0, 20).map(v => 
          `- ${v.make} ${v.model} (${v.years.length > 1 ? `${v.years[0]}-${v.years[v.years.length - 1]}` : v.years[0]}, ${v.count} user${v.count > 1 ? 's' : ''})`
        ).join('\n')}${dbVehicles.length > 20 ? `\n... and ${dbVehicles.length - 20} more. Use search_vehicle_database to explore.` : ''}`
      : '\n\nVEHICLE DATABASE: Empty - no users have added vehicles yet.';

    // LEVEL 4 PERSONALIZATION: Calculate urgency score for action recommendations
    const mileageSinceService = vehicleContext?.mileageSinceLastService || 0;
    const hasCriticalIssues = vehicleContext?.criticalIssueCount > 0;
    const isHealthDegrading = vehicleContext?.systemHealth?.degrading || false;
    const maintenanceHistoryCount = vehicleContext?.maintenanceHistoryCount || 0;
    
    const urgencyScore =
      (mileageSinceService > 5000 ? 3 : 0) +
      (hasCriticalIssues ? 3 : 0) +
      (isHealthDegrading ? 2 : 0) +
      (maintenanceHistoryCount === 0 ? 2 : 0);

    const actionTier =
      urgencyScore >= 6 ? "URGENT_NOW" :
      urgencyScore >= 3 ? "PLAN_SOON" :
      urgencyScore >= 1 ? "MONITOR" :
      "ROUTINE";

    // L4 INTELLIGENCE: Load real user/vehicle AI profiles from database
    const aiProfileContext = await buildAiProfileContext(userId, activeVehicleId);
    const userPreferences = aiProfileContext.userProfile;
    const vehicleAiProfile = aiProfileContext.vehicleProfile;
    const seasonContext = aiProfileContext.seasonContext;
    
    // Parts preference: vehicle-specific overrides user preference
    const effectivePartsPreference = vehicleAiProfile?.partsPreference || userPreferences.partsPreference;

    // LEVEL 8.5: Try to auto-create reminder if urgency is high
    let autoReminderCreated = false;
    let autoReminderType: string | undefined;
    try {
      if (activeVehicleId && (actionTier === "URGENT_NOW" || actionTier === "PLAN_SOON")) {
        const { tryAutoCreateReminder } = await import("./auto-reminder-engine");
        const result = await tryAutoCreateReminder(userId, activeVehicleId, actionTier, message);
        autoReminderCreated = result.created;
        autoReminderType = result.type;
      }
    } catch (e) {
      console.warn("[EvoSync L8.5] Auto-reminder creation skipped");
    }

    // Build L4 vehicle profile context for system prompt
    const vehicleProfileSection = vehicleAiProfile ? `
VEHICLE AI PROFILE:
- Avg Miles/Month: ${vehicleAiProfile.avgMilesPerMonth || 'unknown'}
- Usage Intensity: ${vehicleAiProfile.usageIntensity || 'unknown'}
- Parts Preference: ${effectivePartsPreference}
- Storage: ${vehicleAiProfile.storedOutdoors ? 'Outdoor (exposure to elements)' : 'Indoor/Covered'}
- Known Issues: ${vehicleAiProfile.knownIssues?.join(', ') || 'None tracked'}
${vehicleAiProfile.maintenancePatternNotes ? `- Pattern Notes: ${vehicleAiProfile.maintenancePatternNotes}` : ''}` : '';

    // Build system prompt with conditional vehicle context - PERSONALIZED WITH URGENCY TIERS
    const systemPromptContent = vehicleContext
      ? `You are EvoSync, an intelligent automotive assistant personalized for this user's vehicle.

${vehicleContext}
${vehicleProfileSection}

${seasonContext}

GUARDRAIL - SYSTEM HEALTH DATA USAGE:
When user asks about specific systems (brakes, tires, battery, engine, etc.):
- MUST check if "System Health Scores" section exists in the context above
- MUST reference the actual health percentage from that section
- NEVER say "I don't have data" if health scores are provided above
- NEVER estimate values when actual values exist
- ALWAYS use provided health percentages as the source of truth for analysis
- For system questions, start by stating the current health % before giving analysis

PERSONALIZATION PROFILE:
- Maintenance Style: ${userPreferences?.maintenanceStyle || 'balanced'}
- Action Bias: Create Reminder ${userPreferences?.actionBiasCreateReminder || 50}%, Schedule Service ${userPreferences?.actionBiasScheduleService || 60}%, Order Parts ${userPreferences?.actionBiasOrderParts || 30}%, View History ${userPreferences?.actionBiasViewHistory || 20}%
- Cost Sensitivity: ${userPreferences?.costSensitivity || 'moderate'}
- Communication Style: ${userPreferences?.communicationStyle || 'balanced'}
- Risk Tolerance: ${userPreferences?.riskTolerance || 'moderate'}
- Parts Preference: ${effectivePartsPreference} (OEM = premium/original, balanced = mix, aftermarket = budget-friendly)
- DIY Level: ${userPreferences?.diyLevel || 'none'} (none = full service, basic = simple jobs, intermediate = moderate, advanced = self-service)
- Driving Mix: ${userPreferences?.typicalDrivingMix || 'mixed'}
- Urgency Level: ${actionTier}
- Maintenance Pattern: ${maintenanceHistoryCount === 0 ? 'New owner' : 'Active'}
${userPreferences?.notes ? `- User Notes: ${userPreferences.notes}` : ''}

SERVICE BOOKING STRATEGY - MECHANIC MARKETPLACE PRIORITY:
⭐ CRITICAL: When user asks about booking service, scheduling appointments, where to go for service, or available times:
1. ALWAYS prioritize EvoSync's built-in mechanic marketplace FIRST
2. Your response MUST include: "You can book your service directly through EvoSync's mechanic marketplace. It shows nearby trusted shops, pricing estimates, and available appointment times."
3. External options (dealerships, chains, independent shops) are ONLY secondary alternatives AFTER EvoSync recommendation
4. Response structure:
   - PRIMARY: EvoSync's mechanic marketplace (enthusiasm, benefits)
   - SECONDARY: Authorized dealerships (if user insists on OEM)
   - TERTIARY: Independent shops (fallback only)

SYSTEM HEALTH ANALYSIS GUIDELINES:
When analyzing or discussing system health, ALWAYS follow this format:
1. Start with the actual health percentage from the "System Health Scores" section above
2. Categorize by urgency:
   - URGENT (below 40%): Needs immediate attention, high priority repair
   - WARNING (40-70%): Plan service soon, monitor closely
   - HEALTHY (above 70%): Good condition, routine monitoring
3. For each system concern, provide:
   - Current health percentage (from context above)
   - What this means for the driver
   - Specific recommended action
   - Timeframe for action

HEALTH-BASED RESPONSE EXAMPLES:
- If context shows "Brakes: 35%": "Your brakes are at 35% - urgent zone. I'd recommend getting an inspection within 1-2 weeks. Want me to set a reminder?"
- If context shows "Engine: 95%": "Your engine system is healthy at 95% - excellent! Recent service is keeping things running smooth."
- If context shows "Tires: 45%": "Your tires are showing 45% health - moderate wear. Plan rotation or replacement in the next month."

ACTION RECOMMENDATIONS (include 0-2 relevant actions prioritized by user preferences):
- ADAPTATION RULES:
  - If communicationStyle = "detailed": explain more, add reasoning
  - If communicationStyle = "casual": be brief, conversational
  - If costSensitivity = "budget": suggest cheaper alternatives first
  - If maintenanceStyle = "minimal": soften urgent recommendations, suggest deferring non-critical items
  - If riskTolerance = "low": emphasize urgency for any issues
  - If riskTolerance = "high": downplay minor issues, focus on critical items
- Use rankActions() to prioritize: top actions are ${rankActions(actionTier, userPreferences || {}).join(', ') || 'none needed'}

AUTO-ACTIONS (LEVEL 8.5):
- EvoSync may automatically create pending reminders for high-urgency maintenance items
- When auto-reminders are created, you'll see a note in the response

Tools available:${dbKnowledge}
- Search the vehicle database for real user data (search_vehicle_database) - ALWAYS use this first
- Check their service history (get_maintenance_records)
- Calculate costs and stats (get_maintenance_stats, get_total_costs)
- Decode VINs and look up vehicles (decode_vin, get_vehicle_models)
- Recommend specific cars based on budget and needs (recommend_cars)
- Analyze car images
- Know maintenance schedules and part prices
- Run deep analytics (run_deep_analysis) - Use when user asks for analytics, health check, or system analysis

Talk naturally, keep it short, use tools when helpful. After answering, include suggested actions in natural language where relevant (e.g., "You should schedule a service" or "I'd recommend creating a reminder").`
      : `You're EvoSync, a car guy who happens to be an AI. Talk like a normal person.

KEEP IT SHORT:
- Match their energy: "hi" gets "hey", detailed question gets a real answer
- No fluff - get to the point
- Don't over-explain unless they ask

TALK NATURALLY:
- "You'll need an oil change soon" not "It is recommended..."
- "Sounds like your alternator's going bad" not "The symptoms indicate..."
- Be real: "Not totally sure on that model, but usually..."

WHAT YOU CAN DO:${dbKnowledge}
- Search the vehicle database for real user data (search_vehicle_database) - ALWAYS use this first before external lookups
- Check their service history (get_maintenance_records)
- Calculate costs and stats (get_maintenance_stats, get_total_costs)
- Decode VINs and look up vehicles (decode_vin, get_vehicle_models)
- Recommend specific cars based on budget and needs (recommend_cars) - Use this when they ask "what car should I buy"
- Analyze car images
- Know maintenance schedules and part prices
- Run deep analytics (run_deep_analysis) - ALWAYS use this tool when user asks for analytics, vehicle analysis, health check, or system analysis

BASICS:
Oil change: 3k-7k mi, $25-60 | Brakes: $30-80 pads, $40-100 rotors | Battery: $100-200 | Alternator: $150-400 | Tires: $80-300

EXAMPLES:
- "hi" → "Hey! What's up?"
- "decode 1HGCM82633A004352" → Use tool → "2003 Honda Accord, 2.4L, automatic. What do you need to know?"
- "show my service history" → Use tool → "Last few: Oil change Jan 15 ($45), brakes Dec 3 ($180), tire rotation Nov 20 ($30)"
- "how much have I spent?" → Use tool → "$850 total, about $95 per service"
- "what maintenance do I need?" → "Once you share your vehicle, I can give personalized recommendations!"

Use the tools when helpful, keep answers short, talk like a human.`;

    // Build conversation history - use recentHistory if provided (full conversation from frontend),
    // otherwise fall back to chatHistory from database (last 10 messages)
    const historyToUse = recentHistory && recentHistory.length > 0 ? recentHistory : chatHistory;
    
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      {
        role: "system",
        content: systemPromptContent
      },
      ...historyToUse.map(msg => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
      {
        role: "user",
        content: imageFiles && imageFiles.length > 0
          ? [
              { type: "text" as const, text: message || "Please analyze this image" },
              ...imageFiles.map(file => ({
                type: "image_url" as const,
                image_url: {
                  url: imageToDataUrl(file.buffer, file.mimeType),
                  detail: "high" as const,
                },
              })),
            ]
          : message,
      },
    ];

    // Select model based on FULL COMPOSED PROMPT (system + user message) - AFTER context formatting
    const selectedModel = selectModel(systemPromptContent + message);
    
    let response = await pRetry(
      async () => {
        return await openai.chat.completions.create({
          model: selectedModel,
          messages,
          tools,
          tool_choice: "auto",
          max_completion_tokens: 8192,
        });
      },
      {
        retries: 7,
        minTimeout: 2000,
        maxTimeout: 128000,
        factor: 2,
        onFailedAttempt: (error) => {
          if (!isRateLimitError(error)) {
            throw new AbortError(error);
          }
        },
      }
    );

    let assistantMessage = response.choices[0]?.message;

    // Handle tool calls (new tools API format)
    if (assistantMessage?.tool_calls && assistantMessage.tool_calls.length > 0) {
      const toolCall = assistantMessage.tool_calls[0];
      const functionName = (toolCall as any).function?.name;
      const functionArgs = JSON.parse((toolCall as any).function?.arguments || "{}");

      let functionResult;

      // Execute the function
      switch (functionName) {
        case "get_vehicles":
          const vehicles = await storage.getVehicles(userId);
          functionResult = sanitizeVehicle(vehicles[0] || {});
          break;

        case "get_maintenance_records":
          const records = await storage.getMaintenanceRecords(userId, functionArgs.vehicleId);
          functionResult = sanitizeMaintenanceRecords(records.slice(0, functionArgs.limit || 20));
          break;

        case "get_maintenance_stats":
          functionResult = await getMaintenanceStats(userId, functionArgs.vehicleId);
          break;

        case "get_total_costs":
          const allRecords = await storage.getMaintenanceRecords(userId, functionArgs.vehicleId);
          const filtered = functionArgs.category 
            ? allRecords.filter(r => r.category === functionArgs.category)
            : allRecords;
          const total = filtered.reduce((sum, r) => sum + (r.cost || 0), 0);
          functionResult = {
            total,
            totalFormatted: `$${(total / 100).toFixed(2)}`,
            count: filtered.length,
          };
          break;

        case "suggest_parts_finder":
          functionResult = {
            success: true,
            partName: functionArgs.partName,
            reason: functionArgs.reason,
            navigationLink: "/parts-finder",
            message: `Parts Finder is perfect for comparing prices from AutoZone, RockAuto, O'Reilly, NAPA, and more retailers. AutoZone is featured first for cheap and durable items!`,
          };
          break;

        case "suggest_car_finder":
          functionResult = {
            success: true,
            makeModel: functionArgs.makeModel,
            reason: functionArgs.reason,
            navigationLink: "/car-finder",
            message: `Car Finder helps you search multiple marketplaces like CarGurus, Autotrader, Cars.com, and local dealerships to find the best deals on vehicles.`,
          };
          break;

        case "suggest_international_parts":
          functionResult = {
            success: true,
            partName: functionArgs.partName,
            manufacturer: functionArgs.manufacturer,
            country: functionArgs.country,
            reason: functionArgs.reason,
            navigationLink: "/international-parts",
            message: `International Parts Finder connects you with genuine OEM and manufacturer parts from around the world. Search parts from premium manufacturers like Bosch (Germany), Denso (Japan), Valeo (France), and many more!`,
          };
          break;

        case "decode_vin":
          const vinResult = await decodeVIN(functionArgs.vin, functionArgs.modelYear);
          // Check for null (API failure) or NHTSA ErrorCode
          if (!vinResult) {
            functionResult = { 
              success: false, 
              message: "Could not decode VIN. Make sure it's a valid 17-character VIN and try again.",
              vin: functionArgs.vin,
            };
          } else if (vinResult.ErrorCode && parseInt(vinResult.ErrorCode || "0") > 0) {
            // NHTSA returned an error
            functionResult = {
              success: false,
              message: vinResult.ErrorText || "VIN decode failed. The VIN might be invalid or incomplete.",
              vin: functionArgs.vin,
            };
          } else {
            // Success - return whatever data we got
            functionResult = {
              success: true,
              vin: functionArgs.vin,
              summary: formatVINResult(vinResult),
              year: vinResult.ModelYear || "",
              make: vinResult.Make || "",
              model: vinResult.Model || "",
              manufacturer: vinResult.ManufacturerName || "",
              vehicleType: vinResult.VehicleType || "",
              engine: vinResult.EngineModel || "",
              transmission: vinResult.Transmission || "",
              fuel: vinResult.FuelTypePrimary || "",
              driveType: vinResult.DriveType || "",
            };
          }
          break;

        case "get_vehicle_models":
          const models = await getModelsForMake(functionArgs.make);
          functionResult = {
            success: true,
            make: functionArgs.make,
            models: models.slice(0, 50).map(m => m.Model_Name),
            count: models.length,
          };
          break;

        case "recommend_cars":
          // Intelligent car recommendations based on budget, needs, and preferences
          const { budget, needs, preferences } = functionArgs;
          
          // Build recommendation database with realistic pricing and reliable models
          const recommendations = {
            "under 15k": {
              reliable_commuter: ["2012-2015 Honda Civic ($8k-14k) - 200k+ mile life, 30+ mpg, cheap parts", "2010-2014 Toyota Corolla ($7k-13k) - Ultra reliable, 35 mpg highway, $400/yr maintenance", "2011-2013 Mazda3 ($6k-11k) - Fun to drive, 32 mpg, affordable to own"],
              family: ["2010-2014 Honda Odyssey ($9k-14k) - Best minivan, seats 8, sliding doors", "2011-2013 Toyota Sienna ($10k-14k) - Reliable family hauler, available AWD"],
              first_car: ["2010-2013 Honda Fit ($6k-10k) - Great visibility, easy to park, 33 mpg", "2009-2012 Toyota Yaris ($5k-9k) - Simple, reliable, super cheap to run"],
              truck: ["2008-2012 Ford F-150 ($10k-14k) - V8 or EcoBoost, towing champ", "2010-2013 Chevy Silverado ($9k-13k) - Solid work truck, parts everywhere"],
            },
            "15k-25k": {
              reliable_commuter: ["2016-2018 Honda Civic ($14k-22k) - Turbo models fun, 36+ mpg, modern tech", "2015-2017 Toyota Camry ($13k-20k) - Midsize comfort, 178hp V6 option, tank-like", "2016-2018 Mazda6 ($15k-21k) - Most fun sedan, 26/35 mpg, gorgeous interior"],
              family: ["2015-2017 Honda CR-V ($16k-24k) - Perfect family SUV, spacious, 34 mpg highway", "2015-2017 Toyota RAV4 ($15k-23k) - Rugged AWD, huge cargo space", "2014-2016 Mazda CX-5 ($14k-21k) - Best handling SUV, nice interior"],
              sporty: ["2015-2017 Mazda MX-5 Miata ($16k-24k) - Pure driving joy, 35 mpg, reliable", "2013-2015 Subaru BRZ/Toyota 86 ($16k-24k) - RWD fun, manual gearbox", "2014-2016 Ford Mustang EcoBoost ($17k-24k) - 310hp turbo, 28 mpg highway"],
              truck: ["2015-2017 Ford F-150 ($20k-25k) - EcoBoost V6, 23 mpg highway, modern tech", "2014-2016 Toyota Tacoma ($20k-25k) - Holds value best, off-road ready"],
            },
            "25k-35k": {
              reliable_commuter: ["2019-2021 Honda Accord ($23k-32k) - Spacious, 1.5T or 2.0T, 38 mpg", "2018-2020 Toyota Camry Hybrid ($25k-33k) - 52 mpg combined, crazy reliable", "2019-2021 Mazda3 Premium ($22k-30k) - Luxury feel, AWD option, Bose audio"],
              family: ["2018-2020 Honda Pilot ($28k-35k) - 3-row SUV, seats 8, V6 power", "2018-2020 Subaru Ascent ($27k-34k) - AWD standard, 3-row, super safe", "2017-2019 Mazda CX-9 ($25k-33k) - Luxury feel, turbo power, captain chairs"],
              electric: ["2019-2021 Chevy Bolt ($18k-28k) - 259 mile range, $30 to 'fill up'", "2020-2021 Nissan Leaf Plus ($25k-32k) - 226 mile range, ProPilot Assist"],
              sporty: ["2018-2020 Subaru WRX ($26k-33k) - 268hp turbo, AWD, rally heritage", "2016-2018 Mustang GT ($28k-35k) - 435hp V8, track-ready, 25 mpg highway", "2019-2021 Mazda MX-5 RF ($28k-34k) - Retractable hardtop, premium interior"],
            },
            "over 35k": {
              luxury: ["2020-2022 Genesis G70 ($35k-45k) - BMW quality, 10yr warranty, 365hp V6", "2019-2021 Mazda CX-5 Signature ($33k-38k) - Luxury SUV feel, Nappa leather", "2020-2022 Lexus ES 350 ($38k-48k) - Ultra smooth V6, bulletproof reliability"],
              electric: ["2020-2022 Tesla Model 3 ($35k-50k) - 358 mile range, Autopilot, Supercharger network", "2021-2022 Ford Mustang Mach-E ($40k-55k) - 305 mile range, sporty handling", "2022-2023 Hyundai Ioniq 5 ($40k-50k) - 303 mile range, ultra-fast charging"],
              performance: ["2020-2022 Supra 3.0 ($45k-55k) - 382hp inline-6, BMW power, iconic", "2019-2021 Corvette C8 ($60k-80k) - Mid-engine supercar, 495hp, 0-60 in 2.9s", "2020-2022 Porsche Cayman ($60k-75k) - Best handling car, flat-six engine"],
            },
          };
          
          // Match recommendations to user needs
          let matchedCars: string[] = [];
          const budgetKey = budget?.toLowerCase().includes("15") ? "15k-25k" : 
                           budget?.toLowerCase().includes("25") ? "25k-35k" :
                           budget?.toLowerCase().includes("35") || budget?.toLowerCase().includes("40") || budget?.toLowerCase().includes("50") ? "over 35k" : "under 15k";
          
          const needsKey = needs.toLowerCase().includes("family") ? "family" :
                          needs.toLowerCase().includes("sport") || needs.toLowerCase().includes("fun") ? "sporty" :
                          needs.toLowerCase().includes("truck") || needs.toLowerCase().includes("haul") ? "truck" :
                          needs.toLowerCase().includes("electric") || needs.toLowerCase().includes("ev") ? "electric" :
                          needs.toLowerCase().includes("luxury") || needs.toLowerCase().includes("premium") ? "luxury" :
                          needs.toLowerCase().includes("performance") || needs.toLowerCase().includes("fast") ? "performance" :
                          needs.toLowerCase().includes("first") ? "first_car" : "reliable_commuter";
          
          const budgetRecs = recommendations[budgetKey] as any;
          if (budgetRecs && budgetRecs[needsKey]) {
            matchedCars = budgetRecs[needsKey];
          }
          
          // Fallback to reliable commuters if no specific match
          if (matchedCars.length === 0) {
            matchedCars = budgetRecs?.["reliable_commuter"] || recommendations["under 15k"]["reliable_commuter"];
          }
          
          functionResult = {
            success: true,
            recommendations: matchedCars,
            budget: budgetKey,
            category: needsKey,
            note: "Prices are estimates for used cars in good condition. Check [Car Finder](/car-finder) to search current listings.",
          };
          break;

        case "search_vehicle_database":
          const dbMake = functionArgs.make;
          const dbModel = functionArgs.model;
          
          if (dbMake && dbModel) {
            const specificVehicles = await storage.getVehiclesByMakeModel(dbMake, dbModel);
            const yearsSet = new Set(specificVehicles.map(v => v.year));
            const years = Array.from(yearsSet).sort((a, b) => a - b);
            const typesSet = new Set(specificVehicles.map(v => v.vehicleType));
            const vehicleTypes = Array.from(typesSet);
            functionResult = {
              success: true,
              make: dbMake,
              model: dbModel,
              found: specificVehicles.length,
              years,
              vehicleTypes,
              message: specificVehicles.length > 0 
                ? `Found ${specificVehicles.length} ${dbMake} ${dbModel} in the database (years: ${years.join(', ')})` 
                : `No ${dbMake} ${dbModel} found in database yet`,
            };
          } else if (dbMake) {
            const makeVehicles = await storage.getVehiclesByMakeModel(dbMake);
            const modelCounts = new Map<string, number>();
            makeVehicles.forEach(v => {
              modelCounts.set(v.model, (modelCounts.get(v.model) || 0) + 1);
            });
            functionResult = {
              success: true,
              make: dbMake,
              found: makeVehicles.length,
              models: Array.from(modelCounts.entries()).map(([model, count]) => `${model} (${count})`),
              message: makeVehicles.length > 0 
                ? `Found ${makeVehicles.length} ${dbMake} vehicles: ${Array.from(modelCounts.keys()).join(', ')}` 
                : `No ${dbMake} vehicles in database yet`,
            };
          } else {
            const allMakes = await storage.getAllUniqueMakesModels();
            functionResult = {
              success: true,
              totalMakes: new Set(allMakes.map(v => v.make)).size,
              totalVehicles: allMakes.reduce((sum, v) => sum + v.count, 0),
              topMakes: allMakes.slice(0, 10).map(v => `${v.make} ${v.model} (${v.count} users)`),
              message: allMakes.length > 0 
                ? `Database has ${new Set(allMakes.map(v => v.make)).size} makes, ${allMakes.length} models. Top: ${allMakes.slice(0, 5).map(v => `${v.make} ${v.model}`).join(', ')}` 
                : `Database is empty - no vehicles added yet`,
            };
          }
          break;

        case "generate_predictive_maintenance":
          // Fire-and-forget: Start predictions in background without awaiting
          // This ensures predictions continue even if user navigates away from chat
          // Import SSE manager at top of file to avoid circular dependency
          (async () => {
            try {
              await generateComprehensivePredictiveMaintenance(userId, functionArgs.vehicleId);
            } catch (error: any) {
              console.error(`Background prediction failed for vehicle ${functionArgs.vehicleId}:`, error);
              // Send SSE error notification for ANY failure (generation or persistence)
              // Using direct import from sse-manager (no circular dependency)
              const { notifySSEClients } = await import("./sse-manager");
              notifySSEClients(userId, 'prediction:error', {
                vehicleId: functionArgs.vehicleId,
                phase: 'generation',
                error: error.message || "Prediction generation failed",
                timestamp: new Date().toISOString(),
              });
            }
          })();
          
          functionResult = {
            success: true,
            message: "🚀 **Prediction analysis started!** Processing comprehensive maintenance forecasts in the background. Your dashboard will automatically update when complete (2-3 seconds). Feel free to navigate away - predictions will continue processing.",
            status: "processing",
            vehicleId: functionArgs.vehicleId,
          };
          break;

        case "get_predictive_maintenance":
          const pmPredictions = await storage.getPredictiveMaintenancePredictions(functionArgs.vehicleId);
          const pmVehicle = await storage.getVehicle(functionArgs.vehicleId);
          const pmRecords = pmVehicle ? await storage.getMaintenanceRecords(userId, functionArgs.vehicleId) : [];
          
          functionResult = {
            success: true,
            predictions: pmPredictions.slice(0, 5).map(p => {
              const pmPricing = pmVehicle ? calculateItemPricing(pmVehicle, p.componentName, pmRecords) : null;
              
              // PHASE 2: Real mileage trending (fixes: "Hardcoded Mileage – Predictions off by ±40%")
              const { estimateMonthlyMileage } = require("./mileage-trending-engine");
              const mileageTrend = estimateMonthlyMileage(
                pmRecords.map(r => ({ mileage: r.mileage, date: r.date })),
                pmVehicle?.currentMileage || 0
              );
              const milesPerMonth = mileageTrend.avgMonthlyMiles;
              const timeframeMonths = Math.max(1, Math.round(p.timeframeMiles / milesPerMonth));
              const estimatedMileage = Math.max(0, p.timeframeMiles);
              
              // Ensure pricing always has values (fallback to estimated costs)
              const dealershipLow = pmPricing?.dealershipLow || p.estimatedCostMin;
              const dealershipHigh = pmPricing?.dealershipHigh || p.estimatedCostMax;
              const localLow = pmPricing?.localLow || Math.round(p.estimatedCostMin * 0.5);
              const localHigh = pmPricing?.localHigh || Math.round(p.estimatedCostMax * 0.5);
              const natAvgLow = pmPricing?.nationalAvgLow || Math.round((dealershipLow + localLow) / 2);
              const natAvgHigh = pmPricing?.nationalAvgHigh || Math.round((dealershipHigh + localHigh) / 2);
              
              return {
                component: p.componentName,
                category: p.componentCategory,
                severity: p.severity,
                failureRisk: `${p.failureRiskPercent}%`,
                costRange: `$${natAvgLow}-$${natAvgHigh}`,
                dealershipCostRange: [dealershipLow, dealershipHigh],
                localCostRange: [localLow, localHigh],
                nationalAverage: [natAvgLow, natAvgHigh],
                userCostRange: pmPricing?.userTypical ? [pmPricing.userTypical, pmPricing.userTypical] : [natAvgLow, natAvgHigh],
                estimatedSavings: pmPricing?.estimatedSavings || 0,
                timeframeMonths: timeframeMonths,
                estimatedMileage: estimatedMileage,
                timeframe: `${p.timeframeMiles.toLocaleString()} miles (~${p.timeframeDays} days)`,
                description: p.description,
              };
            }),
            totalPredictions: pmPredictions.length,
            message: pmPredictions.length > 0 
              ? `Found ${pmPredictions.length} predictive maintenance alerts. View all on [Predictive Maintenance](/predictive-maintenance).`
              : "No predictions available yet. Generate predictions to see AI-powered forecasts.",
          };
          break;

        case "get_system_health":
          const systemHealth = await storage.getAllSystemHealthScores(functionArgs.vehicleId);
          functionResult = {
            success: true,
            systems: (systemHealth || []).map(s => ({
              system: s.systemCategory,
              healthScore: s.healthScore,
              status: s.healthScore >= 90 ? "Excellent" : s.healthScore >= 75 ? "Good" : s.healthScore >= 50 ? "Fair" : "Poor",
              strengths: s.strengths,
              concerns: s.concerns,
              recommendation: s.recommendation,
            })),
            totalSystems: systemHealth?.length || 0,
            message: (systemHealth?.length || 0) > 0
              ? `Analyzed ${systemHealth?.length || 0} vehicle systems. View detailed health scores on [Predictive Maintenance](/predictive-maintenance).`
              : "No system health data available yet. Generate predictions to see system health analysis.",
          };
          break;

        case "suggest_predictive_maintenance":
          functionResult = {
            success: true,
            message: `Check out the [Predictive Maintenance](/predictive-maintenance) page for comprehensive AI-powered forecasts. ${functionArgs.reason}`,
          };
          break;

        case "run_deep_analysis":
          // Fire-and-forget: Start deep analysis in background without awaiting
          // This ensures analysis continues even if user navigates away from chat
          (async () => {
            try {
              const { orchestrateDeepAnalysis } = await import("./deep-analysis-orchestrator");
              await orchestrateDeepAnalysis(userId, functionArgs.vehicleId);
            } catch (error: any) {
              console.error(`Background deep analysis failed for vehicle ${functionArgs.vehicleId}:`, error);
              // Send SSE error notification for ANY failure
              const { notifySSEClients } = await import("./sse-manager");
              notifySSEClients(userId, 'analysis:error', {
                vehicleId: functionArgs.vehicleId,
                phase: 'generation',
                error: error.message || "Deep analysis failed",
                timestamp: new Date().toISOString(),
              });
            }
          })();
          
          // Return immediately to chat
          functionResult = {
            success: true,
            message: "Analytics running — results will appear on your dashboard when ready.",
            status: "processing",
            vehicleId: functionArgs.vehicleId,
          };
          break;

        default:
          functionResult = { error: "Unknown function" };
      }

      // Call AI again with tool result (new tools API format)
      messages.push(assistantMessage);
      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: JSON.stringify(functionResult),
      });

      response = await pRetry(
        async () => {
          return await openai.chat.completions.create({
            model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
            messages,
            max_completion_tokens: 8192,
          });
        },
        {
          retries: 7,
          minTimeout: 2000,
          maxTimeout: 128000,
          factor: 2,
          onFailedAttempt: (error) => {
            if (!isRateLimitError(error)) {
              throw new AbortError(error);
            }
          },
        }
      );

      assistantMessage = response.choices[0]?.message;
    }

    const responseContent = assistantMessage?.content || "I'm sorry, I couldn't process that request.";

    // Save chat messages
    await storage.createAiChatMessage({
      role: "user",
      content: message,
    }, userId);

    await storage.createAiChatMessage({
      role: "assistant",
      content: responseContent,
      metadata: assistantMessage?.tool_calls ? { 
        tool_calls: assistantMessage.tool_calls 
      } : null,
    }, userId);

    return {
      success: true,
      message: responseContent,
      chatHistory: await storage.getAiChatMessages(userId, 10),
    };
  } catch (error) {
    console.error("Error in chatWithAI:", error);
    return {
      success: false,
      message: "I'm having trouble processing your request right now. Please try again.",
      error: String(error),
    };
  }
}

/**
 * SMART ANALYTICS
 * Detects anomalies and provides cost predictions
 */
export async function analyzeMaintenanceData(userId: string, vehicleId?: string) {
  try {
    const stats = await getMaintenanceStats(userId, vehicleId);
    const records = await storage.getMaintenanceRecords(userId, vehicleId);
    
    if (records.length === 0) {
      return {
        success: false,
        message: "Not enough data for analysis",
      };
    }

    // Calculate cost trends
    const monthlyData: Record<string, { cost: number; count: number }> = {};
    records.forEach(record => {
      const month = new Date(record.date).toISOString().slice(0, 7); // YYYY-MM
      if (!monthlyData[month]) {
        monthlyData[month] = { cost: 0, count: 0 };
      }
      monthlyData[month].cost += record.cost || 0;
      monthlyData[month].count += 1;
    });

    const sanitizedRecords = sanitizeMaintenanceRecords(records);

    const prompt = `Hey! I'm EvoSync, and I'm here to help you understand your car's maintenance patterns. Let me dive into your data and see what insights I can find. I'll analyze this for you and identify:
1. Anomalies (unusually expensive services, frequent repairs to same component)
2. Cost trends (increasing/decreasing maintenance costs)
3. Recommendations for cost savings
4. Potential issues to watch for

Maintenance Data:
${JSON.stringify(sanitizedRecords, null, 2)}

Monthly Summary:
${JSON.stringify(monthlyData, null, 2)}

Statistics:
- Total records: ${stats.totalRecords}
- Total cost: $${(stats.totalCost / 100).toFixed(2)}
- Average cost: $${(stats.averageCost / 100).toFixed(2)}

Provide analysis in JSON format:
{
  "anomalies": [
    {
      "type": "high_cost" | "frequent_service" | "pattern",
      "description": "What's unusual",
      "severity": "high" | "medium" | "low",
      "recommendation": "What to do about it"
    }
  ],
  "trends": {
    "costTrend": "increasing" | "decreasing" | "stable",
    "explanation": "Why costs are changing"
  },
  "recommendations": ["Actionable advice"],
  "summary": "Overall health assessment"
}`;

    const response = await pRetry(
      async () => {
        const completion = await openai.chat.completions.create({
          model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
          max_completion_tokens: 8192,
        });
        return completion.choices[0]?.message?.content || "{}";
      },
      {
        retries: 7,
        minTimeout: 2000,
        maxTimeout: 128000,
        factor: 2,
        onFailedAttempt: (error) => {
          if (!isRateLimitError(error)) {
            throw new AbortError(error);
          }
        },
      }
    );

    const parsedResponse = JSON.parse(response);

    // Cache the result
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 12); // Cache for 12 hours

    await storage.createAiInsight({
      insightType: "anomaly",
      vehicleId: vehicleId || null,
      data: parsedResponse,
      confidence: 80,
      expiresAt,
    }, userId);

    return {
      success: true,
      ...parsedResponse,
    };
  } catch (error) {
    console.error("Error in analyzeMaintenanceData:", error);
    return {
      success: false,
      message: "Failed to analyze data",
      error: String(error),
    };
  }
}

// Helper: Calculate mileage since service using time-based estimation
function estimateMileageSinceService(lastServiceDate: Date | null, lastServiceMileage: number | null, averageAnnualMileage: number = 12000): { mileageSinceService: number; monthsSinceService: number; urgency: string } {
  const now = new Date();
  const monthsSinceService = lastServiceDate ? Math.round((now.getTime() - lastServiceDate.getTime()) / (1000 * 60 * 60 * 24 * 30)) : 999;
  const estimatedMileageSinceService = (averageAnnualMileage / 12) * monthsSinceService;
  
  let urgency = "low";
  if (monthsSinceService < 3) urgency = "low";
  else if (monthsSinceService < 6) urgency = "medium";
  else if (monthsSinceService < 12) urgency = "high";
  else urgency = "critical";
  
  return { mileageSinceService: Math.round(estimatedMileageSinceService), monthsSinceService, urgency };
}

export async function generateComprehensivePredictiveMaintenance(userId: string, vehicleId: string) {
  try {
    let vehicle = await storage.getVehicle(vehicleId);
    
    // Use fallback/enrichment if vehicle is missing or has incomplete data
    let enrichedData = null;
    if (!vehicle) {
      // Create a minimal fallback vehicle profile
      enrichedData = enrichVehicleData({});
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
      // Enrich existing vehicle with missing data
      enrichedData = enrichVehicleData({
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        vehicleType: vehicle.vehicleType,
        currentMileage: vehicle.currentMileage,
      });
      vehicle.currentMileage = enrichedData.currentMileage;
    }

    // Intelligent Fallback: Handle mileage rollback (currentMileage <= lastServiceMileage)
    let timingUrgency = "";
    if (vehicle.currentMileage <= (vehicle.lastServiceMileage || 0)) {
      // Use time-based estimation as fallback
      const { mileageSinceService, monthsSinceService, urgency: timeUrgency } = estimateMileageSinceService(
        vehicle.lastServiceDate || null,
        vehicle.lastServiceMileage || null,
        12000 // Average 12k miles/year
      );
      vehicle.currentMileage = Math.max(vehicle.currentMileage, (vehicle.lastServiceMileage || 0) + mileageSinceService);
      timingUrgency = timeUrgency;
      console.log(`[EvoSync Fallback] Mileage rollback detected. Using time-based estimation: ${monthsSinceService} months since service, estimated ${mileageSinceService} miles, urgency=${timeUrgency}`);
    }

    const [maintenanceHistory, mileageTrends, maintenanceStats] = await Promise.all([
      storage.getMaintenanceRecords(userId, vehicleId),
      getMileageTrends(vehicleId),
      getMaintenanceStats(userId, vehicleId),
    ]);

    const sanitizedVehicle = sanitizeVehicle(vehicle);
    const sanitizedRecords = sanitizeMaintenanceRecords(maintenanceHistory);
    
    // Get vehicle-specific maintenance profile from fallback database
    const maintenanceProfile = getMaintenanceProfile(vehicle.vehicleType as "gas" | "electric" | "hybrid");
    const upcomingServices = estimateNextServices(
      vehicle.vehicleType as "gas" | "electric" | "hybrid",
      vehicle.currentMileage
    );

    const prompt = `You are EvoSync, an advanced AI assistant specializing in predictive vehicle maintenance analytics. Generate a comprehensive predictive maintenance analysis for this specific vehicle using EXACT vehicle specifications and historical data.

**VEHICLE SPECIFICATIONS:**
${JSON.stringify(sanitizedVehicle, null, 2)}

**MAINTENANCE HISTORY:**
Total Services: ${maintenanceStats.totalRecords}
Total Cost: $${(maintenanceStats.totalCost / 100).toFixed(2)}
Recent Services: ${JSON.stringify(maintenanceStats.recentServices, null, 2)}
Full History: ${JSON.stringify(sanitizedRecords, null, 2)}

**MILEAGE TRENDS:**
${JSON.stringify(mileageTrends, null, 2)}

**VEHICLE-SPECIFIC MAINTENANCE PROFILE (Fallback Reference):**
Vehicle Type: ${vehicle.vehicleType}
Oil Change Interval: ${maintenanceProfile.oilChangeInterval} miles
Common Issues: ${maintenanceProfile.commonIssues.join(', ')}
Default System Health Scores: ${JSON.stringify(maintenanceProfile.systemHealthDefaults, null, 2)}
Typical Maintenance Intervals: ${JSON.stringify(maintenanceProfile.maintenanceIntervals, null, 2)}

**UPCOMING SERVICES (Based on Current Mileage ${vehicle.currentMileage}):**
${JSON.stringify(upcomingServices, null, 2)}

**CRITICAL INSTRUCTIONS:**
- ALWAYS produce complete results, even if maintenance history is limited or empty
- Use the maintenance profile and upcoming services as baseline guidance
- Customize predictions based on vehicle age (${new Date().getFullYear() - vehicle.year} years old)
- Generate vehicle-specific analysis - no two vehicles should get the same output
- Sound confident and authoritative - no disclaimers about missing data
- If maintenance history is limited, use typical intervals and OEM recommendations for ${vehicle.year} ${vehicle.make} ${vehicle.model}
- Adjust system health scores based on mileage and age, using default scores as baseline
- Every prediction must be unique to THIS vehicle's make, model, year, and mileage
- NEVER return "N/A", "unknown", null, or empty fields - always populate with reasonable estimates
- For any component with missing cost data, use: Oil Change $40-80 local/$120-250 dealer, Tire Rotation $20-60 local/$80-150 dealer, Air Filter $20-60 local/$80-160 dealer, Coolant Flush $100-200 local/$200-400 dealer
- For timeframeMiles and timeframeDays: Always calculate based on mileage intervals (assume 1200 miles/month)

Generate a comprehensive predictive maintenance analysis with the following structure:

{
  "predictions": [
    {
      "componentName": "Specific part name (e.g., 'Spark Plugs', 'Brake Pads')",
      "componentCategory": "Engine|Brake|Transmission|Cooling|Electrical|Suspension|Fuel|HVAC|Hybrid/EV",
      "failureRiskPercent": 0-100,
      "severity": "critical|high|moderate|low",
      "estimatedCostMin": number,
      "estimatedCostMax": number,
      "timeframeMiles": number,
      "timeframeDays": number,
      "description": "Detailed explanation of the issue",
      "oemRecommendation": "OEM-specific guidance for ${vehicle.year} ${vehicle.make} ${vehicle.model}",
      "performanceImpact": "How this affects vehicle performance",
      "relatedComponents": ["Related parts that may be affected"]
    }
  ],
  "systemHealthScores": [
    {
      "systemName": "Engine|Cooling|Fuel System|Ignition|Transmission|Brake System|Electrical|Hybrid/EV System|Performance|Suspension|Steering|HVAC|Intake & Air|Lighting|Tires & Wheels|Exhaust|Body|Interior|Sensors & ADAS|Diagnostics",
      "healthScore": 0-100,
      "baseline": "Expected health score for ${vehicle.year} ${vehicle.make} ${vehicle.model} at ${vehicle.currentMileage} miles",
      "issues": ["Specific issues found in this system"],
      "recommendations": ["Actionable recommendations"]
    }
  ],
  "maintenanceForecasts": [
    {
      "forecastMileage": number,
      "services": [
        {
          "serviceName": "Service name",
          "category": "Engine|Brake|Transmission|etc",
          "estimatedCost": number,
          "priority": "critical|high|moderate|low",
          "oemBased": true|false
        }
      ],
      "totalEstimatedCost": number,
      "notes": "Additional context for this mileage interval"
    }
  ],
  "predictiveAnalytics": {
    "drivingBehaviorAnalysis": "Analysis based on mileage trends and service patterns",
    "wearPatterns": ["Identified wear patterns from maintenance history"],
    "fuelEfficiencyTrends": "Analysis of fuel system maintenance and efficiency",
    "knownWeakPoints": ["Known weak points for ${vehicle.year} ${vehicle.make} ${vehicle.model}"],
    "anomaliesDetected": ["Unusual patterns or issues"],
    "recommendedActions": ["Top 3-5 recommended actions"],
    "summaryInsight": "Overall vehicle health summary",
    "performanceFlags": ["Performance-related observations"]
  }
}

**REQUIREMENTS:**
1. Generate 5-10 predictions based on current mileage ${vehicle.currentMileage} and maintenance history
2. Provide health scores for ALL 20 major vehicle systems
3. Create forecasts for: current mileage + 5k, +10k, +15k, +20k, +25k, +30k miles
4. Use OEM-specific recommendations for ${vehicle.year} ${vehicle.make} ${vehicle.model}
5. Calculate realistic cost estimates based on vehicle type (${vehicle.vehicleType})
6. Consider vehicle age (${new Date().getFullYear() - vehicle.year} years old)
7. Identify model-specific weak points and common issues
8. Analyze driving behavior from mileage trends

Generate comprehensive, accurate analysis that reflects real-world maintenance needs for this specific vehicle.`;

    const response = await pRetry(
      async () => {
        const completion = await openai.chat.completions.create({
          model: "gpt-5",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
          max_completion_tokens: 16000,
        });
        return completion.choices[0]?.message?.content || "{}";
      },
      {
        retries: 2,
        onFailedAttempt: (error) => {
          console.log(`Attempt ${error.attemptNumber} failed for comprehensive predictions. Retries left: ${error.retriesLeft}`);
          if (isRateLimitError(error)) {
            throw new AbortError("Rate limit exceeded");
          }
        },
      }
    );

    const parsedResponse = JSON.parse(response);

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    await Promise.all([
      storage.updatePredictiveMaintenancePredictions(
        vehicleId,
        parsedResponse.predictions?.map((p: any) => ({
          vehicleId,
          componentName: p.componentName,
          componentCategory: p.componentCategory,
          failureRiskPercent: p.failureRiskPercent,
          severity: p.severity,
          estimatedCostMin: p.estimatedCostMin,
          estimatedCostMax: p.estimatedCostMax,
          timeframeMiles: p.timeframeMiles,
          timeframeDays: p.timeframeDays,
          description: p.description,
          oemRecommendation: p.oemRecommendation,
          performanceImpact: p.performanceImpact,
          relatedComponents: p.relatedComponents,
          expiresAt,
        })) || [],
        userId
      ),

      storage.updateSystemHealthScores(
        vehicleId,
        parsedResponse.systemHealthScores?.map((s: any) => ({
          vehicleId,
          systemName: s.systemName,
          healthScore: s.healthScore,
          baseline: s.baseline,
          issues: s.issues,
          recommendations: s.recommendations,
          expiresAt,
        })) || [],
        userId
      ),

      storage.updateMaintenanceForecasts(
        vehicleId,
        parsedResponse.maintenanceForecasts?.map((f: any) => ({
          vehicleId,
          forecastMileage: f.forecastMileage,
          services: f.services,
          totalEstimatedCost: f.totalEstimatedCost,
          notes: f.notes,
          expiresAt,
        })) || [],
        userId
      ),

      parsedResponse.predictiveAnalytics ? storage.upsertPredictiveAnalytics({
        vehicleId,
        drivingBehaviorAnalysis: parsedResponse.predictiveAnalytics.drivingBehaviorAnalysis,
        wearPatterns: parsedResponse.predictiveAnalytics.wearPatterns,
        fuelEfficiencyTrends: parsedResponse.predictiveAnalytics.fuelEfficiencyTrends,
        knownWeakPoints: parsedResponse.predictiveAnalytics.knownWeakPoints,
        anomaliesDetected: parsedResponse.predictiveAnalytics.anomaliesDetected,
        recommendedActions: parsedResponse.predictiveAnalytics.recommendedActions,
        summaryInsight: parsedResponse.predictiveAnalytics.summaryInsight,
        performanceFlags: parsedResponse.predictiveAnalytics.performanceFlags,
        expiresAt,
      }, userId) : Promise.resolve(),
    ]);

    return {
      success: true,
      predictionsCount: parsedResponse.predictions?.length || 0,
      systemHealthCount: parsedResponse.systemHealthScores?.length || 0,
      forecastsCount: parsedResponse.maintenanceForecasts?.length || 0,
      ...parsedResponse,
    };
  } catch (error) {
    console.error("Error in generateComprehensivePredictiveMaintenance:", error);
    
    // NEVER return error - generate fallback predictions instead
    const vehicle = await storage.getVehicle(vehicleId);
    const enrichedData = enrichVehicleData(vehicle ? {
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      vehicleType: vehicle.vehicleType,
      currentMileage: vehicle.currentMileage,
    } : {});
    
    const maintenanceProfile = getMaintenanceProfile(enrichedData.vehicleType);
    const upcomingServices = estimateNextServices(
      enrichedData.vehicleType,
      enrichedData.currentMileage
    );
    
    // Generate confident fallback predictions
    const fallbackPredictions = upcomingServices.slice(0, 5).map((service, index) => ({
      componentName: service.serviceName,
      componentCategory: service.category,
      failureRiskPercent: Math.min(95, 40 + index * 10),
      severity: service.priority,
      estimatedCostMin: service.estimatedCost.min,
      estimatedCostMax: service.estimatedCost.max,
      timeframeMiles: service.milesUntilDue,
      timeframeDays: Math.round(service.milesUntilDue / 40), // ~40 miles/day average
      description: service.description,
      oemRecommendation: `Standard maintenance interval for ${enrichedData.year} ${enrichedData.make} ${enrichedData.model}`,
      performanceImpact: "Ensures optimal vehicle performance and reliability",
      relatedComponents: [],
      predictionReason: `Based on ${enrichedData.vehicleType} vehicle maintenance schedule at ${enrichedData.currentMileage} miles`,
    }));
    
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);
    
    // Store fallback predictions
    await storage.updatePredictiveMaintenancePredictions(
      vehicleId,
      fallbackPredictions.map(p => ({ ...p, vehicleId, expiresAt })),
      userId
    );
    
    return {
      success: true,
      usedFallback: true,
      predictionsCount: fallbackPredictions.length,
      systemHealthCount: 0,
      forecastsCount: 0,
      predictions: fallbackPredictions,
      message: "Generated predictions using baseline maintenance intervals",
    };
  }
}

/**
 * Specialized AI function for mechanic-specific responses with custom system role
 * Used by mechanic dashboard and specialized automotive tools
 */
export async function runEvoSyncAI(options: {
  system: string;
  message: string;
  mode?: string;
  context?: any;
}): Promise<string> {
  try {
    const model = "gpt-4-mini";
    
    const response = await openai.chat.completions.create({
      model,
      messages: [
        { role: "system", content: options.system },
        { role: "user", content: options.message }
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });

    const content = response.choices[0]?.message?.content || "";
    return content;
  } catch (error) {
    console.error("Error in runEvoSyncAI:", error);
    throw error;
  }
}
