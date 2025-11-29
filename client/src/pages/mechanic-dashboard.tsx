import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Check, Loader2, AlertCircle, Zap, Calculator, Search, MessageSquare, Wrench, X, Trash2, Calendar, CheckCircle2, MapPin, Activity, Users, Eye, MessageCircle } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import MechanicCreateListing from "@/pages/mechanic-create-listing";
import { useMechanicContext } from "@/contexts/mechanic-context";
import { MechanicStatsGrid } from "@/components/mechanic-stats-grid";
import { MechanicQuickActions } from "@/components/mechanic-quick-actions";
import { MechanicAnalytics } from "@/components/mechanic-analytics";
import { MechanicActiveJobs } from "@/components/mechanic-active-jobs";
import { MechanicLeadsFeed } from "@/components/mechanic-leads-feed";
import MechanicAIPanel from "@/components/mechanic/mechanic-ai-panel";
import { MechanicAnalyticsCard } from "@/components/mechanic-analytics-card";
import { MechanicRevenueSnapshot } from "@/components/mechanic-revenue-snapshot";
import { MechanicTrustBadges } from "@/components/mechanic-trust-badges";
import { MechanicDiagnosticSnapshot } from "@/components/mechanic-diagnostic-snapshot";
import type { Mechanics } from "@shared/schema";

const SUBSCRIPTION_TIERS = {
  free: {
    name: "Free",
    price: "$0",
    period: "/month",
    description: "Great for getting started",
    features: [
      "Unlimited listings",
      "1 service category",
      "Basic profile",
      "No featured placement",
    ],
  },
  pro: {
    name: "Pro",
    price: "$29",
    period: "/month",
    description: "Perfect for growing shops",
    features: [
      "Everything in Free +",
      "Up to 5 service categories",
      "Featured placement",
      "Lead notifications",
      "Priority messaging",
      "Analytics dashboard",
    ],
  },
  premium: {
    name: "Premium",
    price: "$79",
    period: "/month",
    description: "For established businesses",
    features: [
      "Everything in Pro +",
      "Unlimited service categories",
      "Premium badge",
      "Priority support",
      "Custom branding",
      "Advanced analytics",
      "Team accounts",
    ],
  },
};

export default function MechanicDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { refreshMechanicState } = useMechanicContext();
  const [upgradingTo, setUpgradingTo] = useState<string | null>(null);
  const [showWizard, setShowWizard] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const queryClient = useQueryClient();

  // Fetch real dashboard stats from backend
  const { data: dashboardStats } = useQuery({
    queryKey: ["/api/mechanic/dashboard-stats"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/mechanic/dashboard-stats");
      return res.json();
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Fetch real vehicle issues from backend
  const { data: vehicleIssues } = useQuery({
    queryKey: ["/api/mechanic/vehicle-issues-today"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/mechanic/vehicle-issues-today");
      return res.json();
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const { data: myListingData, refetch, isFetching, isLoading } = useQuery<{ hasMechanic: boolean; mechanic: Mechanics | null }>({
    queryKey: ["/api/mechanic/my-listing"],
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    gcTime: 10 * 60 * 1000,
  });

  const mechanic = myListingData?.mechanic ? (myListingData.mechanic as Mechanics) : undefined;

  // Fetch bookings for this mechanic
  const { data: bookingsData, isLoading: bookingsIsLoading } = useQuery({
    queryKey: ["/api/mechanics/bookings"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/mechanics/bookings");
      return await response.json();
    },
    staleTime: 0,
    gcTime: 0,
  });

  const bookings = useMemo(() => {
    if (Array.isArray(bookingsData)) return bookingsData;
    return [];
  }, [bookingsData]);

  // Handle successful listing creation
  const handleListingCreated = async () => {
    // Wait for refetch to complete before closing dialog
    await refetch();
    setShowWizard(false);
  };

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", `/api/mechanics/${mechanic?.id}`);
      return response.json();
    },
    onSuccess: () => {
      setShowDeleteConfirm(false);
      toast({
        title: "Shop deleted",
        description: "Your shop listing has been removed from the marketplace.",
      });
      refetch();
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/my-listing"] });
      refreshMechanicState();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete listing",
        variant: "destructive",
      });
    },
  });

  const upgradeMutation = useMutation({
    mutationFn: async (tier: string) => {
      const response = await apiRequest("POST", `/api/mechanics/${mechanic?.id}/subscription`, { subscriptionTier: tier });
      return response.json();
    },
    onSuccess: () => {
      refetch();
      setUpgradingTo(null);
    },
  });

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

  const upcomingBooking = useMemo(() => {
    const pending = bookings.filter((b: any) => b.status === "pending" || b.status === "accepted");
    return pending.length > 0 ? pending[0] : null;
  }, [bookings]);

  const handleUpgrade = (tier: string) => {
    setUpgradingTo(tier);
    upgradeMutation.mutate(tier);
  };

  // Show setup screen if user doesn't have a mechanic profile
  if (!mechanic) {
    return (
      <>
        <div className="p-6 max-w-7xl mx-auto">
          {/* Setup Banner */}
          <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900 dark:text-amber-100">Complete Your Mechanic Setup</h3>
              <p className="text-sm text-amber-800 dark:text-amber-200 mt-1">
                Create your shop profile to unlock all mechanic tools and start receiving bookings from customers.
              </p>
            </div>
          </div>

          {/* Main Setup Card */}
          <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
            <Card className="p-12 bg-gradient-to-br from-primary/10 via-purple-500/5 to-transparent border-primary/20 text-center space-y-6 max-w-md">
              <div className="flex justify-center">
                <div className="p-4 bg-primary/10 rounded-full">
                  <Wrench className="h-16 w-16 text-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold">Create Your Shop</h2>
                <p className="text-muted-foreground text-lg">
                  Set up your shop profile, showcase your services, and start receiving bookings from customers.
                </p>
              </div>
              <Button size="lg" id="createShopButton" onClick={() => setShowWizard(true)} data-testid="button-create-first-listing" className="h-12 px-8 text-base">
                + Create Your Shop
              </Button>
            </Card>
          </div>

          <Dialog open={showWizard} onOpenChange={setShowWizard}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
              <button
                onClick={() => setShowWizard(false)}
                className="absolute right-4 top-4 z-50 text-muted-foreground hover:text-foreground"
                data-testid="button-close-wizard"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="p-6">
                <MechanicCreateListing onCreated={handleListingCreated} />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </>
    );
  }

  const currentTier = mechanic.subscriptionTier || "free";
  const isExpired = mechanic.subscriptionExpiresAt
    ? new Date(mechanic.subscriptionExpiresAt) < new Date()
    : false;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Mechanic Dashboard</h1>
        <p className="text-muted-foreground">Manage your shop and grow your business</p>
      </div>

      {/* Your Shop - Full Width Card */}
      <Card className="p-6 space-y-2 border-primary/20">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-1">{mechanic.businessName}</h2>
            <div className="flex items-center gap-3 mt-3 flex-wrap">
              <Badge
                className="text-lg px-3 py-1"
                variant={
                  currentTier === "premium"
                    ? "default"
                    : currentTier === "pro"
                      ? "secondary"
                      : "outline"
                }
                data-testid="badge-current-tier"
              >
                {currentTier.charAt(0).toUpperCase() + currentTier.slice(1)}
              </Badge>
              {(mechanic.city || mechanic.state) && (
                <span className="text-sm text-muted-foreground">
                  📍 {mechanic.city && mechanic.state ? `${mechanic.city}, ${mechanic.state}` : mechanic.city || mechanic.state}
                </span>
              )}
            </div>
            <div className="mt-3">
              <MechanicTrustBadges 
                isVerified={true}
                rating={parseFloat(mechanic.rating || "4.8")}
                responseTime="24h"
                topRating={true}
                customerSatisfaction={96}
              />
            </div>
          </div>
        </div>

        {mechanic.description && (
          <div className="bg-primary/5 p-4 rounded-lg">
            <p className="text-muted-foreground text-sm">{mechanic.description}</p>
          </div>
        )}

        {isExpired && currentTier !== "free" && (
          <div className="bg-destructive/10 border border-destructive/20 rounded p-3 text-sm text-destructive">
            Your subscription has expired. Renew to keep your benefits active.
          </div>
        )}

        {mechanic.subscriptionExpiresAt && currentTier !== "free" && !isExpired && (
          <div className="text-sm text-muted-foreground">
            Renews on {new Date(mechanic.subscriptionExpiresAt).toLocaleDateString()}
          </div>
        )}

        {dashboardStats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 py-4">
            <MechanicAnalyticsCard 
              label="Services" 
              value={dashboardStats.services.total} 
              percentChange={Math.round(dashboardStats.services.deltaPercent)}
              icon={<Wrench className="h-5 w-5" />}
              color="blue"
            />
            <MechanicAnalyticsCard 
              label="Leads" 
              value={dashboardStats.leads.total} 
              percentChange={Math.round(dashboardStats.leads.deltaPercent)}
              icon={<Users className="h-5 w-5" />}
              color="green"
            />
            <MechanicAnalyticsCard 
              label="Bookings" 
              value={dashboardStats.bookings.total} 
              percentChange={Math.round(dashboardStats.bookings.deltaPercent)}
              icon={<Calendar className="h-5 w-5" />}
              color="orange"
            />
            <MechanicAnalyticsCard 
              label="Views" 
              value={dashboardStats.views.total} 
              percentChange={Math.round(dashboardStats.views.deltaPercent)}
              icon={<Eye className="h-5 w-5" />}
              color="blue"
            />
            <MechanicAnalyticsCard 
              label="Messages" 
              value={dashboardStats.messages.total} 
              percentChange={Math.round(dashboardStats.messages.deltaPercent)}
              icon={<MessageCircle className="h-5 w-5" />}
              color="green"
            />
          </div>
        )}

        <div className="flex gap-2 pt-2 justify-center flex-wrap">
          <Button
            variant="outline"
            onClick={() => navigate(`/mechanic/${mechanic.id}`)}
            data-testid="button-view-profile"
            size="sm"
          >
            View Profile
          </Button>
          <Button 
            variant="outline" 
            onClick={() => navigate(`/mechanic/edit/${mechanic.id}`)}
            data-testid="button-edit-listing"
            size="sm"
          >
            Edit
          </Button>
          <Button
            variant="destructive"
            onClick={() => setShowDeleteConfirm(true)}
            data-testid="button-delete-listing"
            size="sm"
          >
            Delete
          </Button>
        </div>
      </Card>

      {/* Bookings Preview Widget */}
      {bookings.length > 0 && (
        <Card className="p-6 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 border-cyan-500/30">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-cyan-500" />
                Next Appointment
              </h3>
              {upcomingBooking ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">{upcomingBooking.serviceNeeded}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {upcomingBooking.user?.firstName} {upcomingBooking.user?.lastName}
                      </p>
                    </div>
                    <Badge className={getStatusColor(upcomingBooking.status)}>
                      {upcomingBooking.status.charAt(0).toUpperCase() + upcomingBooking.status.slice(1)}
                    </Badge>
                  </div>
                  {upcomingBooking.preferredDate && (
                    <p className="text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3 inline mr-2" />
                      {format(new Date(upcomingBooking.preferredDate), "MMM d, yyyy h:mm a")}
                    </p>
                  )}
                  {upcomingBooking.vehicle && (
                    <p className="text-sm text-muted-foreground">
                      <Wrench className="h-3 w-3 inline mr-2" />
                      {upcomingBooking.vehicle.year} {upcomingBooking.vehicle.make} {upcomingBooking.vehicle.model}
                    </p>
                  )}
                  <Button
                    size="sm"
                    onClick={() => navigate("/mechanic/bookings")}
                    variant="outline"
                    className="w-full mt-2"
                  >
                    View All Bookings ({bookings.length})
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No upcoming appointments</p>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Pending Bookings Quick List */}
      {!bookingsIsLoading && bookings.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Bookings</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {bookings.slice(0, 3).map((booking: any) => (
              <div
                key={booking.id}
                className="p-4 bg-muted/30 rounded-lg border border-muted/50 flex items-start justify-between gap-3"
                data-testid={`card-dashboard-booking-${booking.id}`}
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{booking.serviceNeeded}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {booking.user?.firstName} {booking.user?.lastName}
                  </p>
                  {booking.preferredDate && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(booking.preferredDate), "MMM d, h:mm a")}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor(booking.status)} variant="outline">
                    {booking.status}
                  </Badge>
                  {booking.status === "pending" && (
                    <Button
                      size="sm"
                      onClick={() => updateStatusMutation.mutate({ bookingId: booking.id, status: "accepted" })}
                      disabled={updateStatusMutation.isPending}
                      className="px-2"
                    >
                      {updateStatusMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {bookings.length > 3 && (
            <Button
              variant="outline"
              className="w-full mt-4"
              onClick={() => navigate("/mechanic/bookings")}
              data-testid="button-view-all-bookings"
            >
              View All {bookings.length} Bookings
            </Button>
          )}
        </Card>
      )}

      {/* EvoSync AI Panel */}
      <MechanicAIPanel mechanic={mechanic} />

      {/* Comprehensive Business Intelligence Metrics */}
      {dashboardStats && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Business Intelligence</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Top Service */}
            <div className="p-4 rounded-lg bg-gradient-to-br from-blue-500/5 to-cyan-500/5 border border-blue-500/10 hover-elevate">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Top Service</p>
                  <p className="text-xl font-bold mt-2 line-clamp-2">
                    {dashboardStats.topService || "No bookings"}
                  </p>
                </div>
                <Wrench className="h-5 w-5 text-blue-400/60 flex-shrink-0" />
              </div>
            </div>

            {/* Repeat Customer Rate */}
            <div className="p-4 rounded-lg bg-gradient-to-br from-green-500/5 to-emerald-500/5 border border-green-500/10 hover-elevate">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Repeat Rate</p>
                  <p className="text-xl font-bold mt-2">
                    {dashboardStats.repeatCustomerRate.toFixed(1)}%
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {dashboardStats.totalUniqueCustomers} customers
                  </p>
                </div>
                <Users className="h-5 w-5 text-green-400/60 flex-shrink-0" />
              </div>
            </div>

            {/* Anomalies Total */}
            <div className="p-4 rounded-lg bg-gradient-to-br from-red-500/5 to-orange-500/5 border border-red-500/10 hover-elevate">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Issues Today</p>
                  <p className="text-xl font-bold mt-2">
                    {dashboardStats.anomaliesToday.total}
                  </p>
                  <div className="flex gap-1 mt-1 text-xs flex-wrap">
                    {dashboardStats.anomaliesToday.brake > 0 && (
                      <Badge variant="outline" className="text-red-400">Brake: {dashboardStats.anomaliesToday.brake}</Badge>
                    )}
                    {dashboardStats.anomaliesToday.coolant > 0 && (
                      <Badge variant="outline" className="text-blue-400">Coolant: {dashboardStats.anomaliesToday.coolant}</Badge>
                    )}
                  </div>
                </div>
                <AlertTriangle className="h-5 w-5 text-red-400/60 flex-shrink-0" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Diagnostic Snapshot */}
      {vehicleIssues && vehicleIssues.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">AI Insights</h3>
          <MechanicDiagnosticSnapshot issues={vehicleIssues} />
        </div>
      )}

      {/* Business Overview Grid */}
      <MechanicStatsGrid mechanic={mechanic} messageCount={mechanic.messagesReceived || 0} />

      {/* Quick Actions */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <MechanicQuickActions
          onEditShop={() => navigate(`/mechanic/edit/${mechanic.id}`)}
          onAddService={() => navigate(`/mechanic/edit/${mechanic.id}`)}
        />
      </div>

      {/* Service Performance Analytics */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-white mb-4">Service Performance</h3>
        <MechanicAnalytics />
      </div>

      {/* Active Jobs */}
      <MechanicActiveJobs jobs={[]} />

      {/* Incoming Leads */}
      <MechanicLeadsFeed leads={[]} />

      {/* EvoSync AI Tools - 2x2 Grid */}
      <div className="space-y-3 mt-8">
        <h3 className="text-xl font-bold">EvoSync AI Tools</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-4 space-y-3 hover-elevate cursor-pointer" onClick={() => navigate("/mechanic/ai-tools/quote-generator")} data-testid="card-ai-quote-generator">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">AI Quote Generator</h4>
              <p className="text-xs text-muted-foreground">Generate professional quotes</p>
            </div>
          </Card>
          <Card className="p-4 space-y-3 hover-elevate cursor-pointer" onClick={() => navigate("/mechanic/ai-tools/cost-estimator")} data-testid="card-ai-cost-estimator">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Calculator className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">Repair Cost Estimator</h4>
              <p className="text-xs text-muted-foreground">Intelligent cost estimation</p>
            </div>
          </Card>
          <Card className="p-4 space-y-3 hover-elevate cursor-pointer" onClick={() => navigate("/mechanic/ai-tools/parts-finder")} data-testid="card-ai-parts-finder">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Search className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">AI Parts Finder</h4>
              <p className="text-xs text-muted-foreground">Find parts automatically</p>
            </div>
          </Card>
          <Card className="p-4 space-y-3 hover-elevate cursor-pointer" onClick={() => navigate("/mechanic/ai-tools/auto-reply")} data-testid="card-ai-auto-reply">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <MessageSquare className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">Auto-Reply System</h4>
              <p className="text-xs text-muted-foreground">AI-powered responses</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Subscription Plans - At Bottom */}
      <div className="space-y-3">
        <h3 className="text-xl font-bold">Upgrade Your Subscription</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(Object.entries(SUBSCRIPTION_TIERS) as [string, any][]).map(([tierKey, tier]) => {
            const isCurrentTier = currentTier === tierKey;

            return (
              <Card
                key={tierKey}
                className={`p-5 space-y-4 ${
                  isCurrentTier ? "ring-2 ring-primary" : ""
                }`}
                data-testid={`card-plan-${tierKey}`}
              >
                <div>
                  <h4 className="text-lg font-bold">{tier.name}</h4>
                  <p className="text-xs text-muted-foreground mt-1">{tier.description}</p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold">{tier.price}</span>
                    <span className="text-xs text-muted-foreground">{tier.period}</span>
                  </div>
                </div>

                <div className="space-y-1.5 flex-1">
                  {tier.features.map((feature: string, i: number) => (
                    <div key={i} className="flex items-start gap-2 text-xs">
                      <Check className="h-3 w-3 text-primary mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  className="w-full"
                  variant={isCurrentTier ? "outline" : "default"}
                  disabled={isCurrentTier || upgradingTo === tierKey}
                  onClick={() => handleUpgrade(tierKey)}
                  data-testid={`button-${tierKey}-plan`}
                  size="sm"
                >
                  {upgradingTo === tierKey && (
                    <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                  )}
                  {isCurrentTier ? "Current Plan" : tierKey === "free" ? "Downgrade" : "Upgrade Now"}
                </Button>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Shop Listing</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this shop listing? This action cannot be undone and your shop will no longer be visible to customers.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(false)}
              data-testid="button-cancel-delete"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
