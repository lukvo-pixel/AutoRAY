import { useState, useMemo } from "react";
import { format, addDays } from "date-fns";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  generateWeeklyAvailability,
  getWeekStart,
  getSlotState,
  DEFAULT_BUSINESS_HOURS,
  type AvailabilityDay,
} from "@/lib/availability-utils";

interface WeeklyCalendarProps {
  mechanicId: string;
  bookedTimes: { date: string; time: string }[];
  selectedDateTime: { date: Date; time: string } | null;
  onSelectDateTime: (date: Date, time: string) => void;
}

export function WeeklyCalendar({
  mechanicId,
  bookedTimes,
  selectedDateTime,
  onSelectDateTime,
}: WeeklyCalendarProps) {
  const [weekStart, setWeekStart] = useState<Date>(getWeekStart());

  // Convert booked times to date-keyed format
  const bookedTimesByDate = useMemo(() => {
    const map: Record<string, string[]> = {};
    bookedTimes.forEach(({ date, time }) => {
      if (!map[date]) map[date] = [];
      map[date].push(time);
    });
    return map;
  }, [bookedTimes]);

  // Generate weekly availability
  const weeklyAvailability = useMemo(() => {
    return generateWeeklyAvailability(weekStart, DEFAULT_BUSINESS_HOURS, bookedTimesByDate);
  }, [weekStart, bookedTimesByDate]);

  // Get all unique time slots across the week
  const allTimeSlots = useMemo(() => {
    const times = new Set<string>();
    weeklyAvailability.forEach((day) => {
      day.slots.forEach((slot) => {
        times.add(slot.time);
      });
    });
    return Array.from(times).sort();
  }, [weeklyAvailability]);

  const handlePreviousWeek = () => {
    setWeekStart((prev) => addDays(prev, -7));
  };

  const handleNextWeek = () => {
    setWeekStart((prev) => addDays(prev, 7));
  };

  const isSlotSelected = (date: Date, time: string) => {
    if (!selectedDateTime) return false;
    return (
      format(selectedDateTime.date, "yyyy-MM-dd") === format(date, "yyyy-MM-dd") &&
      selectedDateTime.time === time
    );
  };

  return (
    <div className="w-full space-y-4">
      {/* Week Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePreviousWeek}
          className="gap-1"
          data-testid="button-prev-week"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        <div className="text-sm font-semibold">
          {format(weekStart, "MMM d")} - {format(addDays(weekStart, 6), "MMM d, yyyy")}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleNextWeek}
          className="gap-1"
          data-testid="button-next-week"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Calendar Grid */}
      <div className="w-full overflow-x-auto rounded-md border border-slate-700/40 bg-slate-900/20 p-4">
        <div className="inline-block min-w-full">
          {/* Header row with days */}
          <div className="grid gap-0.5" style={{ gridTemplateColumns: `60px repeat(7, 1fr)` }}>
            {/* Time column header */}
            <div className="h-12 flex items-center justify-center text-xs font-semibold text-muted-foreground" />

            {/* Day headers */}
            {weeklyAvailability.map((day) => (
              <div
                key={format(day.date, "yyyy-MM-dd")}
                className="h-12 flex flex-col items-center justify-center p-1 bg-slate-900/40 rounded-t-md border border-slate-700/40"
              >
                <div className="text-xs font-semibold">{day.dayName}</div>
                <div className="text-xs text-muted-foreground">{format(day.date, "M/d")}</div>
              </div>
            ))}

            {/* Time slots grid */}
            {allTimeSlots.map((time) => (
              <div key={time}>
                {/* Time label */}
                <div className="h-9 flex items-center justify-center text-xs font-medium text-muted-foreground border-l border-slate-700/40 sticky left-0 bg-background">
                  {time}
                </div>

                {/* Slots for each day */}
                {weeklyAvailability.map((day) => {
                  const slotState = getSlotState(
                    { time, hour: parseInt(time.split(":")[0]), minute: parseInt(time.split(":")[1]) },
                    day
                  );
                  const isSelected = isSlotSelected(day.date, time);

                  return (
                    <button
                      key={`${format(day.date, "yyyy-MM-dd")}-${time}`}
                      onClick={() => {
                        if (slotState === "available") {
                          onSelectDateTime(day.date, time);
                        }
                      }}
                      disabled={slotState !== "available"}
                      data-testid={`slot-${format(day.date, "yyyy-MM-dd")}-${time}`}
                      className={`h-9 border transition-colors ${
                        isSelected
                          ? "border-2 border-blue-400 bg-blue-500/25"
                          : slotState === "available"
                            ? "border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 cursor-pointer"
                            : slotState === "booked"
                              ? "border-red-500/40 bg-red-500/15 opacity-50 cursor-not-allowed"
                              : slotState === "past"
                                ? "border-slate-700/20 bg-slate-900/30 opacity-40 cursor-not-allowed"
                                : "border-slate-700/20 bg-slate-900/40 opacity-40 cursor-not-allowed"
                      }`}
                    >
                      {slotState === "booked" && <Lock className="h-3 w-3 mx-auto text-red-400" />}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs px-4 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border border-cyan-500/60 bg-cyan-500/15" />
          <span className="text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 border-blue-400 bg-blue-500/25" />
          <span className="text-muted-foreground">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border border-red-500/60 bg-red-500/20 opacity-60 flex items-center justify-center">
            <Lock className="h-2 w-2 text-red-400" />
          </div>
          <span className="text-muted-foreground">Booked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border border-slate-700/30 bg-slate-900/40 opacity-50" />
          <span className="text-muted-foreground">Unavailable</span>
        </div>
      </div>
    </div>
  );
}
