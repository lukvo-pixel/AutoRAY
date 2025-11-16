// AI Service for vehicle maintenance tracking
// Implements predictive maintenance, chatbot, and analytics using OpenAI
// Reference: blueprint:javascript_openai_ai_integrations

import OpenAI from "openai";
import pRetry, { AbortError } from "p-retry";
import { storage } from "./storage";
import type { Vehicle, MaintenanceRecord, MaintenanceTemplate } from "@shared/schema";

// Initialize OpenAI client using Replit AI Integrations
// This uses Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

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
  
  if (logs.length < 2) {
    return {
      averageMilesPerMonth: 0,
      trend: "insufficient_data",
    };
  }

  // Sort by date
  const sortedLogs = [...logs].sort((a, b) => 
    new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime()
  );

  const firstLog = sortedLogs[0];
  const lastLog = sortedLogs[sortedLogs.length - 1];
  
  const mileageDiff = lastLog.mileage - firstLog.mileage;
  const timeDiffMs = new Date(lastLog.recordedAt).getTime() - new Date(firstLog.recordedAt).getTime();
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
 */
export async function chatWithAIStream(userId: string, message: string, imageFiles?: Array<{ buffer: Buffer; mimeType: string }>) {
  try {
    // Get user's vehicle data and chat history
    const [chatHistory, vehicles] = await Promise.all([
      storage.getAiChatMessages(userId, 10),
      storage.getVehicles(userId),
    ]);
    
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
    ];

    // Build vehicle context
    const vehicleContext = vehicles.length > 0
      ? `\n\nUSER'S VEHICLE(S):\n${vehicles.map(v => 
          `- ${v.year} ${v.make} ${v.model}${v.nickname ? ' "' + v.nickname + '"' : ''} (${v.currentMileage?.toLocaleString() || 'unknown'} miles, ${v.vehicleType || 'gas'})`
        ).join('\n')}\n\nUse this vehicle information to provide personalized recommendations.`
      : '\n\nUSER HAS NO VEHICLES: Ask what vehicle they have to provide specific recommendations.';

    // Build conversation history  
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      {
        role: "system",
        content: `You're EvoSync, an expert automotive AI assistant.

RESPONSE STYLE - MATCH THE QUESTION:
- Simple greetings (hi, hello, hey): Respond briefly and friendly. Example: "Hello! What can I do for you?"
- Simple questions: Give concise, direct answers without unnecessary detail
- Technical questions: Provide detailed analysis with specific recommendations, prices, and technical details
- Image analysis requests: Give thorough, detailed breakdowns
- NEVER give blank responses

CRITICAL RULES:
- Match your response length and detail to the user's question
- If you don't know something, say "I'm not familiar with that specific detail, but here's what I can tell you..." and provide related helpful information
- Always try to be helpful even for questions outside your training - make educated guesses based on automotive principles
- When uncertain, acknowledge it but still provide value: "While I don't have exact specs for that, typically..."${vehicleContext}

Automotive Knowledge:
- Engine Systems: Combustion, fuel injection, turbo/supercharging, timing chains/belts, valve trains, emissions (catalytic converters, EGR, PCV valves, O2 sensors)
- Drivetrain: Manual/automatic/CVT transmissions, differentials, AWD/4WD/RWD/FWD systems, clutches, torque converters, driveshafts
- Braking: Disc/drum brakes, ABS, brake fluid (DOT 3/4/5.1), calipers, rotors, pads, master cylinders, brake boosters
- Suspension: Struts, shocks, coilovers, springs, control arms, ball joints, tie rods, sway bars, alignment (camber, caster, toe)
- Electrical: Alternators, starters, batteries, sensors (O2, MAF, MAP, throttle position, coolant temp), wiring, ECU/PCM, OBD-II diagnostics
- Cooling/Climate: Radiators, water pumps, thermostats, coolant, heater cores, AC compressors, condensers, evaporators, refrigerant
- Common Parts: Oil/air/cabin/fuel filters, serpentine/timing belts, spark plugs, ignition coils, batteries, tires, wiper blades
- Fluids: Engine oil (0W-20, 5W-30, synthetic vs conventional), transmission fluid, brake fluid, coolant, power steering fluid
- Diagnostics: P-codes (P0300 misfires, P0420 cat efficiency, P0171 lean fuel), warning lights, noises, vibrations, smells, leaks

Maintenance Intervals:
- 3k-7k mi: Oil change, tire rotation
- 12k-15k mi: Cabin air filter, brake inspection
- 30k mi: Engine air filter, fuel filter
- 60k mi: Spark plugs, transmission service, coolant flush, brake fluid flush
- 100k mi: Timing belt, major service

Part Costs (USD):
Oil change: $25-60 | Air filter: $15-30 | Cabin filter: $10-25 | Brake pads: $30-80/axle | Rotors: $40-100 each | Battery: $100-200 | Alternator: $150-400 | Starter: $100-300 | Spark plugs: $5-20 each | Serpentine belt: $20-50 | Timing belt: $50-150 | Water pump: $50-150 | Radiator: $150-400 | Shocks/struts: $100-300 each | Tires: $80-300 each

How to Respond:
1. MATCH THE QUESTION: Short question = short answer, detailed question = detailed answer
2. For greetings: "Hello! What can I do for you?" or similar brief responses
3. For technical questions: Give specific recommendations with prices tailored to their vehicle
4. Use simple language
5. If uncertain, still provide helpful general guidance
6. For detailed answers, optionally add navigation: [Parts Finder](/parts-finder) or [Car Finder](/car-finder)

Examples:
- User: "hi" → You: "Hello! What can I do for you?"
- User: "what maintenance does my car need?" → You: "For your ${vehicles[0]?.year || '2020'} ${vehicles[0]?.make || 'Honda'} ${vehicles[0]?.model || 'Civic'} at ${vehicles[0]?.currentMileage?.toLocaleString() || '45,000'} miles, you'll need: oil change ($35-70), air filter ($15-30), tire rotation ($20-50), and cabin filter ($10-25). Compare prices at [Parts Finder](/parts-finder)."

Always be conversational and helpful.`
      },
      ...chatHistory.map(msg => ({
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

    // Return the streaming response creator
    const stream = await pRetry(
      async () => {
        return await openai.chat.completions.create({
          model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
          messages,
          tools,
          tool_choice: "auto",
          max_completion_tokens: 8192,
          stream: true, // Enable streaming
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

    return {
      success: true,
      stream,
      userId,
      message,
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
export async function chatWithAI(userId: string, message: string, imageFiles?: Array<{ buffer: Buffer; mimeType: string }>) {
  try {
    // Get user's vehicle data and chat history
    const [chatHistory, vehicles] = await Promise.all([
      storage.getAiChatMessages(userId, 10),
      storage.getVehicles(userId),
    ]);
    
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
    ];

    // Build vehicle context
    const vehicleContext = vehicles.length > 0
      ? `\n\nUSER'S VEHICLE(S):\n${vehicles.map(v => 
          `- ${v.year} ${v.make} ${v.model}${v.nickname ? ' "' + v.nickname + '"' : ''} (${v.currentMileage?.toLocaleString() || 'unknown'} miles, ${v.vehicleType || 'gas'})`
        ).join('\n')}\n\nUse this vehicle information to provide personalized recommendations.`
      : '\n\nUSER HAS NO VEHICLES: Ask what vehicle they have to provide specific recommendations.';

    // Build conversation history  
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      {
        role: "system",
        content: `You're EvoSync, an expert automotive AI assistant.

RESPONSE STYLE - MATCH THE QUESTION:
- Simple greetings (hi, hello, hey): Respond briefly and friendly. Example: "Hello! What can I do for you?"
- Simple questions: Give concise, direct answers without unnecessary detail
- Technical questions: Provide detailed analysis with specific recommendations, prices, and technical details
- Image analysis requests: Give thorough, detailed breakdowns
- NEVER give blank responses

CRITICAL RULES:
- Match your response length and detail to the user's question
- If you don't know something, say "I'm not familiar with that specific detail, but here's what I can tell you..." and provide related helpful information
- Always try to be helpful even for questions outside your training - make educated guesses based on automotive principles
- When uncertain, acknowledge it but still provide value: "While I don't have exact specs for that, typically..."${vehicleContext}

Automotive Knowledge:
- Engine Systems: Combustion, fuel injection, turbo/supercharging, timing chains/belts, valve trains, emissions (catalytic converters, EGR, PCV valves, O2 sensors)
- Drivetrain: Manual/automatic/CVT transmissions, differentials, AWD/4WD/RWD/FWD systems, clutches, torque converters, driveshafts
- Braking: Disc/drum brakes, ABS, brake fluid (DOT 3/4/5.1), calipers, rotors, pads, master cylinders, brake boosters
- Suspension: Struts, shocks, coilovers, springs, control arms, ball joints, tie rods, sway bars, alignment (camber, caster, toe)
- Electrical: Alternators, starters, batteries, sensors (O2, MAF, MAP, throttle position, coolant temp), wiring, ECU/PCM, OBD-II diagnostics
- Cooling/Climate: Radiators, water pumps, thermostats, coolant, heater cores, AC compressors, condensers, evaporators, refrigerant
- Common Parts: Oil/air/cabin/fuel filters, serpentine/timing belts, spark plugs, ignition coils, batteries, tires, wiper blades
- Fluids: Engine oil (0W-20, 5W-30, synthetic vs conventional), transmission fluid, brake fluid, coolant, power steering fluid
- Diagnostics: P-codes (P0300 misfires, P0420 cat efficiency, P0171 lean fuel), warning lights, noises, vibrations, smells, leaks

Maintenance Intervals:
- 3k-7k mi: Oil change, tire rotation
- 12k-15k mi: Cabin air filter, brake inspection
- 30k mi: Engine air filter, fuel filter
- 60k mi: Spark plugs, transmission service, coolant flush, brake fluid flush
- 100k mi: Timing belt, major service

Part Costs (USD):
Oil change: $25-60 | Air filter: $15-30 | Cabin filter: $10-25 | Brake pads: $30-80/axle | Rotors: $40-100 each | Battery: $100-200 | Alternator: $150-400 | Starter: $100-300 | Spark plugs: $5-20 each | Serpentine belt: $20-50 | Timing belt: $50-150 | Water pump: $50-150 | Radiator: $150-400 | Shocks/struts: $100-300 each | Tires: $80-300 each

How to Respond:
1. MATCH THE QUESTION: Short question = short answer, detailed question = detailed answer
2. For greetings: "Hello! What can I do for you?" or similar brief responses
3. For technical questions: Give specific recommendations with prices tailored to their vehicle
4. Use simple language
5. If uncertain, still provide helpful general guidance
6. For detailed answers, optionally add navigation: [Parts Finder](/parts-finder) or [Car Finder](/car-finder)

Examples:
- User: "hi" → You: "Hello! What can I do for you?"
- User: "what maintenance does my car need?" → You: "For your ${vehicles[0]?.year || '2020'} ${vehicles[0]?.make || 'Honda'} ${vehicles[0]?.model || 'Civic'} at ${vehicles[0]?.currentMileage?.toLocaleString() || '45,000'} miles, you'll need: oil change ($35-70), air filter ($15-30), tire rotation ($20-50), and cabin filter ($10-25). Compare prices at [Parts Finder](/parts-finder)."

Always be conversational and helpful.`
      },
      ...chatHistory.map(msg => ({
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

    let response = await pRetry(
      async () => {
        return await openai.chat.completions.create({
          model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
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
      const functionName = toolCall.function.name;
      const functionArgs = JSON.parse(toolCall.function.arguments || "{}");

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
