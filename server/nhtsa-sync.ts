import cron from "node-cron";
import { storage } from "./storage";
import { fetchAllNhtsaData, calculateRecallSeverity, calculateSafetyScore, isValidVin } from "./services/nhtsaService";
import { buildNHTSAIntelligence } from "./evosync/NHTSAIntelligence";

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

export async function syncNHTSADataForVehicle(vehicleId: string): Promise<NHTSASyncResult> {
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
    
    await new Promise((resolve) => setTimeout(resolve, 500));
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
  cron.schedule("0 */12 * * *", async () => {
    console.log("[NHTSA Cron] Running scheduled NHTSA auto-sync...");
    try {
      await syncAllNHTSAData();
    } catch (error) {
      console.error("[NHTSA Cron] Sync failed:", error);
    }
  });

  console.log("[NHTSA Cron] Scheduled NHTSA sync every 12 hours");
}

export async function runInitialNHTSASync() {
  console.log("[NHTSA] Running initial sync on app load...");
  
  setTimeout(async () => {
    try {
      await syncAllNHTSAData();
    } catch (error) {
      console.error("[NHTSA] Initial sync failed:", error);
    }
  }, 5000);
}
