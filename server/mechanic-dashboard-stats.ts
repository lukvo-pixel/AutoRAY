import { db } from "./db";
import {
  bookings,
  mechanicMessages,
  predictiveAnalytics,
  users,
  mechanics,
} from "@shared/schema";
import {
  eq,
  and,
  gte,
  lt,
  desc,
  inArray,
  count as sqlCount,
} from "drizzle-orm";

export interface MetricData {
  total: number;
  currentWeek: number;
  previousWeek: number;
  deltaPercent: number;
}

export interface DashboardStats {
  services: MetricData;
  leads: MetricData;
  bookings: MetricData;
  views: MetricData;
  messages: MetricData;
}

export interface VehicleIssue {
  id: string;
  type: "brake" | "coolant" | "oil" | "temperature" | "other";
  count: number;
  severity: "critical" | "warning" | "info";
}

export interface ComprehensiveBusinessIntelligence {
  stats: DashboardStats;
  topService: string | null;
  repeatCustomerRate: number; // percentage 0-100
  totalUniqueCustomers: number;
  anomaliesToday: {
    brake: number;
    coolant: number;
    oil: number;
    temperature: number;
    total: number;
  };
}

function getDeltaPercent(current: number, previous: number): number {
  if (previous <= 0 && current <= 0) return 0;
  if (previous <= 0 && current > 0) return 100;
  return ((current - previous) / previous) * 100;
}

export async function getMechanicDashboardStats(
  mechanicId: string
): Promise<DashboardStats> {
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  // Get all bookings for this mechanic
  const allBookings = await db
    .select()
    .from(bookings)
    .where(eq(bookings.mechanicId, mechanicId));

  // Count bookings by week
  const currentWeekBookings = allBookings.filter(
    (b) => new Date(b.createdAt || 0) >= sevenDaysAgo
  ).length;

  const previousWeekBookings = allBookings.filter(
    (b) =>
      new Date(b.createdAt || 0) >= fourteenDaysAgo &&
      new Date(b.createdAt || 0) < sevenDaysAgo
  ).length;

  // Get all mechanic messages
  const allMessages = await db
    .select()
    .from(mechanicMessages)
    .where(eq(mechanicMessages.mechanicId, mechanicId));

  const currentWeekMessages = allMessages.filter(
    (m) => new Date(m.createdAt || 0) >= sevenDaysAgo
  ).length;

  const previousWeekMessages = allMessages.filter(
    (m) =>
      new Date(m.createdAt || 0) >= fourteenDaysAgo &&
      new Date(m.createdAt || 0) < sevenDaysAgo
  ).length;

  return {
    services: {
      total: 0, // Will be populated from mechanic.services.length in UI
      currentWeek: 0,
      previousWeek: 0,
      deltaPercent: 0,
    },
    leads: {
      total: 0, // Will be populated from mechanic.leadsReceived in UI
      currentWeek: 0,
      previousWeek: 0,
      deltaPercent: 0,
    },
    bookings: {
      total: allBookings.length,
      currentWeek: currentWeekBookings,
      previousWeek: previousWeekBookings,
      deltaPercent: getDeltaPercent(currentWeekBookings, previousWeekBookings),
    },
    views: {
      total: 0, // Will be populated from mechanic.views in UI
      currentWeek: 0,
      previousWeek: 0,
      deltaPercent: 0,
    },
    messages: {
      total: allMessages.length,
      currentWeek: currentWeekMessages,
      previousWeek: previousWeekMessages,
      deltaPercent: getDeltaPercent(currentWeekMessages, previousWeekMessages),
    },
  };
}

export async function getVehicleIssuesToday(
  mechanicId: string
): Promise<VehicleIssue[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Get all predictive analytics for vehicles linked to this mechanic's bookings
  const mechanicBookings = await db
    .select({ vehicleId: bookings.vehicleId })
    .from(bookings)
    .where(eq(bookings.mechanicId, mechanicId))
    .distinct();

  const vehicleIds = mechanicBookings
    .map((b) => b.vehicleId)
    .filter((id): id is string => !!id);

  if (vehicleIds.length === 0) {
    return [];
  }

  const analytics = await db
    .select()
    .from(predictiveAnalytics)
    .where(
      and(
        inArray(predictiveAnalytics.vehicleId, vehicleIds),
        gte(predictiveAnalytics.createdAt, today),
        lt(predictiveAnalytics.createdAt, tomorrow)
      )
    );

  const issues: VehicleIssue[] = [];
  const issueMap = new Map<string, VehicleIssue>();

  for (const record of analytics) {
    if (!record.anomaliesDetected) continue;

    const anomalies = Array.isArray(record.anomaliesDetected)
      ? record.anomaliesDetected
      : [record.anomaliesDetected];

    for (const anomaly of anomalies) {
      const anomalyStr =
        typeof anomaly === "string"
          ? anomaly.toLowerCase()
          : JSON.stringify(anomaly).toLowerCase();

      let type: "brake" | "coolant" | "oil" | "temperature" | "other";
      let severity: "critical" | "warning" | "info";

      if (
        anomalyStr.includes("brake") ||
        anomalyStr.includes("pad") ||
        anomalyStr.includes("pads")
      ) {
        type = "brake";
        severity = "critical";
      } else if (
        anomalyStr.includes("coolant") ||
        anomalyStr.includes("cool")
      ) {
        type = "coolant";
        severity = "warning";
      } else if (
        anomalyStr.includes("oil") ||
        anomalyStr.includes("change")
      ) {
        type = "oil";
        severity = "warning";
      } else if (
        anomalyStr.includes("temperature") ||
        anomalyStr.includes("temp") ||
        anomalyStr.includes("overheat")
      ) {
        type = "temperature";
        severity = "critical";
      } else {
        type = "other";
        severity = "info";
      }

      const key = type;
      if (issueMap.has(key)) {
        const existing = issueMap.get(key)!;
        existing.count += 1;
      } else {
        issueMap.set(key, {
          id: `${type}-${Date.now()}`,
          type,
          count: 1,
          severity,
        });
      }
    }
  }

  return Array.from(issueMap.values());
}

export async function getTopServiceType(
  mechanicId: string
): Promise<string | null> {
  // Get all bookings for this mechanic and count service types
  const allBookings = await db
    .select()
    .from(bookings)
    .where(eq(bookings.mechanicId, mechanicId));

  if (allBookings.length === 0) {
    return null;
  }

  // Group by serviceNeeded and count
  const serviceMap = new Map<string, number>();
  for (const booking of allBookings) {
    const service = booking.serviceNeeded;
    serviceMap.set(service, (serviceMap.get(service) || 0) + 1);
  }

  // Find top service
  let topService: string | null = null;
  let maxCount = 0;

  for (const [service, count] of serviceMap) {
    if (count > maxCount) {
      maxCount = count;
      topService = service;
    }
  }

  return topService;
}

export async function getRepeatCustomerRate(
  mechanicId: string
): Promise<{ rate: number; totalCustomers: number; repeatCustomers: number }> {
  // Get all bookings for this mechanic
  const allBookings = await db
    .select({ userId: bookings.userId })
    .from(bookings)
    .where(eq(bookings.mechanicId, mechanicId));

  if (allBookings.length === 0) {
    return { rate: 0, totalCustomers: 0, repeatCustomers: 0 };
  }

  // Count unique customers
  const uniqueCustomers = new Set(allBookings.map((b) => b.userId));
  const totalCustomers = uniqueCustomers.size;

  // Count repeat customers (those with >1 booking)
  const customerBookingMap = new Map<string, number>();
  for (const booking of allBookings) {
    customerBookingMap.set(
      booking.userId!,
      (customerBookingMap.get(booking.userId!) || 0) + 1
    );
  }

  let repeatCustomers = 0;
  for (const count of customerBookingMap.values()) {
    if (count > 1) {
      repeatCustomers++;
    }
  }

  const rate =
    totalCustomers > 0 ? (repeatCustomers / totalCustomers) * 100 : 0;

  return { rate, totalCustomers, repeatCustomers };
}

export async function getAnomaliesCountByType(
  mechanicId: string
): Promise<{
  brake: number;
  coolant: number;
  oil: number;
  temperature: number;
  total: number;
}> {
  const issues = await getVehicleIssuesToday(mechanicId);

  const counts = {
    brake: 0,
    coolant: 0,
    oil: 0,
    temperature: 0,
    total: 0,
  };

  for (const issue of issues) {
    counts[issue.type] += issue.count;
  }

  counts.total =
    counts.brake + counts.coolant + counts.oil + counts.temperature;

  return counts;
}

export async function getComprehensiveBusinessIntelligence(
  mechanicId: string,
  mechanic: any
): Promise<ComprehensiveBusinessIntelligence> {
  const stats = await getMechanicDashboardStats(mechanicId);
  const topService = await getTopServiceType(mechanicId);
  const { rate: repeatCustomerRate, totalUniqueCustomers } =
    await getRepeatCustomerRate(mechanicId);
  const anomaliesToday = await getAnomaliesCountByType(mechanicId);

  // Enrich stats with mechanic data
  const enrichedStats = {
    ...stats,
    services: {
      ...stats.services,
      total: mechanic.services?.length || 0,
    },
    leads: {
      ...stats.leads,
      total: mechanic.leadsReceived || 0,
    },
    views: {
      ...stats.views,
      total: mechanic.views || 0,
    },
  };

  return {
    stats: enrichedStats,
    topService: topService || "No bookings yet",
    repeatCustomerRate: Math.round(repeatCustomerRate * 10) / 10, // Round to 1 decimal
    totalUniqueCustomers,
    anomaliesToday,
  };
}
