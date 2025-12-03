import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Clock, ArrowRight, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface NextBooking {
  id: string;
  startDateTime: Date | null;
  serviceName: string;
  mechanicName: string;
  mechanicId?: string;
  vehicleName: string;
  status: "pending" | "requested" | "confirmed" | "in_progress" | "cancel_requested" | "completed" | "canceled" | "rejected";
  mechanicAddress?: string;
  shopName?: string;
  scheduledTime?: Date | null;
}

function getStatusColor(status: string) {
  switch (status) {
    case "pending":
      return "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30";
    case "requested":
      return "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30";
    case "confirmed":
      return "bg-green-500/20 text-green-700 dark:text-green-300 border-green-500/30";
    case "in_progress":
      return "bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-500/30";
    case "cancel_requested":
      return "bg-orange-500/20 text-orange-700 dark:text-orange-300 border-orange-500/30";
    case "completed":
      return "bg-slate-500/20 text-slate-700 dark:text-slate-300 border-slate-500/30";
    case "canceled":
      return "bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/30";
    case "rejected":
      return "bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/30";
    default:
      return "bg-gray-500/20 text-gray-700 dark:text-gray-300 border-gray-500/30";
  }
}

function getStatusLabel(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1).replace("_", " ");
}

function NoUpcomingBookingCard() {
  return (
    <div className="rounded-xl border border-white/10 bg-[#0F131A]/70 backdrop-blur-xl p-6 flex flex-col items-center justify-center text-center">
      <p className="text-white/80 text-lg font-semibold mb-2">No upcoming appointments</p>
      <p className="text-white/60 text-sm mb-4">Stay on top of your maintenance schedule.</p>
      <Link href="/explore/mechanics" className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white font-medium shadow-lg hover:opacity-90 transition inline-block" data-testid="button-book-next-appointment">
        Book Your Next Appointment
      </Link>
    </div>
  );
}

export function NextBookingTile() {
  const [isCanceling, setIsCanceling] = useState(false);
  const { toast } = useToast();

  const { data: nextBooking, isLoading, refetch } = useQuery<NextBooking | null>({
    queryKey: ["/api/bookings/next"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    staleTime: 0,
    gcTime: 0,
    refetchInterval: 5000,
    refetchIntervalInBackground: false,
  });

  const handleCancelClick = async () => {
    if (!nextBooking) return;

    const confirmMessage = nextBooking.status === "pending" 
      ? "Cancel this appointment? The mechanic will be notified."
      : "Request cancellation of this confirmed appointment? The mechanic must approve it.";

    if (!confirm(confirmMessage)) return;
    
    setIsCanceling(true);
    try {
      const response = await apiRequest("POST", `/api/bookings/${nextBooking.id}/cancel`, {});
      const data = await response.json();
      
      const isPending = nextBooking.status === "pending";
      toast({
        title: isPending ? "Appointment Canceled" : "Cancellation Requested",
        description: isPending 
          ? "The mechanic has been notified of your cancellation."
          : "Your cancellation request has been sent to the mechanic for approval.",
      });
      
      // Refetch bookings to update UI
      await refetch();
      await queryClient.invalidateQueries({ queryKey: ["/api/user/bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/bookings/next"] });
    } catch (error: any) {
      console.error("[Cancel] Error:", error);
      toast({
        title: "Failed to process request",
        description: error?.data?.error || error?.message || "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsCanceling(false);
    }
  };

  if (isLoading) {
    return (
      <Card className="border-primary/10 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 shadow-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent -z-10" />
        <CardContent className="pt-4 pb-4 px-4">
          <Skeleton className="h-6 w-3/4 mb-2" />
          <Skeleton className="h-4 w-1/2" />
        </CardContent>
      </Card>
    );
  }

  // Check if booking date is in the past (only if date exists)
  const now = new Date();
  const bookingDate = nextBooking?.startDateTime ? new Date(nextBooking.startDateTime) : null;
  const isPast = bookingDate && bookingDate < now;

  if (!nextBooking || (bookingDate && isPast)) {
    return <NoUpcomingBookingCard />;
  }

  const isPending = nextBooking.status === "pending";

  return (
    <Card className="border-primary/10 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 shadow-sm relative overflow-hidden group hover-elevate transition-all" data-testid="tile-next-booking">
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent -z-10" />
      <CardContent className="pt-4 pb-4 px-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <p className="text-xs text-muted-foreground uppercase tracking-tight">
              {isPending && !bookingDate ? "Booking Request" : "Next Booking"}
            </p>
          </div>
          <Badge
            variant="outline"
            className={`text-xs font-medium border ${getStatusColor(nextBooking.status)}`}
            data-testid={`booking-status-badge-${nextBooking.status}`}
          >
            {getStatusLabel(nextBooking.status)}
          </Badge>
        </div>

        {isPending ? (
          <div className="space-y-2 py-2">
            <div className="text-sm text-amber-600 dark:text-amber-300 font-medium">
              Pending mechanic confirmation
            </div>
            <div className="text-xs text-muted-foreground">
              The mechanic will review your booking and confirm the appointment time
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-sm text-green-600 dark:text-green-300 font-medium">
              Mechanic has accepted your request
            </div>
            {(nextBooking.scheduledTime || nextBooking.startDateTime) && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs">
                  <Calendar className="h-3.5 w-3.5 text-primary/70 flex-shrink-0" />
                  <span className="font-semibold text-foreground">
                    {format(new Date(nextBooking.scheduledTime || nextBooking.startDateTime!), "MMM dd, yyyy")}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <Clock className="h-3.5 w-3.5 text-primary/70 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    {format(new Date(nextBooking.scheduledTime || nextBooking.startDateTime!), "h:mm a")}
                  </span>
                </div>
              </div>
            )}
            {(nextBooking.shopName || nextBooking.mechanicName) && (
              <div className="text-xs text-muted-foreground">
                <div className="font-medium text-foreground">{nextBooking.shopName || nextBooking.mechanicName}</div>
                {nextBooking.mechanicAddress && <div>{nextBooking.mechanicAddress}</div>}
              </div>
            )}
          </div>
        )}

        <div className="pt-1 border-t border-white/5">
          <p className="text-xs text-muted-foreground truncate mb-1">{nextBooking.serviceName}</p>
          <p className="text-xs font-medium text-foreground truncate">{nextBooking.mechanicName}</p>
        </div>

        <div className="space-y-2 pt-1">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="w-full border-primary/20 hover-elevate text-xs"
            data-testid="button-view-appointment"
          >
            <Link href={nextBooking.mechanicId ? `/messages/mechanic?mechanic=${nextBooking.mechanicId}` : `/messages/mechanic`}>
              View Appointment
              <ArrowRight className="h-2.5 w-2.5 ml-1" />
            </Link>
          </Button>

          {nextBooking.status === "pending" && (
            <Button
              variant="destructive"
              size="sm"
              className="w-full text-xs"
              onClick={handleCancelClick}
              disabled={isCanceling}
              data-testid="button-cancel-appointment"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              {isCanceling ? "Canceling..." : "Cancel Appointment"}
            </Button>
          )}

          {(nextBooking.status === "confirmed" || nextBooking.status === "in_progress") && (
            <Button
              variant="destructive"
              size="sm"
              className="w-full text-xs"
              onClick={handleCancelClick}
              disabled={isCanceling}
              data-testid="button-request-cancellation"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              {isCanceling ? "Requesting..." : "Request Cancellation"}
            </Button>
          )}

          {nextBooking.status === "cancel_requested" && (
            <div className="text-xs text-orange-600 dark:text-orange-300 text-center py-2 px-2 bg-orange-500/10 rounded-md border border-orange-500/30">
              Cancellation pending mechanic approval
            </div>
          )}

          {["completed", "canceled", "rejected"].includes(nextBooking.status) && (
            <div className="text-xs text-muted-foreground text-center py-2 px-2 bg-white/5 rounded-md border border-white/10">
              {nextBooking.status === "completed" && "This appointment has been completed"}
              {nextBooking.status === "canceled" && "This appointment has been canceled"}
              {nextBooking.status === "rejected" && "This appointment was rejected"}
            </div>
          )}
        </div>

      </CardContent>
    </Card>
  );
}
