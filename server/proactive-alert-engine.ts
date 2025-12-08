/**
 * Proactive Alert Engine - L4 Intelligence
 * 
 * Daily background job that scans all vehicles for upcoming maintenance needs
 * and creates AI alerts for users. Analyzes:
 * - System health scores (URGENT<40%, WARNING 40-70%, HEALTHY>70%)
 * - Mileage-based maintenance intervals
 * - Time-based maintenance intervals
 * - Seasonal maintenance recommendations
 */

import { storage } from "./storage";
import type { Vehicle, SystemHealthScore, MaintenanceRecord, AiAlert } from "@shared/schema";

const HEALTH_THRESHOLDS = {
  urgent: 40,
  warning: 70,
};

const SYSTEM_MAINTENANCE_INTERVALS: Record<string, { miles: number; months?: number }> = {
  "Engine": { miles: 5000, months: 6 },
  "Brakes": { miles: 30000, months: 24 },
  "Tires": { miles: 40000, months: 36 },
  "Battery": { miles: 50000, months: 48 },
  "Transmission": { miles: 60000, months: 48 },
  "Cooling": { miles: 50000, months: 36 },
  "Electrical": { miles: 80000 },
  "Suspension": { miles: 60000 },
  "Fuel": { miles: 50000 },
  "Exhaust": { miles: 60000 },
  "Steering": { miles: 60000 },
  "Air Filters": { miles: 15000, months: 12 },
};

const DEEP_LINKS: Record<string, { link: string; label: string }> = {
  schedule_service: { link: "/mechanic-finder", label: "Schedule Service" },
  create_reminder: { link: "/reminders/create", label: "Create Reminder" },
  view_health: { link: "/evosync", label: "View Health" },
  view_history: { link: "/maintenance", label: "View History" },
};

export interface AlertGenerationResult {
  vehicleId: string;
  vehicleName: string;
  alertsCreated: number;
  alerts: Array<{
    type: string;
    urgency: string;
    title: string;
    systemName?: string;
  }>;
}

export interface ProactiveAlertEngineResult {
  success: boolean;
  vehiclesScanned: number;
  alertsGenerated: number;
  results: AlertGenerationResult[];
  errors: string[];
}

function getCurrentSeason(): "winter" | "spring" | "summer" | "fall" {
  const month = new Date().getMonth();
  if (month >= 11 || month <= 1) return "winter";
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  return "fall";
}

function getSeasonalAlerts(season: string, vehicleType: string): Array<{ title: string; message: string; systemName: string }> {
  const alerts: Array<{ title: string; message: string; systemName: string }> = [];
  
  if (season === "winter") {
    alerts.push({
      title: "Winter Battery Check",
      message: "Cold weather can reduce battery capacity by up to 50%. Consider getting your battery tested before temperatures drop further.",
      systemName: "Battery",
    });
    if (vehicleType !== "electric") {
      alerts.push({
        title: "Antifreeze & Coolant Check",
        message: "Ensure your coolant mixture is correct for freezing temperatures to prevent engine damage.",
        systemName: "Cooling",
      });
    }
  } else if (season === "summer") {
    alerts.push({
      title: "AC System Check",
      message: "Summer heat puts extra strain on your air conditioning. Have it inspected to ensure optimal cooling.",
      systemName: "Cooling",
    });
    alerts.push({
      title: "Tire Pressure Monitor",
      message: "Hot pavement increases tire pressure. Check your tires when cool and adjust as needed.",
      systemName: "Tires",
    });
  } else if (season === "spring") {
    alerts.push({
      title: "Post-Winter Inspection",
      message: "After winter, check for salt corrosion on your undercarriage and brake system.",
      systemName: "Brakes",
    });
  } else if (season === "fall") {
    alerts.push({
      title: "Winter Prep Reminder",
      message: "Consider scheduling a pre-winter inspection including battery, tires, and heating system.",
      systemName: "Battery",
    });
  }
  
  return alerts;
}

async function generateAlertsForVehicle(
  vehicle: Vehicle,
  healthScores: SystemHealthScore[],
  maintenanceRecords: MaintenanceRecord[]
): Promise<AlertGenerationResult> {
  const result: AlertGenerationResult = {
    vehicleId: vehicle.id,
    vehicleName: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
    alertsCreated: 0,
    alerts: [],
  };

  const existingAlerts = await storage.getAiAlertsByVehicle(vehicle.id);
  const existingAlertKeys = new Set(
    existingAlerts.map(a => `${a.alertType}:${a.systemName || "general"}`)
  );

  const alertsToCreate: Array<{
    alertType: string;
    urgency: string;
    title: string;
    message: string;
    systemName?: string;
    riskScore?: number;
    deepLink: string;
    actionLabel: string;
    dueMileage?: number;
    dueDate?: Date;
    estimatedCost?: number;
  }> = [];

  for (const health of healthScores) {
    if (!health.systemName || health.healthScore === null) continue;
    
    const alertKey = `health_degradation:${health.systemName}`;
    if (existingAlertKeys.has(alertKey)) continue;
    
    if (health.healthScore < HEALTH_THRESHOLDS.urgent) {
      alertsToCreate.push({
        alertType: "health_degradation",
        urgency: "urgent_now",
        title: `${health.systemName} Needs Immediate Attention`,
        message: `Your ${health.systemName.toLowerCase()} system health is at ${health.healthScore}%. This requires immediate attention to prevent potential safety issues or costly repairs.`,
        systemName: health.systemName,
        riskScore: 100 - health.healthScore,
        deepLink: DEEP_LINKS.schedule_service.link,
        actionLabel: DEEP_LINKS.schedule_service.label,
      });
    } else if (health.healthScore < HEALTH_THRESHOLDS.warning) {
      alertsToCreate.push({
        alertType: "health_degradation",
        urgency: "plan_soon",
        title: `${health.systemName} Service Recommended`,
        message: `Your ${health.systemName.toLowerCase()} system health is at ${health.healthScore}%. Schedule service soon to maintain optimal performance and prevent further degradation.`,
        systemName: health.systemName,
        riskScore: 100 - health.healthScore,
        deepLink: DEEP_LINKS.create_reminder.link,
        actionLabel: DEEP_LINKS.create_reminder.label,
      });
    }
  }

  const currentMileage = vehicle.currentMileage || 0;
  const now = new Date();
  
  const recentServiceBySystem: Record<string, { mileage: number; date: Date }> = {};
  for (const record of maintenanceRecords) {
    const category = record.category;
    if (!recentServiceBySystem[category] || 
        new Date(record.date) > new Date(recentServiceBySystem[category].date)) {
      recentServiceBySystem[category] = {
        mileage: record.mileage || 0,
        date: new Date(record.date),
      };
    }
  }

  for (const [system, interval] of Object.entries(SYSTEM_MAINTENANCE_INTERVALS)) {
    const alertKey = `maintenance_due:${system}`;
    if (existingAlertKeys.has(alertKey)) continue;
    
    const lastService = recentServiceBySystem[system];
    
    let isMileageDue = false;
    let isTimeDue = false;
    let milesSinceService = 0;
    let monthsSinceService = 0;
    
    if (lastService) {
      milesSinceService = currentMileage - lastService.mileage;
      monthsSinceService = Math.floor(
        (now.getTime() - lastService.date.getTime()) / (1000 * 60 * 60 * 24 * 30)
      );
      
      isMileageDue = milesSinceService >= interval.miles * 0.9;
      if (interval.months) {
        isTimeDue = monthsSinceService >= interval.months * 0.9;
      }
    } else {
      if (currentMileage >= interval.miles * 0.9) {
        isMileageDue = true;
      }
    }
    
    if (isMileageDue || isTimeDue) {
      const isUrgent = milesSinceService >= interval.miles || 
                       (interval.months && monthsSinceService >= interval.months);
      
      alertsToCreate.push({
        alertType: "maintenance_due",
        urgency: isUrgent ? "plan_soon" : "monitor",
        title: `${system} Service ${isUrgent ? "Overdue" : "Coming Up"}`,
        message: isUrgent 
          ? `Your ${system.toLowerCase()} service is overdue. Last service was ${milesSinceService.toLocaleString()} miles ago.`
          : `Your ${system.toLowerCase()} service is approaching. Consider scheduling soon.`,
        systemName: system,
        deepLink: isUrgent ? DEEP_LINKS.schedule_service.link : DEEP_LINKS.create_reminder.link,
        actionLabel: isUrgent ? DEEP_LINKS.schedule_service.label : DEEP_LINKS.create_reminder.label,
        dueMileage: lastService ? lastService.mileage + interval.miles : interval.miles,
      });
    }
  }

  const season = getCurrentSeason();
  const seasonalAlerts = getSeasonalAlerts(season, vehicle.vehicleType);
  
  for (const seasonal of seasonalAlerts) {
    const alertKey = `seasonal:${seasonal.systemName}`;
    if (existingAlertKeys.has(alertKey)) continue;
    
    const existingSeasonalForSystem = existingAlerts.find(
      a => a.alertType === "seasonal" && a.systemName === seasonal.systemName
    );
    if (existingSeasonalForSystem && existingSeasonalForSystem.createdAt) {
      const alertAge = (now.getTime() - new Date(existingSeasonalForSystem.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      if (alertAge < 90) continue;
    }
    
    alertsToCreate.push({
      alertType: "seasonal",
      urgency: "info",
      title: seasonal.title,
      message: seasonal.message,
      systemName: seasonal.systemName,
      deepLink: DEEP_LINKS.view_health.link,
      actionLabel: "Learn More",
    });
  }

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);

  for (const alertData of alertsToCreate) {
    try {
      await storage.createAiAlert({
        userId: vehicle.userId,
        vehicleId: vehicle.id,
        alertType: alertData.alertType,
        urgency: alertData.urgency,
        title: alertData.title,
        message: alertData.message,
        systemName: alertData.systemName,
        riskScore: alertData.riskScore,
        deepLink: alertData.deepLink,
        actionLabel: alertData.actionLabel,
        dueMileage: alertData.dueMileage,
        dueDate: alertData.dueDate,
        estimatedCost: alertData.estimatedCost,
        status: "active",
        expiresAt,
      });
      
      result.alerts.push({
        type: alertData.alertType,
        urgency: alertData.urgency,
        title: alertData.title,
        systemName: alertData.systemName,
      });
      result.alertsCreated++;
    } catch (error) {
      console.error(`Failed to create alert for vehicle ${vehicle.id}:`, error);
    }
  }

  return result;
}

export async function runProactiveAlertEngine(): Promise<ProactiveAlertEngineResult> {
  console.log("[ProactiveAlertEngine] Starting daily alert scan...");
  
  const result: ProactiveAlertEngineResult = {
    success: true,
    vehiclesScanned: 0,
    alertsGenerated: 0,
    results: [],
    errors: [],
  };

  try {
    await storage.expireOldAlerts();
    console.log("[ProactiveAlertEngine] Expired old alerts");

    const allUsers = await storage.getAllUsers();
    console.log(`[ProactiveAlertEngine] Scanning ${allUsers.length} users`);

    for (const user of allUsers) {
      try {
        const vehicles = await storage.getVehicles(user.id);
        
        for (const vehicle of vehicles) {
          result.vehiclesScanned++;
          
          try {
            const healthScores = await storage.getAllSystemHealthScores(vehicle.id);
            const maintenanceRecords = await storage.getMaintenanceRecords(user.id, vehicle.id);
            
            const vehicleResult = await generateAlertsForVehicle(
              vehicle,
              healthScores,
              maintenanceRecords
            );
            
            result.alertsGenerated += vehicleResult.alertsCreated;
            if (vehicleResult.alertsCreated > 0) {
              result.results.push(vehicleResult);
            }
          } catch (error) {
            const errMsg = `Error processing vehicle ${vehicle.id}: ${error}`;
            console.error(`[ProactiveAlertEngine] ${errMsg}`);
            result.errors.push(errMsg);
          }
        }
      } catch (error) {
        const errMsg = `Error processing user ${user.id}: ${error}`;
        console.error(`[ProactiveAlertEngine] ${errMsg}`);
        result.errors.push(errMsg);
      }
    }

    console.log(`[ProactiveAlertEngine] Completed. Scanned ${result.vehiclesScanned} vehicles, generated ${result.alertsGenerated} alerts`);
    
  } catch (error) {
    result.success = false;
    const errMsg = `Fatal error in proactive alert engine: ${error}`;
    console.error(`[ProactiveAlertEngine] ${errMsg}`);
    result.errors.push(errMsg);
  }

  return result;
}

export async function runProactiveAlertEngineForUser(userId: string): Promise<ProactiveAlertEngineResult> {
  console.log(`[ProactiveAlertEngine] Running for user ${userId}...`);
  
  const result: ProactiveAlertEngineResult = {
    success: true,
    vehiclesScanned: 0,
    alertsGenerated: 0,
    results: [],
    errors: [],
  };

  try {
    const vehicles = await storage.getVehicles(userId);
    
    for (const vehicle of vehicles) {
      result.vehiclesScanned++;
      
      try {
        const healthScores = await storage.getAllSystemHealthScores(vehicle.id);
        const maintenanceRecords = await storage.getMaintenanceRecords(userId, vehicle.id);
        
        const vehicleResult = await generateAlertsForVehicle(
          vehicle,
          healthScores,
          maintenanceRecords
        );
        
        result.alertsGenerated += vehicleResult.alertsCreated;
        if (vehicleResult.alertsCreated > 0) {
          result.results.push(vehicleResult);
        }
      } catch (error) {
        const errMsg = `Error processing vehicle ${vehicle.id}: ${error}`;
        console.error(`[ProactiveAlertEngine] ${errMsg}`);
        result.errors.push(errMsg);
      }
    }
    
    console.log(`[ProactiveAlertEngine] User ${userId}: Scanned ${result.vehiclesScanned} vehicles, generated ${result.alertsGenerated} alerts`);
    
  } catch (error) {
    result.success = false;
    const errMsg = `Error running for user ${userId}: ${error}`;
    console.error(`[ProactiveAlertEngine] ${errMsg}`);
    result.errors.push(errMsg);
  }

  return result;
}
