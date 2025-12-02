import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, Calendar, Loader2, Wrench, User } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Mechanics } from "@shared/schema";

export default function MechanicLeadsDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  // Mutation to accept a booking
  const acceptBookingMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const response = await apiRequest("PATCH", `/api/bookings/${bookingId}/status`, {
        status: "accepted",
      });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Booking Accepted",
        description: "The booking has been accepted successfully.",
      });
      // Invalidate mechanic's bookings list
      queryClient.invalidateQueries({ queryKey: ["/api/mechanics/bookings"] });
      // Invalidate customer's dashboard queries so they see the updated booking
      queryClient.invalidateQueries({ queryKey: ["/api/maintenance/scheduled"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to accept booking. Please try again.",
        variant: "destructive",
      });
    },
  });

  const { data: mechanic, isLoading: mechanicLoading } = useQuery<Mechanics | null>({
    queryKey: ["current-mechanic"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/mechanics/me");
      return await res.json();
    },
    staleTime: 0,
    gcTime: 0,
  });

  const { data: bookingsData, isLoading: bookingsLoading } = useQuery({
    queryKey: ["/api/mechanics/bookings"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/mechanics/bookings");
      return await response.json();
    },
    enabled: !!mechanic,
    staleTime: 0,
    gcTime: 0,
  });

  const bookings = Array.isArray(bookingsData) ? bookingsData : [];

  if (mechanicLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!mechanic) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="text-center py-12 space-y-4">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto" />
          <h2 className="text-2xl font-bold">No Mechanic Listing</h2>
          <p className="text-muted-foreground">Create a mechanic listing to receive leads</p>
          <Button onClick={() => navigate("/mechanics/new")} data-testid="button-create-listing">
            Create Listing
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Service Leads</h1>
          <p className="text-muted-foreground">Manage incoming service requests from vehicle owners</p>
        </div>
        {mechanic.subscriptionTier === "free" && (
          <Badge variant="outline" className="text-xs" data-testid="badge-free-tier-limit">
            Upgrade to receive lead notifications
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 space-y-2">
          <div className="text-xs font-semibold text-muted-foreground">Total Bookings</div>
          <div className="text-3xl font-bold">{bookings.length || 0}</div>
        </Card>
        <Card className="p-4 space-y-2">
          <div className="text-xs font-semibold text-muted-foreground">Subscription Status</div>
          <div className="font-semibold capitalize">{mechanic.subscriptionTier} Tier</div>
          {mechanic.subscriptionExpiresAt && mechanic.subscriptionTier !== "free" && (
            <div className="text-xs text-muted-foreground">
              Renews {new Date(mechanic.subscriptionExpiresAt).toLocaleDateString()}
            </div>
          )}
        </Card>
        <Card className="p-4 space-y-2">
          <div className="text-xs font-semibold text-muted-foreground">Notifications</div>
          <div className={`font-semibold ${mechanic.leadNotificationsEnabled ? "text-green-600" : "text-muted-foreground"}`}>
            {mechanic.leadNotificationsEnabled ? "Enabled" : "Disabled"}
          </div>
          {mechanic.subscriptionTier === "free" && (
            <div className="text-xs text-muted-foreground">
              (Upgrade to activate)
            </div>
          )}
        </Card>
      </div>

      {bookingsLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : bookings.length === 0 ? (
        <Card className="p-12 text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto" />
          <h3 className="text-lg font-semibold">No Bookings Yet</h3>
          <p className="text-muted-foreground">
            {mechanic.subscriptionTier === "free"
              ? "Upgrade to Pro or Premium to receive leads and notifications"
              : "Bookings will appear here when vehicle owners request your services"}
          </p>
          {mechanic.subscriptionTier === "free" && (
            <Button
              onClick={() => navigate("/mechanics/dashboard")}
              data-testid="button-upgrade-from-leads"
            >
              Upgrade Plan
            </Button>
          )}
        </Card>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking: any) => (
            <Card
              key={booking.id}
              className="p-4 space-y-3 hover-elevate"
              data-testid={`card-booking-${booking.id}`}
            >
              <div className="flex flex-wrap justify-between items-start gap-2">
                <div>
                  <h3 className="font-semibold">{booking.serviceType || booking.serviceNeeded}</h3>
                  {booking.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{booking.description}</p>
                  )}
                </div>
                <Badge 
                  variant={booking.status === "completed" ? "default" : "secondary"} 
                  data-testid={`badge-booking-status-${booking.id}`}
                >
                  {booking.status?.charAt(0).toUpperCase() + booking.status?.slice(1) || "Pending"}
                </Badge>
              </div>

              <div className="space-y-1 text-sm">
                {booking.vehicle && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Wrench className="h-4 w-4" />
                    <span>{booking.vehicle.year} {booking.vehicle.make} {booking.vehicle.model}</span>
                  </div>
                )}
                {booking.user && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span>{booking.user.firstName || "Customer"} {booking.user.lastName || ""}</span>
                  </div>
                )}
                {(booking.requestedDate || booking.preferredDate) && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(booking.requestedDate || booking.preferredDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>

              {booking.status === "pending" && (
                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    data-testid={`button-contact-booking-${booking.id}`}
                  >
                    Contact Owner
                  </Button>
                  <Button 
                    size="sm" 
                    className="flex-1" 
                    onClick={() => acceptBookingMutation.mutate(booking.id)}
                    disabled={acceptBookingMutation.isPending}
                    data-testid={`button-accept-booking-${booking.id}`}
                  >
                    {acceptBookingMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      "Accept Booking"
                    )}
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {mechanic.subscriptionTier === "free" && (
        <Card className="p-6 bg-primary/5 border-primary/20 space-y-4">
          <div>
            <h3 className="font-bold mb-1">Upgrade to Pro or Premium</h3>
            <p className="text-sm text-muted-foreground">
              Get instant SMS notifications, featured placement, and unlimited service categories
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              onClick={() => navigate("/mechanics/subscription?tier=pro&mechanicId=" + mechanic.id)}
              data-testid="button-upgrade-pro-from-leads"
            >
              Pro - $29/mo
            </Button>
            <Button
              onClick={() => navigate("/mechanics/subscription?tier=premium&mechanicId=" + mechanic.id)}
              data-testid="button-upgrade-premium-from-leads"
            >
              Premium - $79/mo
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
