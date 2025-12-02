import { db } from "./db";
import { bookings, mechanics, vehicles } from "@shared/schema";
import { eq, gt, and, inArray, isNotNull } from "drizzle-orm";

export interface NextBooking {
  id: string;
  startDateTime: Date | null;
  serviceName: string;
  mechanicName: string;
  mechanicId?: string;
  vehicleName: string;
  status: "pending" | "confirmed" | "in_progress";
}

/**
 * Fetches the user's next upcoming booking
 * Filters for future bookings with relevant statuses
 */
export async function getNextBooking(userId: string): Promise<NextBooking | null> {
  try {
    const result = await db
      .select({
        id: bookings.id,
        startDateTime: bookings.preferredDate,
        serviceName: bookings.serviceNeeded,
        mechanicId: bookings.mechanicId,
        mechanicName: mechanics.businessName,
        vehicleName: vehicles.nickname,
        status: bookings.status,
      })
      .from(bookings)
      .leftJoin(mechanics, eq(bookings.mechanicId, mechanics.id))
      .leftJoin(vehicles, eq(bookings.vehicleId, vehicles.id))
      .where(
        and(
          eq(bookings.userId, userId),
          inArray(bookings.status, ["pending", "accepted", "in_service"]),
          isNotNull(bookings.preferredDate)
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
      mechanicId: booking.mechanicId,
      mechanicName: booking.mechanicName || "Mechanic",
      vehicleName: booking.vehicleName || "Your Vehicle",
      status: booking.status === "pending" ? "pending" : "confirmed",
    };
  } catch (error) {
    console.error("Error fetching next booking:", error);
    return null;
  }
}
