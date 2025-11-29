import { useQuery, useMutation } from "@tanstack/react-query";
import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Wrench, AlertCircle, CheckCircle2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import type { Mechanics } from "@shared/schema";

export default function MechanicBookingsPage() {
  const { toast } = useToast();

  // Get current logged-in mechanic using /api/mechanics/me (reliable endpoint)
  const { data: mechanic, isLoading: mechanicIsLoading } = useQuery<Mechanics | null>({
    queryKey: ["current-mechanic"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/mechanics/me");
      return await res.json();
    },
    staleTime: 0,
    gcTime: 0,
  });

  // Fetch unified bookings - uses auto-detected mechanic from auth context
  // Returns bookings with mechanic, user, and vehicle data already joined
  const { data: bookingsData, isLoading: bookingsIsLoading } = useQuery({
    queryKey: ["/api/mechanics/bookings"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/mechanics/bookings");
      return await response.json();
    },
    staleTime: 0,
    gcTime: 0,
  });

  // Update booking status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: string; status: string }) => {
      const response = await apiRequest("PATCH", `/api/bookings/${bookingId}/status`, { status });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Booking status updated",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/mechanics/bookings"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update booking status",
        variant: "destructive",
      });
    },
  });

  // Legacy complete mutation for backwards compatibility
  const completeRequestMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await apiRequest("PATCH", `/api/bookings/${requestId}/status`, { status: "completed" });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Service marked as completed",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/mechanics/bookings"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to complete service",
        variant: "destructive",
      });
    },
  });

  const serviceRequests = useMemo(() => {
    if (Array.isArray(bookingsData)) return bookingsData;
    return bookingsData || [];
  }, [bookingsData]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400";
      case "accepted":
        return "bg-blue-500/20 text-blue-700 dark:text-blue-400";
      case "completed":
        return "bg-green-500/20 text-green-700 dark:text-green-400";
      case "cancelled":
        return "bg-red-500/20 text-red-700 dark:text-red-400";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  // Show loading state while fetching mechanic
  if (mechanicIsLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="h-8 w-8 text-purple-400" />
            <h1 className="text-3xl font-bold">Bookings & Appointments</h1>
          </div>
          <p className="text-muted-foreground mb-6">Manage your service appointments and schedule</p>
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 bg-muted rounded-lg animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Calendar className="h-8 w-8 text-purple-400" />
          <h1 className="text-3xl font-bold">Bookings & Appointments</h1>
        </div>
        <p className="text-muted-foreground mb-6">Manage your service appointments and schedule</p>

        {bookingsIsLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 bg-muted rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : serviceRequests.length === 0 ? (
          <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Service Requests Yet</h2>
            <p className="text-muted-foreground">
              You don't have any service requests yet. Customers will see your shop in the marketplace and can book you.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4">
            {serviceRequests.map((request: any) => (
              <Card
                key={request.id}
                className="p-6 bg-gradient-to-br from-card/50 to-card/20 border border-muted hover-elevate transition-all"
                data-testid={`card-booking-${request.id}`}
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-lg">{request.serviceType}</h3>
                      <Badge className={getStatusColor(request.status)}>
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </Badge>
                    </div>
                    {request.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {request.description}
                      </p>
                    )}
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    {request.createdAt && (
                      <div>
                        {format(new Date(request.createdAt), "MMM d, yyyy")}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2 border-t border-muted/30 pt-4 pb-4">
                  {request.vehicle && (
                    <div className="flex items-center gap-2 text-sm">
                      <Wrench className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-muted-foreground">
                        {request.vehicle.year} {request.vehicle.make} {request.vehicle.model}
                      </span>
                    </div>
                  )}

                  {request.requestedDate && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-muted-foreground">
                        {format(new Date(request.requestedDate), "MMM d, yyyy h:mm a")}
                      </span>
                    </div>
                  )}

                  {request.user && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-muted-foreground">
                        Customer: {request.user.firstName || "User"} {request.user.lastName || ""}
                      </span>
                    </div>
                  )}
                </div>

                {request.status === "pending" && (
                  <div className="flex gap-2 pt-4 border-t border-muted/30">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => updateStatusMutation.mutate({ bookingId: request.id, status: "accepted" })}
                      disabled={updateStatusMutation.isPending}
                      data-testid={`button-accept-booking-${request.id}`}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Accept
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => updateStatusMutation.mutate({ bookingId: request.id, status: "declined" })}
                      disabled={updateStatusMutation.isPending}
                      data-testid={`button-decline-booking-${request.id}`}
                      className="flex-1"
                    >
                      <AlertCircle className="h-4 w-4 mr-2" />
                      Decline
                    </Button>
                  </div>
                )}
                {request.status === "accepted" && (
                  <div className="flex gap-2 pt-4 border-t border-muted/30">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => completeRequestMutation.mutate(request.id)}
                      disabled={completeRequestMutation.isPending}
                      data-testid={`button-complete-booking-${request.id}`}
                      className="flex-1"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Mark Completed
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
