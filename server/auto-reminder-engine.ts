// Level 8.5: Auto-Reminder Engine - Autonomous maintenance action creation
import { storage } from "./storage";
import { calculateItemPricing } from "./pricing-intelligence-service";
import { optimizeMaintenancePlan, convertPlanItemsToOptimizationFormat } from "./optimization-engine";

export interface AutoReminderResult {
  created: boolean;
  type?: string;
  vehicleId?: string;
  dueMileage?: number;
  message?: string;
}

// Service type to standard intervals mapping (in miles)
const SERVICE_INTERVALS: Record<string, number> = {
  "Oil Change": 5000,
  "Tire Rotation": 7500,
  "Air Filter": 15000,
  "Brake Inspection": 30000,
  "Transmission Service": 60000,
  "Coolant Flush": 100000,
  "Battery Test": 36000,
  "Drive Belt": 60000,
};

export async function tryAutoCreateReminder(
  userId: string,
  vehicleId: string,
  actionTier: string,
  suggestedActionText?: string
): Promise<AutoReminderResult> {
  try {
    // Only auto-create for high urgency
    if (actionTier !== "URGENT_NOW" && actionTier !== "PLAN_SOON") {
      return { created: false, message: "Urgency too low for auto-reminder" };
    }

    // Get vehicle data
    const vehicle = await storage.getVehicle(vehicleId);
    if (!vehicle) {
      return { created: false, message: "Vehicle not found" };
    }

    // Determine service type from suggested action or vehicle context
    let serviceType: string = "Oil Change"; // Default to valid service type
    if (suggestedActionText) {
      const lowerAction = suggestedActionText.toLowerCase();
      if (lowerAction.includes("oil")) serviceType = "Oil Change";
      else if (lowerAction.includes("brake")) serviceType = "Brake Inspection";
      else if (lowerAction.includes("tire")) serviceType = "Tire Rotation";
      else if (lowerAction.includes("filter")) serviceType = "Air Filter";
      else if (lowerAction.includes("transmission")) serviceType = "Transmission Service";
      else if (lowerAction.includes("coolant")) serviceType = "Coolant Flush";
      else if (lowerAction.includes("battery")) serviceType = "Battery Test";
    }

    // Calculate due mileage
    const interval = SERVICE_INTERVALS[serviceType] || 5000;
    const dueMileage = vehicle.currentMileage + interval;

    // Check if reminder already exists for this vehicle + service type
    const existingRecords = await storage.getMaintenanceRecords(userId, vehicleId);
    const hasRecentReminder = existingRecords?.some(
      r =>
        r.serviceType === serviceType &&
        r.mileage >= vehicle.currentMileage &&
        new Date(r.date).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000 // Within 7 days
    );

    if (hasRecentReminder) {
      return { created: false, message: `Reminder already exists for ${serviceType}` };
    }

    // Auto-create maintenance record as a reminder
    const autoReminderRecord = await storage.createMaintenanceRecord({
      userId,
      vehicleId,
      category: "Predictive",
      partName: serviceType,
      serviceType,
      mileage: dueMileage,
      date: new Date(),
      notes: `[AUTO_CREATED_BY_EVOSYNC] Auto-reminder for ${serviceType} at ${dueMileage} miles (tier: ${actionTier})`,
      cost: null,
    });

    console.log(
      `[EvoSync L8.5] Auto-created reminder for vehicle ${vehicleId}: type=${serviceType}, tier=${actionTier}, dueMileage=${dueMileage}`
    );

    return {
      created: true,
      type: serviceType,
      vehicleId,
      dueMileage,
      message: `Auto-reminder created for ${serviceType} at ${dueMileage} miles`,
    };
  } catch (error: any) {
    console.error("[EvoSync L8.5] Auto-reminder creation failed:", error);
    return { created: false, message: `Error: ${error?.message}` };
  }
}

export async function buildMaintenancePlan(vehicleId: string, userId: string) {
  try {
    const vehicle = await storage.getVehicle(vehicleId);
    if (!vehicle) return null;

    const records = await storage.getMaintenanceRecords(userId, vehicleId);
    let currentMileage = vehicle.currentMileage || 0;

    // Intelligent Fallback: Handle mileage inconsistency (currentMileage <= lastServiceMileage)
    let timeBasedUrgency = "low";
    if (currentMileage <= (vehicle.lastServiceMileage || 0)) {
      // Time-based fallback: estimate mileage from months since service
      const now = new Date();
      const monthsSinceService = vehicle.lastServiceDate 
        ? Math.round((now.getTime() - new Date(vehicle.lastServiceDate).getTime()) / (1000 * 60 * 60 * 24 * 30))
        : 0;
      const estimatedMiles = (12000 / 12) * monthsSinceService;
      currentMileage = Math.max(currentMileage, (vehicle.lastServiceMileage || 0) + estimatedMiles);
      
      // Map months to urgency
      if (monthsSinceService > 12) timeBasedUrgency = "critical";
      else if (monthsSinceService > 6) timeBasedUrgency = "high";
      else if (monthsSinceService > 3) timeBasedUrgency = "medium";
    }

    // Build maintenance plan based on common intervals
    const nextActions = [];

    // Oil change: typically every 5k-10k miles
    const lastOilChange = records?.find(r => r.serviceType === "Oil Change");
    const oilDueMileage = (lastOilChange?.mileage || 0) + 5000;
    if (oilDueMileage <= currentMileage + 2000 || (timeBasedUrgency === "high" || timeBasedUrgency === "critical")) {
      const oilPricing = calculateItemPricing(vehicle, "Oil Change", records || []);
      // Ensure fallback pricing if missing
      const dealerLow = oilPricing.dealershipLow || 120;
      const dealerHigh = oilPricing.dealershipHigh || 250;
      const localLow = oilPricing.localLow || 40;
      const localHigh = oilPricing.localHigh || 80;
      nextActions.push({
        type: "Oil Change",
        dueMileage: oilDueMileage,
        urgency: timeBasedUrgency !== "low" ? timeBasedUrgency : (oilDueMileage <= currentMileage ? "overdue" : oilDueMileage <= currentMileage + 500 ? "soon" : "monitor"),
        estimatedCost: oilPricing.userTypical ? oilPricing.userTypical * 100 : localLow * 100,
        dealershipCostRange: [dealerLow, dealerHigh],
        localCostRange: [localLow, localHigh],
        nationalAverage: [Math.round((dealerLow + localLow) / 2), Math.round((dealerHigh + localHigh) / 2)],
        userCostRange: oilPricing.userTypical ? [oilPricing.userTypical, oilPricing.userTypical] : [localLow, localHigh],
        estimatedSavings: oilPricing.estimatedSavings || 0,
      });
    }

    // Tire rotation: every 7.5k miles
    const lastTireRotation = records?.find(r => r.serviceType === "Tire Rotation");
    const tireDueMileage = (lastTireRotation?.mileage || 0) + 7500;
    if (tireDueMileage <= currentMileage + 2000 || (timeBasedUrgency === "high" || timeBasedUrgency === "critical")) {
      const tirePricing = calculateItemPricing(vehicle, "Tire Rotation", records || []);
      // Ensure fallback pricing
      const dealerLow = tirePricing.dealershipLow || 80;
      const dealerHigh = tirePricing.dealershipHigh || 150;
      const localLow = tirePricing.localLow || 20;
      const localHigh = tirePricing.localHigh || 60;
      nextActions.push({
        type: "Tire Rotation",
        dueMileage: tireDueMileage,
        urgency: timeBasedUrgency !== "low" ? timeBasedUrgency : (tireDueMileage <= currentMileage ? "overdue" : tireDueMileage <= currentMileage + 500 ? "soon" : "monitor"),
        estimatedCost: tirePricing.userTypical ? tirePricing.userTypical * 100 : localLow * 100,
        dealershipCostRange: [dealerLow, dealerHigh],
        localCostRange: [localLow, localHigh],
        nationalAverage: [Math.round((dealerLow + localLow) / 2), Math.round((dealerHigh + localHigh) / 2)],
        userCostRange: tirePricing.userTypical ? [tirePricing.userTypical, tirePricing.userTypical] : [localLow, localHigh],
        estimatedSavings: tirePricing.estimatedSavings || 0,
      });
    }

    // Brake inspection: every 30k miles
    const lastBrakeService = records?.find(r => r.serviceType === "Brake Inspection");
    const brakeDueMileage = (lastBrakeService?.mileage || 0) + 30000;
    if (brakeDueMileage <= currentMileage + 5000) {
      const brakePricing = calculateItemPricing(vehicle, "Brake Inspection", records || []);
      nextActions.push({
        type: "Brake Inspection",
        dueMileage: brakeDueMileage,
        urgency: brakeDueMileage <= currentMileage ? "overdue" : brakeDueMileage <= currentMileage + 1000 ? "soon" : "monitor",
        estimatedCost: brakePricing.userTypical ? brakePricing.userTypical * 100 : brakePricing.localLow * 100,
        dealershipCostRange: [brakePricing.dealershipLow, brakePricing.dealershipHigh],
        localCostRange: [brakePricing.localLow, brakePricing.localHigh],
        nationalAverage: [brakePricing.nationalAvgLow, brakePricing.nationalAvgHigh],
        userCostRange: brakePricing.userTypical ? [brakePricing.userTypical, brakePricing.userTypical] : null,
        estimatedSavings: brakePricing.estimatedSavings || 0,
      });
    }

    // Transmission service: every 60k miles
    const lastTransService = records?.find(r => r.serviceType === "Transmission Service");
    const transDueMileage = (lastTransService?.mileage || 0) + 60000;
    if (transDueMileage <= currentMileage + 5000) {
      const transPricing = calculateItemPricing(vehicle, "Transmission Fluid", records || []);
      nextActions.push({
        type: "Transmission Service",
        dueMileage: transDueMileage,
        urgency: transDueMileage <= currentMileage ? "overdue" : transDueMileage <= currentMileage + 2000 ? "soon" : "monitor",
        estimatedCost: transPricing.userTypical ? transPricing.userTypical * 100 : transPricing.localLow * 100,
        dealershipCostRange: [transPricing.dealershipLow, transPricing.dealershipHigh],
        localCostRange: [transPricing.localLow, transPricing.localHigh],
        nationalAverage: [transPricing.nationalAvgLow, transPricing.nationalAvgHigh],
        userCostRange: transPricing.userTypical ? [transPricing.userTypical, transPricing.userTypical] : null,
        estimatedSavings: transPricing.estimatedSavings || 0,
      });
    }

    return {
      vehicleId,
      nextActions: nextActions.sort((a, b) => a.dueMileage - b.dueMileage).slice(0, 5),
    };
  } catch (error) {
    console.error("[EvoSync L8.5] Build maintenance plan failed:", error);
    return null;
  }
}

export async function getProactiveInsights(userId: string) {
  try {
    const vehicles = await storage.getVehicles(userId);
    const allRecords = await storage.getMaintenanceRecords(userId);

    const upcoming = [];
    const overdue = [];
    const predicted = [];
    const allOptimizations = [];

    // Scan all vehicles for upcoming/overdue maintenance
    for (const vehicle of vehicles || []) {
      const vehicleRecords = allRecords?.filter(r => r.vehicleId === vehicle.id) || [];
      const currentMileage = vehicle.currentMileage || 0;

      // Find upcoming services (within next 1000 miles)
      for (const record of vehicleRecords) {
        if (record.mileage > currentMileage && record.mileage <= currentMileage + 1000) {
          // PHASE 2: Real mileage trending (fixes: hardcoded 1200 mi/month)
          const { estimateMonthlyMileage } = require("./mileage-trending-engine");
          const mileageTrend = estimateMonthlyMileage(
            vehicleRecords.map(r => ({ mileage: r.mileage, date: r.date })),
            currentMileage
          );
          const milesPerMonth = mileageTrend.avgMonthlyMiles;
          const timeframeMonths = Math.max(1, Math.round((record.mileage - currentMileage) / milesPerMonth));
          const pricing = calculateItemPricing(vehicle, record.serviceType, vehicleRecords);
          
          upcoming.push({
            vehicleId: vehicle.id,
            make: vehicle.make,
            model: vehicle.model,
            serviceType: record.serviceType,
            dueMileage: record.mileage,
            mileagesRemaining: record.mileage - currentMileage,
            estimatedCost: {
              local: `$${pricing.localLow}-$${pricing.localHigh}`,
              dealer: `$${pricing.dealershipLow}-$${pricing.dealershipHigh}`,
              national: `$${pricing.nationalAvgLow}`,
            },
            estimatedTimeframe: `${timeframeMonths} months`,
            estimatedMileage: `${(record.mileage - currentMileage).toLocaleString()} miles`,
            savings: (pricing.estimatedSavings || 0) > 0 ? `$${pricing.estimatedSavings}+` : null,
          });
        }
        if (record.mileage <= currentMileage && record.mileage > currentMileage - 500) {
          const pricing = calculateItemPricing(vehicle, record.serviceType, vehicleRecords);
          
          overdue.push({
            vehicleId: vehicle.id,
            make: vehicle.make,
            model: vehicle.model,
            serviceType: record.serviceType,
            overdueMileage: currentMileage - record.mileage,
            estimatedCost: {
              local: `$${pricing.localLow}-$${pricing.localHigh}`,
              dealer: `$${pricing.dealershipLow}-$${pricing.dealershipHigh}`,
              national: `$${pricing.nationalAvgLow}`,
            },
            savings: (pricing.estimatedSavings || 0) > 0 ? `$${pricing.estimatedSavings}+` : null,
          });
        }
      }

      // Add predicted maintenance based on plan
      const plan = await buildMaintenancePlan(vehicle.id, userId);
      if (plan?.nextActions) {
        predicted.push(
          ...plan.nextActions.map(action => {
            const milesPerMonth = 1200;
            const timeframeMonths = Math.max(1, Math.round(Math.max(0, action.dueMileage - currentMileage) / milesPerMonth));
            const { estimatedCost: actionCost, ...restAction } = action;
            return {
              vehicleId: vehicle.id,
              make: vehicle.make,
              model: vehicle.model,
              estimatedCost: {
                local: `$${action.localCostRange[0]}-$${action.localCostRange[1]}`,
                dealer: `$${action.dealershipCostRange[0]}-$${action.dealershipCostRange[1]}`,
                national: `$${action.nationalAverage[0]}`,
              },
              estimatedTimeframe: `${timeframeMonths} months`,
              estimatedMileage: `${Math.max(0, action.dueMileage - currentMileage).toLocaleString()} miles`,
              ...restAction,
            };
          })
        );
      }

      // Level 7: Generate optimization suggestions from predicted items
      if (plan?.nextActions && plan.nextActions.length >= 2) {
        const optimizationItems = convertPlanItemsToOptimizationFormat(plan.nextActions);
        const optimizations = optimizeMaintenancePlan(optimizationItems);
        allOptimizations.push(...optimizations);
      }
    }

    return {
      upcoming: upcoming.slice(0, 5),
      overdue: overdue.slice(0, 5),
      predicted: predicted.slice(0, 5),
      optimizationSuggestions: allOptimizations.slice(0, 5),
    };
  } catch (error) {
    console.error("[EvoSync L8.5] Get proactive insights failed:", error);
    return { upcoming: [], overdue: [], predicted: [] };
  }
}
