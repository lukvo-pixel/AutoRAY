import cron from "node-cron";
import { storage } from "./storage";
import { fetchAllNhtsaData, calculateRecallSeverity, calculateSafetyScore, isValidVin, getEmptyNhtsaData } from "./services/nhtsaService";
import { buildNHTSAIntelligence } from "./evosync/NHTSAIntelligence";

// 24 hours in milliseconds
const NHTSA_CACHE_TTL_MS = 1000 * 60 * 60 * 24;

function isNHTSACacheValid(lastUpdated: Date | null | undefined): boolean {
  if (!lastUpdated) return false;
  const now = new Date();
  const lastUpdateTime = new Date(lastUpdated);
  return (now.getTime() - lastUpdateTime.getTime()) < NHTSA_CACHE_TTL_MS;
}

export interface NHTSASyncResult {
  vehicleId: string;
  userId: string;
  success: boolean;
  recallCount: number;
  previousRecallCount: number;
  newRecalls: boolean;
  error?: string;
}

export interface NHTSASyncEvent {
  type: "nhtsa:sync:completed";
  timestamp: Date;
  results: NHTSASyncResult[];
  totalVehicles: number;
  successCount: number;
  newRecallsDetected: boolean;
}

const sseClients: Set<{
  res: any;
  userId: string;
}> = new Set();

export function addSSEClient(res: any, userId: string) {
  const client = { res, userId };
  sseClients.add(client);
  return () => sseClients.delete(client);
}

export function broadcastNHTSAUpdate(event: NHTSASyncEvent) {
  sseClients.forEach((client) => {
    try {
      const userResults = event.results.filter((r) => r.userId === client.userId);
      
      if (userResults.length === 0) return;
      
      const userEvent: NHTSASyncEvent = {
        ...event,
        results: userResults.map((r) => ({
          vehicleId: r.vehicleId,
          userId: r.userId,
          success: r.success,
          recallCount: r.recallCount,
          previousRecallCount: r.previousRecallCount,
          newRecalls: r.newRecalls,
        })),
        totalVehicles: userResults.length,
        successCount: userResults.filter((r) => r.success).length,
        newRecallsDetected: userResults.some((r) => r.newRecalls),
      };
      
      const eventData = JSON.stringify(userEvent);
      client.res.write(`event: nhtsa-sync\ndata: ${eventData}\n\n`);
    } catch (err) {
      console.error("[NHTSA SSE] Error broadcasting to client:", err);
      sseClients.delete(client);
    }
  });
}

export async function syncNHTSADataForVehicle(vehicleId: string, forceRefresh: boolean = false): Promise<NHTSASyncResult> {
  try {
    const vehicle = await storage.getVehicle(vehicleId);
    if (!vehicle) {
      return {
        vehicleId,
        userId: "",
        success: false,
        recallCount: 0,
        previousRecallCount: 0,
        newRecalls: false,
        error: "Vehicle not found",
      };
    }

    const userId = vehicle.userId;
    const previousRecalls = (vehicle.nhtsaRecalls as any[]) || [];
    const previousRecallCount = previousRecalls.length;

    const make = vehicle.nhtsaMake || vehicle.make;
    const model = vehicle.nhtsaModel || vehicle.model;
    const year = vehicle.nhtsaYear || vehicle.year;

    if (!make || !model || !year) {
      console.log(`[NHTSA Sync] Skipping vehicle ${vehicleId} - missing make/model/year`);
      return {
        vehicleId,
        userId,
        success: false,
        recallCount: 0,
        previousRecallCount,
        newRecalls: false,
        error: "Missing vehicle information",
      };
    }

    if (!isValidVin(vehicle.vin)) {
      console.log(`[NHTSA Sync] Skipping vehicle ${vehicleId} - no valid VIN (VIN required for NHTSA data)`);
      return {
        vehicleId,
        userId,
        success: false,
        recallCount: 0,
        previousRecallCount,
        newRecalls: false,
        error: "VIN required for NHTSA data",
      };
    }

    // Check if cache is still valid (less than 24 hours old) and not forcing refresh
    if (!forceRefresh && isNHTSACacheValid(vehicle.nhtsaLastUpdated)) {
      console.log(`[NHTSA Sync] Using cached data for vehicle ${vehicleId} (last updated: ${vehicle.nhtsaLastUpdated})`);
      return {
        vehicleId,
        userId,
        success: true,
        recallCount: previousRecallCount,
        previousRecallCount,
        newRecalls: false,
      };
    }

    console.log(`[NHTSA Sync] Fetching data for ${year} ${make} ${model} (VIN: ${vehicle.vin})`);

    const intelligence = await buildNHTSAIntelligence(
      vehicleId,
      vehicle.vin || null,
      make,
      model,
      year
    );

    const nhtsaData = intelligence.rawData;
    const recallSeverity = calculateRecallSeverity(nhtsaData.recalls);
    const safetyScore = calculateSafetyScore(nhtsaData.safetyRatings);

    await storage.updateVehicle(vehicleId, {
      nhtsaRecalls: nhtsaData.recalls as any,
      nhtsaSafetyRatings: nhtsaData.safetyRatings as any,
      nhtsaSpecs: nhtsaData.vinDecoded as any,
      nhtsaComplaints: nhtsaData.complaints as any,
      nhtsaInvestigations: nhtsaData.investigations as any,
      nhtsaCommunications: nhtsaData.communications as any,
      nhtsaCrashTests: nhtsaData.crashTests as any,
      nhtsaIntelligence: intelligence as any,
      nhtsaLastUpdated: new Date(),
      nhtsaMake: nhtsaData.vinDecoded?.make || make,
      nhtsaModel: nhtsaData.vinDecoded?.model || model,
      nhtsaYear: nhtsaData.vinDecoded?.year || year,
    });

    const newRecallCount = nhtsaData.recalls.length;
    const newRecalls = newRecallCount > previousRecallCount;

    console.log(`[NHTSA Sync] Updated vehicle ${vehicleId}: ${newRecallCount} recalls, ${nhtsaData.complaints.length} complaints, ${nhtsaData.investigations.length} investigations (was ${previousRecallCount} recalls)`);

    return {
      vehicleId,
      userId,
      success: true,
      recallCount: newRecallCount,
      previousRecallCount,
      newRecalls,
    };
  } catch (error: any) {
    console.error(`[NHTSA Sync] Error for vehicle ${vehicleId}:`, error);
    return {
      vehicleId,
      userId: "",
      success: false,
      recallCount: 0,
      previousRecallCount: 0,
      newRecalls: false,
      error: error.message,
    };
  }
}

export async function syncAllNHTSAData(): Promise<NHTSASyncEvent> {
  console.log("[NHTSA Sync] Starting full sync for all vehicles...");
  
  const vehicles = await storage.getAllVehicles();
  const results: NHTSASyncResult[] = [];
  
  for (const vehicle of vehicles) {
    const result = await syncNHTSADataForVehicle(vehicle.id);
    results.push(result);
    
    // Wait 2 seconds between vehicles to avoid rate limiting
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  const successCount = results.filter((r) => r.success).length;
  const newRecallsDetected = results.some((r) => r.newRecalls);

  const event: NHTSASyncEvent = {
    type: "nhtsa:sync:completed",
    timestamp: new Date(),
    results,
    totalVehicles: vehicles.length,
    successCount,
    newRecallsDetected,
  };

  console.log(`[NHTSA Sync] Completed: ${successCount}/${vehicles.length} vehicles updated`);
  if (newRecallsDetected) {
    console.log("[NHTSA Sync] New recalls detected - broadcasting to clients");
  }

  broadcastNHTSAUpdate(event);

  return event;
}

export function scheduleNHTSASync() {
  // Run once per day at 3 AM to minimize API load and rate limiting issues
  cron.schedule("0 3 * * *", async () => {
    console.log("[NHTSA Cron] Running scheduled NHTSA auto-sync...");
    try {
      await syncAllNHTSAData();
    } catch (error) {
      console.error("[NHTSA Cron] Sync failed (non-critical):", error);
    }
  });

  console.log("[NHTSA Cron] Scheduled NHTSA sync once daily at 3 AM");
}

export async function runInitialNHTSASync() {
  // Delay initial sync to 60 seconds after startup to prevent hammering the API
  // The 24-hour cache will prevent unnecessary refetches anyway
  console.log("[NHTSA] Scheduling initial sync in 60 seconds...");
  
  setTimeout(async () => {
    console.log("[NHTSA] Running initial sync...");
    try {
      await syncAllNHTSAData();
    } catch (error) {
      console.error("[NHTSA] Initial sync failed (non-critical):", error);
      // Don't rethrow - NHTSA sync failures are non-critical
    }
  }, 60000); // 60 seconds delay
}
