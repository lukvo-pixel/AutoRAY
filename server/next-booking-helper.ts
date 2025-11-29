import { db } from "./db";
import { bookings, mechanics, vehicles } from "@shared/schema";
import { eq, gt, and, inArray } from "drizzle-orm";

export interface NextBooking {
  id: string;
  startDateTime: Date | null;
  serviceName: string;
  mechanicName: string;
  vehicleName: string;
  status: "pending" | "confirmed" | "in_progress";
}

/**
 * Fetches the user's next upcoming booking
 * Filters for future bookings with relevant statuses
 */
export async function getNextBooking(userId: string): Promise<NextBooking | null> {
  const now = new Date();
  
  try {
    const result = await db
      .select({
        id: bookings.id,
        startDateTime: bookings.preferredDate,
        serviceName: bookings.serviceNeeded,
        mechanicName: mechanics.shopName,
        vehicleName: vehicles.nickname,
        status: bookings.status,
      })
      .from(bookings)
      .leftJoin(mechanics, eq(bookings.mechanicId, mechanics.id))
      .leftJoin(vehicles, eq(bookings.vehicleId, vehicles.id))
      .where(
        and(
          eq(bookings.userId, userId),
          bookings.preferredDate ? gt(bookings.preferredDate, now) : undefined,
          inArray(bookings.status, ["pending", "confirmed", "in_progress"])
        )
      )
      .orderBy(bookings.preferredDate)
      .limit(1);

    if (!result || result.length === 0) {
      return null;
    }

    const booking = result[0];
    return {
      id: booking.id,
      startDateTime: booking.startDateTime,
      serviceName: booking.serviceName,
      mechanicName: booking.mechanicName || "Mechanic",
      vehicleName: booking.vehicleName || "Your Vehicle",
      status: (booking.status as "pending" | "confirmed" | "in_progress") || "pending",
    };
  } catch (error) {
    console.error("Error fetching next booking:", error);
    return null;
  }
}
