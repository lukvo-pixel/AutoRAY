import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Check, Loader2, AlertCircle, Zap, Calculator, Search, MessageSquare, Wrench, X, Trash2, Calendar, CheckCircle2, MapPin, Activity, Users, Star, Clock } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import MechanicCreateListing from "@/pages/mechanic-create-listing";
import { useMechanicContext } from "@/contexts/mechanic-context";
import type { Mechanics } from "@shared/schema";

const SUBSCRIPTION_TIERS = {
  free: {
    name: "Free",
    price: "$0",
    period: "/month",
    features: ["Unlimited listings", "1 service category", "Basic profile"],
  },
  pro: {
    name: "Pro",
    price: "$29",
    period: "/month",
    features: ["5 service categories", "Featured placement", "Lead notifications", "Analytics"],
  },
  premium: {
    name: "Premium",
    price: "$79",
    period: "/month",
    features: ["Unlimited categories", "Premium badge", "Priority support", "Team accounts"],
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

  const { data: myListingData, refetch, isFetching, isLoading } = useQuery<{ hasMechanic: boolean; mechanic: Mechanics | null }>({
    queryKey: ["/api/mechanic/my-listing"],
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const mechanic = myListingData?.mechanic ? (myListingData.mechanic as Mechanics) : undefined;

  const { data: bookingsData, isLoading: bookingsIsLoading } = useQuery({
    queryKey: ["/api/mechanics/bookings"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/mechanics/bookings");
      return await response.json();
    },
    staleTime: 0,
    gcTime: 0,
  });

  const { data: dashboardStats } = useQuery({
    queryKey: ["/api/mechanic/dashboard-stats"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/mechanic/dashboard-stats");
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  const bookings = useMemo(() => {
    if (Array.isArray(bookingsData)) return bookingsData;
    return [];
  }, [bookingsData]);

  const upcomingBooking = useMemo(() => {
    const pending = bookings.filter((b: any) => b.status === "pending" || b.status === "accepted");
    return pending.length > 0 ? pending[0] : null;
  }, [bookings]);

  const handleListingCreated = async () => {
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
        description: "Your shop listing has been removed.",
      });
      refetch();
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/my-listing"] });
      refreshMechanicState();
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
      toast({ title: "Subscription updated", description: "" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: string; status: string }) => {
      const response = await apiRequest("PATCH", `/api/bookings/${bookingId}/status`, { status });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mechanics/bookings"] });
    },
  });

  if (!mechanic) {
    return (
      <>
        <div className="p-6 max-w-7xl mx-auto">
          <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900 dark:text-amber-100">Complete Your Mechanic Setup</h3>
              <p className="text-sm text-amber-800 dark:text-amber-200 mt-1">
                Create your shop profile to unlock all mechanic tools and start receiving bookings.
              </p>
            </div>
          </div>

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
                  Set up your shop profile and start receiving bookings.
                </p>
              </div>
              <Button size="lg" onClick={() => setShowWizard(true)} data-testid="button-create-first-listing" className="h-12 px-8 text-base">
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

  const handleUpgrade = (tier: string) => {
    setUpgradingTo(tier);
    upgradeMutation.mutate(tier);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* SHOP HEADER */}
      <Card className="p-6 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/20">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold">{mechanic.businessName}</h1>
              {mechanic.isVerified && <Badge className="bg-green-500/20 text-green-400">✓ Verified</Badge>}
            </div>
            <div className="flex items-center gap-4 flex-wrap text-sm">
              {(mechanic.city || mechanic.state) && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {mechanic.city && mechanic.state ? `${mechanic.city}, ${mechanic.state}` : mechanic.city || mechanic.state}
                </div>
              )}
              {mechanic.rating && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  {parseFloat(mechanic.rating || "4.8").toFixed(1)}
                </div>
              )}
              <Badge variant="outline">{currentTier.charAt(0).toUpperCase() + currentTier.slice(1)}</Badge>
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => navigate(`/mechanic/${mechanic.id}`)} data-testid="button-view-profile">
              View Profile
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate(`/mechanic/edit/${mechanic.id}`)} data-testid="button-edit-listing">
              Edit Shop
            </Button>
          </div>
        </div>
      </Card>

      {/* QUICK METRICS - 5 CARDS IN ROW */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {/* Jobs Today */}
        <Card className="p-4 bg-blue-500/5 border-blue-500/10">
          <p className="text-xs text-muted-foreground mb-1">Jobs Today</p>
          <p className="text-2xl font-bold">{dashboardStats?.bookings?.today || 0}</p>
        </Card>

        {/* Upcoming Bookings */}
        <Card className="p-4 bg-cyan-500/5 border-cyan-500/10">
          <p className="text-xs text-muted-foreground mb-1">Upcoming Bookings</p>
          <p className="text-2xl font-bold">{bookings.filter((b: any) => b.status === "pending" || b.status === "accepted").length}</p>
        </Card>

        {/* New Messages */}
        <Card className="p-4 bg-purple-500/5 border-purple-500/10">
          <p className="text-xs text-muted-foreground mb-1">New Messages</p>
          <p className="text-2xl font-bold">{dashboardStats?.messages?.unread || 0}</p>
        </Card>

        {/* Repeat Customers % */}
        <Card className="p-4 bg-green-500/5 border-green-500/10">
          <p className="text-xs text-muted-foreground mb-1">Repeat Customers %</p>
          <p className="text-2xl font-bold">{dashboardStats?.repeatCustomerRate?.toFixed(0) || 0}%</p>
        </Card>

        {/* Total Revenue (This Month) */}
        <Card className="p-4 bg-amber-500/5 border-amber-500/10">
          <p className="text-xs text-muted-foreground mb-1">Revenue (Month)</p>
          <p className="text-2xl font-bold">${dashboardStats?.revenue?.thisMonth || 0}</p>
        </Card>
      </div>

      {/* UPCOMING BOOKING - LARGE CARD */}
      {upcomingBooking ? (
        <Card className="p-6 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-blue-500/20">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-cyan-500" />
            Next Booking
          </h3>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Customer</p>
                <p className="font-semibold">{upcomingBooking.user?.firstName} {upcomingBooking.user?.lastName}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Service</p>
                <p className="font-semibold">{upcomingBooking.serviceNeeded}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Vehicle</p>
                <p className="font-semibold">{upcomingBooking.vehicle?.year} {upcomingBooking.vehicle?.make} {upcomingBooking.vehicle?.model}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Date & Time</p>
                <p className="font-semibold">{upcomingBooking.preferredDate ? format(new Date(upcomingBooking.preferredDate), "MMM d, h:mm a") : "TBD"}</p>
              </div>
            </div>
            <Button className="w-full" onClick={() => navigate("/mechanic/bookings")} variant="outline">
              View All {bookings.length} Bookings
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="p-6 text-center text-muted-foreground">
          <p className="mb-3">No upcoming bookings</p>
          <Button variant="outline" size="sm" onClick={() => navigate("/mechanic/bookings")}>
            Book a Job
          </Button>
        </Card>
      )}

      {/* ACTIVE JOBS */}
      {bookings.filter((b: any) => b.status === "accepted").length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Active Jobs</h3>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {bookings.filter((b: any) => b.status === "accepted").slice(0, 5).map((job: any) => (
              <Card key={job.id} className="p-4 flex-shrink-0 min-w-[250px]">
                <p className="text-xs text-muted-foreground mb-1">Vehicle</p>
                <p className="font-semibold text-sm">{job.vehicle?.year} {job.vehicle?.make} {job.vehicle?.model}</p>
                <p className="text-xs text-muted-foreground mt-2">{job.serviceNeeded}</p>
                <p className="text-xs text-muted-foreground mt-1">ETA: {job.preferredDate ? format(new Date(job.preferredDate), "h:mm a") : "TBD"}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* SERVICE SHORTCUT BUTTONS */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        <Button size="sm" variant="outline" className="text-xs h-auto py-2">
          + Create Quote
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-auto py-2">
          + Create Invoice
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-auto py-2">
          + Add Service
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-auto py-2" onClick={() => navigate("/mechanic/messages")}>
          Customer Inbox
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-auto py-2">
          + Upload Photos
        </Button>
      </div>

      {/* SERVICE PERFORMANCE - 2 CARDS */}
      {dashboardStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Card className="p-4 bg-blue-500/5 border-blue-500/10">
            <p className="text-xs text-muted-foreground mb-2">Top Service This Month</p>
            <p className="text-xl font-bold">{dashboardStats.topService || "No data"}</p>
          </Card>
          <Card className="p-4 bg-green-500/5 border-green-500/10">
            <p className="text-xs text-muted-foreground mb-2">Avg Job Time</p>
            <p className="text-xl font-bold">{dashboardStats.avgJobTime || "—"}</p>
          </Card>
        </div>
      )}

      {/* AI MECHANIC TOOLS - 4 BUTTONS ROW */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">AI Mechanic Tools</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Card className="p-4 hover-elevate cursor-pointer" onClick={() => navigate("/mechanic/ai-tools/quote-generator")} data-testid="card-ai-quote-generator">
            <div className="flex items-center gap-3">
              <Zap className="h-5 w-5 text-cyan-400" />
              <div>
                <p className="text-sm font-semibold">AI Diagnostics</p>
              </div>
            </div>
          </Card>
          <Card className="p-4 hover-elevate cursor-pointer" onClick={() => navigate("/mechanic/ai-tools/quote-generator")} data-testid="card-ai-quote">
            <div className="flex items-center gap-3">
              <Calculator className="h-5 w-5 text-cyan-400" />
              <div>
                <p className="text-sm font-semibold">Quote Generator</p>
              </div>
            </div>
          </Card>
          <Card className="p-4 hover-elevate cursor-pointer" onClick={() => navigate("/mechanic/ai-tools/parts-finder")} data-testid="card-ai-parts">
            <div className="flex items-center gap-3">
              <Search className="h-5 w-5 text-cyan-400" />
              <div>
                <p className="text-sm font-semibold">Parts Finder</p>
              </div>
            </div>
          </Card>
          <Card className="p-4 hover-elevate cursor-pointer" onClick={() => navigate("/mechanic/ai-tools/auto-reply")} data-testid="card-ai-recommendations">
            <div className="flex items-center gap-3">
              <Zap className="h-5 w-5 text-cyan-400" />
              <div>
                <p className="text-sm font-semibold">Recommendations</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* SUBSCRIPTION / MEMBERSHIP */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Membership</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(Object.entries(SUBSCRIPTION_TIERS) as [string, any][]).map(([tierKey, tier]) => {
            const isCurrentTier = currentTier === tierKey;
            return (
              <Card
                key={tierKey}
                className={`p-4 space-y-3 ${isCurrentTier ? "ring-2 ring-primary" : ""}`}
                data-testid={`card-plan-${tierKey}`}
              >
                <div>
                  <h4 className="font-bold text-sm">{tier.name}</h4>
                  <p className="text-xl font-bold mt-1">
                    {tier.price}
                    <span className="text-xs text-muted-foreground ml-1">{tier.period}</span>
                  </p>
                </div>
                <div className="space-y-1 flex-1">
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
                  {upgradingTo === tierKey ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : isCurrentTier ? (
                    "Current Plan"
                  ) : (
                    "Upgrade"
                  )}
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
              Are you sure you want to delete this shop? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)} data-testid="button-cancel-delete">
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
