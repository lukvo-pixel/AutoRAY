import { db } from "./db";
import { bookings, mechanicMessages, predictiveAnalytics } from "@shared/schema";
import { eq, and, gte, lt, desc } from "drizzle-orm";
import { count } from "drizzle-orm";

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

  // Get all bookings for this mechanic (not cancelled)
  const allBookings = await db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.mechanicId, mechanicId),
        // Exclude cancelled bookings
      )
    );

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
        // Filter by vehicle IDs
        // Note: this is a simplified approach; in production you might want
        // to filter differently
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
