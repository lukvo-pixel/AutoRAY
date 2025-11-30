import { db } from "./db";
import { bookings, servicePricing } from "@shared/schema";
import { eq, and, gte, lte } from "drizzle-orm";

const LABOR_COST_DEFAULTS: Record<string, number> = {
  "Brake Pads": 12000,      // $120
  "Oil Change": 3500,       // $35
  "Battery Replacement": 3000, // $30
  "Air Filter": 2000,       // $20
  "General Diagnostics": 5000, // $50
};

export interface LaborCostStats {
  monthlyLabels: string[];
  monthlyLaborTotals: number[];
  estimatedLaborThisMonth: number;
}

export async function getLaborCostStats(mechanicId: string): Promise<LaborCostStats> {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  // Get completed bookings for the mechanic
  const completedBookings = await db
    .select({
      id: bookings.id,
      serviceNeeded: bookings.serviceNeeded,
      preferredDate: bookings.preferredDate,
    })
    .from(bookings)
    .where(
      and(
        eq(bookings.mechanicId, mechanicId),
        eq(bookings.status, "completed"),
        gte(bookings.preferredDate, sixMonthsAgo)
      )
    );

  // Initialize 6 months of data
  const laborByMonth = new Map<string, number>();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthKey = d.toLocaleString("default", { month: "short" });
    laborByMonth.set(monthKey, 0);
  }

  // Calculate labor cost for each booking
  for (const booking of completedBookings) {
    const monthKey = new Date(booking.preferredDate || now).toLocaleString("default", { month: "short" });
    
    // Get labor cost from servicePricing if available
    const servicePriceRecord = await db
      .select({ baseLaborRate: servicePricing.baseLaborRate })
      .from(servicePricing)
      .where(
        and(
          eq(servicePricing.mechanicId, mechanicId),
          eq(servicePricing.serviceName, booking.serviceNeeded)
        )
      )
      .limit(1);

    let laborCost = 0;
    if (servicePriceRecord && servicePriceRecord.length > 0) {
      laborCost = servicePriceRecord[0].baseLaborRate; // already in cents
    } else {
      // Use default estimate
      laborCost = LABOR_COST_DEFAULTS[booking.serviceNeeded] || 5000; // $50 default
    }

    laborByMonth.set(monthKey, (laborByMonth.get(monthKey) || 0) + laborCost);
  }

  // Calculate this month's labor cost
  const thisMonth = now.toLocaleString("default", { month: "short" });
  const estimatedLaborThisMonth = laborByMonth.get(thisMonth) || 0;

  const monthlyLabels = Array.from(laborByMonth.keys());
  const monthlyLaborTotals = Array.from(laborByMonth.values());

  return {
    monthlyLabels,
    monthlyLaborTotals,
    estimatedLaborThisMonth,
  };
}
