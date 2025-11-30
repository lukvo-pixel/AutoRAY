import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Check, Loader2, AlertCircle, Zap, Calculator, Search, MessageSquare, Wrench, X, MapPin, Star, PieChart, BarChart3, MessageCircle, Clock, DollarSign } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import MechanicCreateListing from "@/pages/mechanic-create-listing";
import { useMechanicContext } from "@/contexts/mechanic-context";
import { PieChart as PieChartComponent, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import type { Mechanics } from "@shared/schema";

export default function MechanicDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { refreshMechanicState } = useMechanicContext();
  const [showWizard, setShowWizard] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [chartType, setChartType] = useState<"pie" | "bar">("pie");
  const queryClient = useQueryClient();

  // Fetch mechanic listing
  const { data: myListingData, refetch } = useQuery<{ hasMechanic: boolean; mechanic: Mechanics | null }>({
    queryKey: ["/api/mechanic/my-listing"],
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const mechanic = myListingData?.mechanic ? (myListingData.mechanic as Mechanics) : undefined;

  // Fetch bookings
  const { data: bookingsData } = useQuery({
    queryKey: ["/api/mechanics/bookings"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/mechanics/bookings");
      return await response.json();
    },
    staleTime: 0,
    gcTime: 0,
  });

  // Fetch dashboard stats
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
      toast({ title: "Shop deleted", description: "Your shop listing has been removed." });
      refetch();
      queryClient.invalidateQueries({ queryKey: ["/api/mechanic/my-listing"] });
      refreshMechanicState();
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

  // If no mechanic profile, show setup screen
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
                <p className="text-muted-foreground text-lg">Set up your shop profile and start receiving bookings.</p>
              </div>
              <Button size="lg" onClick={() => setShowWizard(true)} data-testid="button-create-first-listing" className="h-12 px-8 text-base">
                + Create Your Shop
              </Button>
            </Card>
          </div>

          <Dialog open={showWizard} onOpenChange={setShowWizard}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
              <button onClick={() => setShowWizard(false)} className="absolute right-4 top-4 z-50 text-muted-foreground hover:text-foreground" data-testid="button-close-wizard">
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

  // Calculate customer activity data
  const activityData = [
    { name: "Phone Calls", value: dashboardStats?.phoneCallsPercent || 35 },
    { name: "Online Requests", value: dashboardStats?.onlineRequestsPercent || 40 },
    { name: "Confirmed", value: dashboardStats?.confirmedPercent || 15 },
    { name: "Repeat Customers", value: dashboardStats?.repeatPercent || 10 },
  ];

  const COLORS = ["#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];

  // Filter active jobs for table
  const activeJobs = bookings.filter((b: any) => b.status === "accepted" || b.status === "pending");

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* SHOP HEADER */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold">{mechanic.businessName}</h1>
            {mechanic.isVerified && <Badge className="bg-green-500/20 text-green-400">✓ Verified</Badge>}
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
            {(mechanic.city || mechanic.state) && (
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {mechanic.city && mechanic.state ? `${mechanic.city}, ${mechanic.state}` : mechanic.city || mechanic.state}
              </div>
            )}
            {mechanic.rating && (
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                {parseFloat(mechanic.rating || "4.8").toFixed(1)}
              </div>
            )}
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

      {/* ROW 1 — 4 STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Messages Requiring Response */}
        <Card className="p-5 bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium mb-2">MESSAGES</p>
              <p className="text-3xl font-bold">{dashboardStats?.messagesRequiringResponse || 0}</p>
              <p className="text-xs text-muted-foreground mt-1">Requiring response</p>
            </div>
            <MessageCircle className="h-5 w-5 text-blue-400/60" />
          </div>
        </Card>

        {/* Bookings Needing Confirmation */}
        <Card className="p-5 bg-gradient-to-br from-cyan-500/10 to-cyan-500/5 border-cyan-500/20">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium mb-2">BOOKINGS</p>
              <p className="text-3xl font-bold">{bookings.filter((b: any) => b.status === "pending").length}</p>
              <p className="text-xs text-muted-foreground mt-1">Needing confirmation</p>
            </div>
            <Clock className="h-5 w-5 text-cyan-400/60" />
          </div>
        </Card>

        {/* Vehicles in Service Today */}
        <Card className="p-5 bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium mb-2">IN SERVICE</p>
              <p className="text-3xl font-bold">{bookings.filter((b: any) => b.status === "accepted").length}</p>
              <p className="text-xs text-muted-foreground mt-1">Vehicles today</p>
            </div>
            <Wrench className="h-5 w-5 text-purple-400/60" />
          </div>
        </Card>

        {/* Revenue This Month */}
        <Card className="p-5 bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/20">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium mb-2">REVENUE</p>
              <p className="text-3xl font-bold">${dashboardStats?.revenue?.thisMonth || 0}</p>
              <p className="text-xs text-muted-foreground mt-1">This month</p>
            </div>
            <DollarSign className="h-5 w-5 text-amber-400/60" />
          </div>
        </Card>
      </div>

      {/* ROW 2 — ANALYTICS / CUSTOMER ACTIVITY CARD */}
      <Card className="p-6 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Customer Activity (Last 30 Days)</h3>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={chartType === "pie" ? "default" : "outline"}
                onClick={() => setChartType("pie")}
                className="h-8 w-8 p-0"
              >
                <PieChart className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant={chartType === "bar" ? "default" : "outline"}
                onClick={() => setChartType("bar")}
                className="h-8 w-8 p-0"
              >
                <BarChart3 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {chartType === "pie" ? (
            <div className="flex justify-center h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChartComponent>
                  <Pie data={activityData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value">
                    {activityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChartComponent>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              {activityData.map((item, idx) => (
                <div key={idx} className="text-center p-3 bg-slate-900/40 rounded-lg border border-slate-700/30">
                  <p className="text-2xl font-bold text-cyan-400">{item.value}%</p>
                  <p className="text-xs text-muted-foreground mt-1">{item.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* ROW 3 — 5 QUICK ACTION BUTTONS */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        <Button size="sm" variant="outline" className="text-xs h-9">
          + Create Quote
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-9">
          + Create Invoice
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-9">
          + Add Service
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-9" onClick={() => navigate("/mechanic/messages")}>
          Customer Inbox
        </Button>
        <Button size="sm" variant="outline" className="text-xs h-9">
          + Upload Photos
        </Button>
      </div>

      {/* ROW 4 — 3 AI TOOLS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5 hover-elevate cursor-pointer bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20" onClick={() => navigate("/mechanic/ai-tools/quote-generator")} data-testid="card-ai-diagnostics">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Zap className="h-4 w-4 text-blue-400" />
            </div>
            <h4 className="font-semibold text-sm">AI Diagnostics</h4>
          </div>
          <p className="text-xs text-muted-foreground">Analyze vehicle issues</p>
        </Card>

        <Card className="p-5 hover-elevate cursor-pointer bg-gradient-to-br from-cyan-500/10 to-cyan-500/5 border-cyan-500/20" onClick={() => navigate("/mechanic/ai-tools/quote-generator")} data-testid="card-ai-quote-gen">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-cyan-500/20 rounded-lg">
              <Calculator className="h-4 w-4 text-cyan-400" />
            </div>
            <h4 className="font-semibold text-sm">Quote Generator</h4>
          </div>
          <p className="text-xs text-muted-foreground">Generate professional quotes</p>
        </Card>

        <Card className="p-5 hover-elevate cursor-pointer bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20" onClick={() => navigate("/mechanic/ai-tools/parts-finder")} data-testid="card-ai-parts-finder">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <Search className="h-4 w-4 text-purple-400" />
            </div>
            <h4 className="font-semibold text-sm">Parts Finder</h4>
          </div>
          <p className="text-xs text-muted-foreground">Find parts automatically</p>
        </Card>
      </div>

      {/* ROW 5 — ACTIVE VEHICLES & BOOKINGS TABLE */}
      <Card className="p-6 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40">
        <h3 className="text-lg font-semibold mb-4">Active Jobs & Bookings</h3>
        
        {activeJobs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">No active jobs at the moment</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/30">
                  <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Customer Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Vehicle</th>
                  <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Service Needed</th>
                  <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Action</th>
                </tr>
              </thead>
              <tbody>
                {activeJobs.map((booking: any) => (
                  <tr key={booking.id} className="border-b border-slate-700/20 hover:bg-slate-900/20 transition-colors">
                    <td className="py-3 px-4">{booking.user?.firstName} {booking.user?.lastName}</td>
                    <td className="py-3 px-4 text-sm">{booking.vehicle?.year} {booking.vehicle?.make} {booking.vehicle?.model}</td>
                    <td className="py-3 px-4 text-sm">{booking.serviceNeeded}</td>
                    <td className="py-3 px-4 text-sm">
                      {booking.preferredDate ? format(new Date(booking.preferredDate), "MMM d, h:mm a") : "TBD"}
                    </td>
                    <td className="py-3 px-4">
                      <Badge className={booking.status === "pending" ? "bg-yellow-500/20 text-yellow-400" : "bg-blue-500/20 text-blue-400"}>
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      {booking.status === "pending" && (
                        <Button
                          size="sm"
                          onClick={() => updateStatusMutation.mutate({ bookingId: booking.id, status: "accepted" })}
                          disabled={updateStatusMutation.isPending}
                          className="h-7 text-xs"
                        >
                          {updateStatusMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3 mr-1" />}
                          Accept
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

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
