import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Clock, Wrench, MapPin, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

interface NextBooking {
  id: string;
  startDateTime: Date | null;
  serviceName: string;
  mechanicName: string;
  vehicleName: string;
  status: "pending" | "confirmed" | "in_progress";
}

function getStatusColor(status: string) {
  switch (status) {
    case "pending":
      return "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30";
    case "confirmed":
      return "bg-green-500/20 text-green-700 dark:text-green-300 border-green-500/30";
    case "in_progress":
      return "bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-500/30";
    default:
      return "bg-gray-500/20 text-gray-700 dark:text-gray-300 border-gray-500/30";
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "pending":
      return "Pending";
    case "confirmed":
      return "Confirmed";
    case "in_progress":
      return "In Progress";
    default:
      return status;
  }
}

export function NextBookingCard() {
  const { data: nextBooking, isLoading } = useQuery<NextBooking | null>({
    queryKey: ["/api/bookings/next"],
  });

  if (isLoading) {
    return (
      <Card className="border-primary/10 bg-card/50 shadow-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-transparent -z-10" />
        <CardHeader className="pb-3 border-b border-primary/10">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Next Booking</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="space-y-3">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!nextBooking) {
    return (
      <Card className="border-primary/10 bg-card/50 shadow-sm relative overflow-hidden group hover-elevate">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-transparent -z-10" />
        <CardHeader className="pb-3 border-b border-primary/10">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Next Booking</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-6 pb-4">
          <div className="text-center space-y-4">
            <div className="text-sm text-muted-foreground">No upcoming bookings.</div>
            <Button asChild variant="outline" size="sm" className="border-primary/20 hover-elevate">
              <Link href="/mechanics">Book a Service</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/10 bg-card/50 shadow-sm relative overflow-hidden group hover-elevate">
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-transparent -z-10" />
      <CardHeader className="pb-3 border-b border-primary/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Next Booking</CardTitle>
          </div>
          <Badge
            variant="outline"
            className={`text-xs font-medium border ${getStatusColor(nextBooking.status)}`}
            data-testid={`booking-status-${nextBooking.status}`}
          >
            {getStatusLabel(nextBooking.status)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        {/* Vehicle Info */}
        <div className="text-sm text-muted-foreground">
          {nextBooking.vehicleName}
        </div>

        {/* Date and Time */}
        <div className="space-y-2">
          {nextBooking.startDateTime && (
            <>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary/70" />
                <span className="text-sm font-semibold">
                  {format(new Date(nextBooking.startDateTime), "EEE, MMM dd")}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary/70" />
                <span className="text-sm">
                  {format(new Date(nextBooking.startDateTime), "h:mm a")}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Service and Mechanic */}
        <div className="space-y-2 pt-1">
          <div className="flex items-start gap-2">
            <Wrench className="h-4 w-4 text-primary/70 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground uppercase tracking-tight">Service</p>
              <p className="text-sm font-medium truncate">{nextBooking.serviceName}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-primary/70 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground uppercase tracking-tight">Mechanic</p>
              <p className="text-sm font-medium truncate">{nextBooking.mechanicName}</p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="w-full border-primary/20 hover-elevate text-xs"
            data-testid="button-view-booking-details"
          >
            <Link href={`/bookings/${nextBooking.id}`}>
              View Details
              <ArrowRight className="h-3 w-3 ml-1" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
