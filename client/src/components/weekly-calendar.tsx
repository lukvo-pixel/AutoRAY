import { useState, useMemo } from "react";
import { format, addDays } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  generateWeeklyAvailability,
  getWeekStart,
  getSlotState,
  DEFAULT_BUSINESS_HOURS,
  addWeekdays,
  getFirstUpcomingWeekday,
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
  const [weekStart, setWeekStart] = useState<Date>(getFirstUpcomingWeekday());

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
    setWeekStart((prev) => addWeekdays(prev, -7));
  };

  const handleNextWeek = () => {
    setWeekStart((prev) => addWeekdays(prev, 7));
  };

  // Check if Previous button should be disabled
  const canGoPrevious = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const previousWeekStart = addWeekdays(weekStart, -7);
    previousWeekStart.setHours(0, 0, 0, 0);
    return previousWeekStart >= today;
  }, [weekStart]);

  const isSlotSelected = (date: Date, time: string) => {
    if (!selectedDateTime) return false;
    return (
      format(selectedDateTime.date, "yyyy-MM-dd") === format(date, "yyyy-MM-dd") &&
      selectedDateTime.time === time
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Week Navigation */}
      <div className="flex items-center justify-between px-4">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePreviousWeek}
          disabled={!canGoPrevious}
          className="gap-1"
          data-testid="button-prev-week"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        <div className="text-sm font-semibold text-center">
          {weeklyAvailability.length > 0 && (
            <>
              {format(weeklyAvailability[0].date, "MMM d")} - {format(weeklyAvailability[weeklyAvailability.length - 1].date, "MMM d, yyyy")}
            </>
          )}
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

      {/* Calendar Grid Container */}
      <div className="px-4 w-full">
        <div className="w-full overflow-x-auto">
          <div className="inline-block min-w-full">
            {/* Day Headers Row */}
            <div className="mb-6">
              <div className="grid gap-3.5" style={{ gridTemplateColumns: `80px repeat(7, 1fr)` }}>
                {/* Empty time column header */}
                <div />

                {/* Day Headers with pill styling */}
                {weeklyAvailability.map((day) => (
                  <div
                    key={format(day.date, "yyyy-MM-dd")}
                    className="header-day"
                  >
                    <div className="text-center">
                      <div className="text-sm font-semibold text-white">{day.dayName}</div>
                      <div className="text-xs text-muted-foreground">{format(day.date, "MMM d")}</div>
                    </div>
                  </div>
                ))}
              </div>
              {/* Header Divider - Neon line */}
              <div className="header-divider mt-4" />
            </div>

            {/* Time Slots Grid */}
            <div className="space-y-2.5">
              {allTimeSlots.map((time) => (
                <div
                  key={time}
                  className="grid gap-3.5 items-start"
                  style={{ gridTemplateColumns: `80px repeat(7, 1fr)` }}
                >
                  {/* Time Label */}
                  <div className="time-label">
                    <span>{time}</span>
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
                        type="button"
                        key={`${format(day.date, "yyyy-MM-dd")}-${time}`}
                        onClick={() => {
                          if (slotState === "available") {
                            onSelectDateTime(day.date, time);
                          }
                        }}
                        disabled={slotState !== "available"}
                        data-testid={`slot-${format(day.date, "yyyy-MM-dd")}-${time}`}
                        className={`slot ${
                          isSelected
                            ? "selected"
                            : slotState === "available"
                              ? "available"
                              : slotState === "booked"
                                ? "booked"
                                : "unavailable"
                        }`}
                      >
                        {slotState === "booked" && (
                          <div className="slot-booked-dot" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Premium Legend */}
      <div className="px-4 pt-6 border-t border-slate-700/30">
        <div className="flex flex-wrap gap-6 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="legend-dot legend-dot-available" />
            <span className="text-muted-foreground font-medium">Available</span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="legend-dot legend-dot-selected" />
            <span className="text-muted-foreground font-medium">Selected</span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="legend-dot legend-dot-booked" />
            <span className="text-muted-foreground font-medium">Booked</span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="legend-dot legend-dot-unavailable" />
            <span className="text-muted-foreground font-medium">Unavailable</span>
          </div>
        </div>
      </div>

      {/* Inline CSS Styles */}
      <style>{`
        .header-day {
          padding: 10px 12px;
          border-radius: 14px;
          background: #11141c;
          text-align: center;
          border: 1px solid rgba(0, 200, 255, 0.18);
          transition: all 0.2s ease;
        }

        .header-day:hover {
          background: #1a1f2d;
          border: 1px solid rgba(0, 200, 255, 0.3);
        }

        .header-divider {
          height: 2px;
          background: linear-gradient(90deg, #00E6B8, transparent);
          opacity: 1;
        }

        .time-label {
          padding: 6px 10px;
          color: #c0d3ff;
          font-size: 13px;
          text-align: right;
          opacity: 1;
          font-weight: 500;
        }

        .slot {
          padding: 10px;
          border-radius: 16px;
          font-size: 14px;
          text-align: center;
          transition: all 0.22s cubic-bezier(0.25, 0.8, 0.25, 1);
          margin-bottom: 0;
          user-select: none;
          position: relative;
          min-height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 500;
        }

        .slot.available {
          border: 1px solid rgba(0, 200, 255, 0.25);
          background: #11141c;
          color: #cfe9ff;
          cursor: pointer;
        }

        .slot.available:hover {
          background: #1a1f2d;
          box-shadow: 0 0 12px rgba(0, 230, 184, 0.6);
          transform: translateY(-2px);
          border-color: rgba(0, 230, 184, 0.6);
        }

        .slot.selected {
          background: linear-gradient(135deg, #00E6B8, #009B88);
          box-shadow: 0 0 14px rgba(0, 230, 184, 0.9);
          color: #000;
          font-weight: 600;
          border: none;
          transform: scale(1.05);
        }

        .slot.booked {
          background: #11141c;
          border: 1px solid rgba(255, 77, 77, 0.5);
          color: #ff6b6b;
          opacity: 1;
          cursor: not-allowed;
        }

        .slot-booked-dot {
          width: 6px;
          height: 6px;
          background: #ff4d4d;
          border-radius: 50%;
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
        }

        .slot.unavailable {
          opacity: 0.15;
          cursor: not-allowed;
          color: #666;
        }

        .legend-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        .legend-dot-available {
          background: #00E6B8;
          box-shadow: 0 0 8px rgba(0, 230, 184, 0.6);
        }

        .legend-dot-selected {
          background: #00A8D8;
          box-shadow: 0 0 10px rgba(0, 168, 216, 0.8);
        }

        .legend-dot-booked {
          background: #ff4d4d;
          box-shadow: 0 0 8px rgba(255, 77, 77, 0.6);
        }

        .legend-dot-unavailable {
          background: #666;
          opacity: 0.4;
        }
      `}</style>
    </div>
  );
}
