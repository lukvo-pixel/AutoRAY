// Level 7: Optimization Intelligence Engine
// Bundles maintenance services due around the same time for maximum cost savings

import type { Vehicle, MaintenanceRecord } from "@shared/schema";
import { calculateItemPricing } from "./pricing-intelligence-service";

export interface OptimizationItem {
  serviceType: string;
  dueMileage: number;
  dueMonths?: number;
  urgencyTier: "URGENT_NOW" | "PLAN_SOON" | "MONITOR" | "ROUTINE";
  estimatedCostLocal: number;
  estimatedCostDealer: number;
}

export interface OptimizationResult {
  bundleId: string;
  services: string[];
  recommendedWhen: string;
  optimalShopType: "local" | "dealer";
  separateCostLocal: number;
  bundledCostLocal: number;
  savingsLocal: number;
  savingsLocalPercent: number;
  separateCostDealer: number;
  bundledCostDealer: number;
  savingsDealer: number;
  savingsDealerPercent: number;
  priority: "high" | "medium" | "low";
  urgencyTiers: string[];
}

const BUNDLE_DISCOUNT_LOCAL = 0.85; // 15% savings for local
const BUNDLE_DISCOUNT_DEALER = 0.93; // 7% savings for dealer
const MIN_MILEAGE_DISTANCE = 1000; // miles
const MIN_TIME_DISTANCE = 2; // months
const MIN_SAVINGS_THRESHOLD = 20; // dollars

export function optimizeMaintenancePlan(
  items: OptimizationItem[],
  userPreference: "local" | "dealer" | "balanced" = "balanced"
): OptimizationResult[] {
  if (items.length < 2) return [];

  const bundles: OptimizationResult[] = [];
  const processed = new Set<number>();

  // Group items that should be bundled
  for (let i = 0; i < items.length; i++) {
    if (processed.has(i)) continue;

    const bundle: number[] = [i];
    processed.add(i);

    // Find all items that can be bundled with item i
    for (let j = i + 1; j < items.length; j++) {
      if (processed.has(j)) continue;

      const mileageDiff = Math.abs(items[i].dueMileage - items[j].dueMileage);
      const timeDiff = Math.abs((items[i].dueMonths || 0) - (items[j].dueMonths || 0));

      // Bundle if within distance thresholds
      if (mileageDiff <= MIN_MILEAGE_DISTANCE || timeDiff <= MIN_TIME_DISTANCE) {
        bundle.push(j);
        processed.add(j);
      }
    }

    // Only create optimization if bundle has 2+ items
    if (bundle.length >= 2) {
      const optimization = createBundleOptimization(items, bundle);
      if (optimization) {
        bundles.push(optimization);
      }
    }
  }

  // Sort by priority (high urgency + high savings first)
  return bundles.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    const aPriority = priorityOrder[a.priority];
    const bPriority = priorityOrder[b.priority];
    if (aPriority !== bPriority) return aPriority - bPriority;

    // Then by savings amount
    const aSavings = Math.max(a.savingsLocal, a.savingsDealer);
    const bSavings = Math.max(b.savingsLocal, b.savingsDealer);
    return bSavings - aSavings;
  });
}

function createBundleOptimization(
  items: OptimizationItem[],
  bundleIndices: number[]
): OptimizationResult | null {
  const bundleItems = bundleIndices.map(i => items[i]);
  const services = bundleItems.map(item => item.serviceType);

  // Calculate separate costs
  const separateCostLocal = bundleItems.reduce((sum, item) => sum + item.estimatedCostLocal, 0);
  const separateCostDealer = bundleItems.reduce((sum, item) => sum + item.estimatedCostDealer, 0);

  // Calculate bundled costs with discounts
  const bundledCostLocal = Math.round(separateCostLocal * BUNDLE_DISCOUNT_LOCAL);
  const bundledCostDealer = Math.round(separateCostDealer * BUNDLE_DISCOUNT_DEALER);

  // Calculate savings
  const savingsLocal = separateCostLocal - bundledCostLocal;
  const savingsDealer = separateCostDealer - bundledCostDealer;

  // Determine optimal shop type
  const optimalShopType = savingsLocal > savingsDealer ? "local" : "dealer";
  const maxSavings = Math.max(savingsLocal, savingsDealer);

  // Skip if savings too low
  if (maxSavings < MIN_SAVINGS_THRESHOLD) {
    return null;
  }

  // Determine priority
  const urgencyTiers = bundleItems.map(item => item.urgencyTier);
  const hasUrgentNow = urgencyTiers.includes("URGENT_NOW");
  const hasPlanSoon = urgencyTiers.includes("PLAN_SOON");
  const priority = hasUrgentNow ? "high" : hasPlanSoon ? "medium" : "low";

  // Calculate mileage range
  const minMileage = Math.min(...bundleItems.map(i => i.dueMileage));
  const maxMileage = Math.max(...bundleItems.map(i => i.dueMileage));
  const mileageRange = maxMileage - minMileage;

  // Calculate month range
  const minMonths = Math.min(...bundleItems.map(i => i.dueMonths || 0));
  const maxMonths = Math.max(...bundleItems.map(i => i.dueMonths || 0));

  const recommendedWhen = mileageRange <= 500 
    ? `Within ${mileageRange} miles`
    : maxMonths <= 1
    ? `Within 1 month`
    : `Within ${maxMonths} months or ${maxMileage} miles`;

  return {
    bundleId: `bundle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    services,
    recommendedWhen,
    optimalShopType,
    separateCostLocal,
    bundledCostLocal,
    savingsLocal,
    savingsLocalPercent: Math.round((savingsLocal / separateCostLocal) * 100),
    separateCostDealer,
    bundledCostDealer,
    savingsDealer,
    savingsDealerPercent: Math.round((savingsDealer / separateCostDealer) * 100),
    priority,
    urgencyTiers,
  };
}

/**
 * Convert maintenance plan items to optimization format
 */
export function convertPlanItemsToOptimizationFormat(
  planItems: any[]
): OptimizationItem[] {
  return planItems.map(item => ({
    serviceType: item.type || item.serviceType,
    dueMileage: item.dueMileage,
    dueMonths: item.dueMonths,
    urgencyTier: (item.urgency || "ROUTINE").toUpperCase() as any,
    estimatedCostLocal: item.localCostRange
      ? (item.localCostRange[0] + item.localCostRange[1]) / 2
      : item.estimatedCost / 100 || 50,
    estimatedCostDealer: item.dealershipCostRange
      ? (item.dealershipCostRange[0] + item.dealershipCostRange[1]) / 2
      : item.estimatedCost / 100 || 150,
  }));
}
