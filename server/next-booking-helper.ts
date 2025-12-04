import { db } from "./db";
import { bookings, mechanics, vehicles, scheduledMaintenanceEvents } from "@shared/schema";
import { eq, gte, and, or, inArray, isNull } from "drizzle-orm";

export interface NextBooking {
  id: string;
  startDateTime: Date | null;
  serviceName: string;
  mechanicName: string;
  mechanicId?: string;
  vehicleName: string;
  status: "pending" | "accepted" | "in_service" | "confirmed" | "in_progress" | "canceled";
  mechanicAddress?: string;
  shopName?: string;
  scheduledTime?: Date | null;
}

/**
 * Fetches the user's next upcoming booking
 * Filters for future bookings with relevant statuses
 */
export async function getNextBooking(userId: string): Promise<NextBooking | null> {
  // Filter out canceled bookings - only show pending and confirmed appointments
  try {
    const result = await db
      .select({
        id: bookings.id,
        startDateTime: bookings.preferredDate,
        serviceName: bookings.serviceNeeded,
        mechanicId: bookings.mechanicId,
        mechanicName: mechanics.businessName,
        mechanicAddress: mechanics.address,
        vehicleName: vehicles.nickname,
        status: bookings.status,
        scheduledTime: scheduledMaintenanceEvents.scheduledStartTime,
      })
      .from(bookings)
      .leftJoin(mechanics, eq(bookings.mechanicId, mechanics.id))
      .leftJoin(vehicles, eq(bookings.vehicleId, vehicles.id))
      .leftJoin(scheduledMaintenanceEvents, eq(scheduledMaintenanceEvents.bookingId, bookings.id))
      .where(
        and(
          eq(bookings.userId, userId),
          inArray(bookings.status, ["pending", "accepted", "in_service"]),
          // Explicitly exclude canceled appointments
          gte(bookings.preferredDate, new Date())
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
      mechanicAddress: booking.mechanicAddress || "",
      shopName: booking.mechanicName || "Service Center",
      vehicleName: booking.vehicleName || "Your Vehicle",
      scheduledTime: booking.scheduledTime,
      status: booking.status === "pending" ? "pending" : "confirmed",
    };
  } catch (error) {
    console.error("Error fetching next booking:", error);
    return null;
  }
}
