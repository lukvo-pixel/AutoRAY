// Utility functions for mechanic availability and time slot generation
import { startOfWeek, addDays, format, parse, isAfter, isBefore, isSameDay, startOfDay } from "date-fns";

export interface TimeSlot {
  time: string; // HH:MM format
  hour: number;
  minute: number;
}

export interface AvailabilityDay {
  date: Date;
  dayName: string;
  slots: TimeSlot[];
  bookedTimes: string[];
  isToday: boolean;
  isPast: boolean;
}

export interface BusinessHours {
  [key: string]: { open: string; close: string } | null;
}

// Generate 30-minute time slots between open and close times
export function generateTimeSlots(open: string, close: string): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const [openHour, openMin] = open.split(":").map(Number);
  const [closeHour, closeMin] = close.split(":").map(Number);

  let currentHour = openHour;
  let currentMin = openMin;

  while (currentHour < closeHour || (currentHour === closeHour && currentMin < closeMin)) {
    slots.push({
      time: `${String(currentHour).padStart(2, "0")}:${String(currentMin).padStart(2, "0")}`,
      hour: currentHour,
      minute: currentMin,
    });

    currentMin += 30;
    if (currentMin >= 60) {
      currentMin = 0;
      currentHour += 1;
    }
  }

  return slots;
}

// Default business hours (9am-6pm, Mon-Sun)
export const DEFAULT_BUSINESS_HOURS: BusinessHours = {
  monday: { open: "09:00", close: "18:00" },
  tuesday: { open: "09:00", close: "18:00" },
  wednesday: { open: "09:00", close: "18:00" },
  thursday: { open: "09:00", close: "18:00" },
  friday: { open: "09:00", close: "18:00" },
  saturday: { open: "09:00", close: "17:00" },
  sunday: null, // Closed
};

// Get day name from date
function getDayName(date: Date): string {
  return format(date, "EEEE").toLowerCase();
}

// Check if time slot is booked
function isTimeSlotBooked(date: Date, time: string, bookedTimes: string[]): boolean {
  return bookedTimes.includes(time);
}

// Check if time slot is in the past
function isTimeSlotPast(date: Date, time: string): boolean {
  const now = new Date();
  const today = startOfDay(now);
  const slotDate = startOfDay(date);

  if (isBefore(slotDate, today)) {
    return true; // Entire day is past
  }

  if (isSameDay(slotDate, today)) {
    const [hours, minutes] = time.split(":").map(Number);
    const slotTime = new Date(now);
    slotTime.setHours(hours, minutes, 0, 0);
    return isAfter(now, slotTime);
  }

  return false;
}

// Get the first upcoming weekday >= today (or today if today is a weekday)
export function getFirstUpcomingWeekday(fromDate: Date = new Date()): Date {
  const today = startOfDay(new Date());
  let currentDate = startOfDay(fromDate);

  // If fromDate is before today, start from today
  if (isBefore(currentDate, today)) {
    currentDate = new Date(today);
  }

  // Skip forward to the next weekday if currentDate is a weekend
  const dayOfWeek = currentDate.getDay();
  if (dayOfWeek === 0) {
    // Sunday -> Monday
    currentDate = addDays(currentDate, 1);
  } else if (dayOfWeek === 6) {
    // Saturday -> Monday
    currentDate = addDays(currentDate, 2);
  }

  return currentDate;
}

// Generate availability for a week (7 weekdays only, skip weekends, never show past days)
export function generateWeeklyAvailability(
  weekStart: Date,
  businessHours: BusinessHours,
  bookedTimesByDate: Record<string, string[]>
): AvailabilityDay[] {
  const availability: AvailabilityDay[] = [];
  const today = startOfDay(new Date());

  // Start from the first upcoming weekday, skipping any past dates
  let currentDate = getFirstUpcomingWeekday(weekStart);
  let weekdayCount = 0;

  while (weekdayCount < 7) {
    const dayOfWeek = currentDate.getDay(); // 0 = Sunday, 6 = Saturday
    
    // Skip weekends (Saturday = 6, Sunday = 0)
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const dayName = getDayName(currentDate);
      const hours = businessHours[dayName];

      let slots: TimeSlot[] = [];
      if (hours) {
        slots = generateTimeSlots(hours.open, hours.close);
      }

      const bookedTimes = bookedTimesByDate[format(currentDate, "yyyy-MM-dd")] || [];
      const isToday = isSameDay(currentDate, today);
      const isPast = isBefore(currentDate, today);

      availability.push({
        date: new Date(currentDate),
        dayName: format(currentDate, "EEE"), // Mon, Tue, etc.
        slots,
        bookedTimes,
        isToday,
        isPast: false, // Never mark as past since we skip past dates
      });

      weekdayCount++;
    }

    currentDate = addDays(currentDate, 1);
  }

  return availability;
}

// Shift a date by N weekdays (skip weekends)
export function addWeekdays(date: Date, weekdays: number): Date {
  let currentDate = new Date(date);
  let direction = weekdays > 0 ? 1 : -1;
  let remaining = Math.abs(weekdays);

  while (remaining > 0) {
    currentDate = addDays(currentDate, direction);
    const dayOfWeek = currentDate.getDay();
    
    // Count only weekdays (not Saturday or Sunday)
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      remaining--;
    }
  }

  return currentDate;
}

// Get week start date (Monday)
export function getWeekStart(date: Date = new Date()): Date {
  return startOfWeek(date, { weekStartsOn: 1 }); // Monday = 1
}

// Determine slot state
export function getSlotState(
  slot: TimeSlot,
  day: AvailabilityDay
): "available" | "booked" | "past" | "closed" {
  if (!day.slots.length && day.dayName !== "Sun") {
    return "closed"; // Business closed today
  }

  if (day.isPast && day.dayName !== format(new Date(), "EEE")) {
    return "past";
  }

  if (day.dayName === format(new Date(), "EEE") && isTimeSlotPast(day.date, slot.time)) {
    return "past";
  }

  if (isTimeSlotBooked(day.date, slot.time, day.bookedTimes)) {
    return "booked";
  }

  return "available";
}
