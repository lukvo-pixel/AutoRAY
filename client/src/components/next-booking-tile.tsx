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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

interface NextBooking {
  id: string;
  startDateTime: Date | null;
  serviceName: string;
  mechanicName: string;
  mechanicId?: string;
  vehicleName: string;
  status: "pending" | "confirmed" | "in_progress";
  mechanicAddress?: string;
  shopName?: string;
  scheduledTime?: Date | null;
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
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const { toast } = useToast();

  const { data: nextBooking, isLoading } = useQuery<NextBooking | null>({
    queryKey: ["/api/bookings/next"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    staleTime: 0,
    gcTime: 0,
    refetchInterval: 5000, // Poll every 5 seconds for booking status updates
    refetchIntervalInBackground: false, // Only when tab is active
  });

  const cancelMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      console.log("Cancel mutation triggered for booking:", bookingId);
      const result = await apiRequest("POST", `/api/bookings/${bookingId}/cancel`, {});
      console.log("Cancel response:", result);
      return result;
    },
    onSuccess: async () => {
      console.log("Cancel success");
      toast({
        title: "Appointment Canceled",
        description: "The mechanic has been notified of your cancellation.",
      });
      setShowCancelDialog(false);
      await queryClient.invalidateQueries({ queryKey: ["/api/bookings/next"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/user/bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/mechanics/bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/chat/"] });
    },
    onError: (error) => {
      console.error("Cancel error:", error);
      toast({
        title: "Failed to cancel appointment",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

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
          {(nextBooking.status === "pending" || nextBooking.status === "confirmed") && (
            <Button
              variant="destructive"
              size="sm"
              className="w-full text-xs"
              onClick={() => setShowCancelDialog(true)}
              disabled={cancelMutation.isPending}
              data-testid="button-cancel-appointment"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Cancel Appointment
            </Button>
          )}
        </div>

        <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel Appointment?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to cancel this appointment? The mechanic will be notified and your appointment will be removed from your schedule.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowCancelDialog(false)}
                disabled={cancelMutation.isPending}
                data-testid="button-cancel-dialog-reject"
              >
                Go Back
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  console.log("Cancel button clicked");
                  if (nextBooking) {
                    console.log("Calling cancel mutation with booking:", nextBooking.id);
                    cancelMutation.mutate(nextBooking.id);
                  } else {
                    console.log("No nextBooking available");
                  }
                }}
                disabled={cancelMutation.isPending}
                data-testid="button-cancel-dialog-confirm"
              >
                {cancelMutation.isPending ? "Canceling..." : "Confirm Cancel"}
              </Button>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
