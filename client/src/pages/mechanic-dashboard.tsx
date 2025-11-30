import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Check, Loader2, AlertCircle, Zap, Calculator, Search, MessageSquare, Wrench, X, MapPin, Star, PieChart, BarChart3, MessageCircle, Clock, DollarSign, TrendingUp } from "lucide-react";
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

  const { data: myListingData, refetch } = useQuery<{ hasMechanic: boolean; mechanic: Mechanics | null }>({
    queryKey: ["/api/mechanic/my-listing"],
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const mechanic = myListingData?.mechanic ? (myListingData.mechanic as Mechanics) : undefined;

  const { data: bookingsData } = useQuery({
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

  const activityData = [
    { name: "Phone Calls", value: dashboardStats?.phoneCallsPercent || 35 },
    { name: "Online Requests", value: dashboardStats?.onlineRequestsPercent || 40 },
    { name: "Confirmed", value: dashboardStats?.confirmedPercent || 15 },
    { name: "Repeat Customers", value: dashboardStats?.repeatPercent || 10 },
  ];

  const COLORS = ["#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];
  const activeJobs = bookings.filter((b: any) => b.status === "accepted" || b.status === "in_service");
  const incomingLeads = bookings.filter((b: any) => b.status === "pending");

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

      {/* 5 KPI TILES ROW */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        <Card className="p-4 bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/20">
          <div className="text-xs text-muted-foreground font-medium mb-2">JOBS TODAY</div>
          <div className="text-2xl font-bold">{activeJobs.length}</div>
          <p className="text-xs text-muted-foreground mt-1">Currently active</p>
        </Card>
        <Card className="p-4 bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
          <div className="text-xs text-muted-foreground font-medium mb-2">BOOKINGS</div>
          <div className="text-2xl font-bold">{incomingLeads.length}</div>
          <p className="text-xs text-muted-foreground mt-1">Pending requests</p>
        </Card>
        <Card className="p-4 bg-gradient-to-br from-cyan-500/10 to-cyan-500/5 border-cyan-500/20">
          <div className="text-xs text-muted-foreground font-medium mb-2">MESSAGES</div>
          <div className="text-2xl font-bold">{dashboardStats?.messagesRequiringResponse || 0}</div>
          <p className="text-xs text-muted-foreground mt-1">Need response</p>
        </Card>
        <Card className="p-4 bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
          <div className="text-xs text-muted-foreground font-medium mb-2">REPEAT %</div>
          <div className="text-2xl font-bold">{dashboardStats?.repeatPercent || 0}%</div>
          <p className="text-xs text-muted-foreground mt-1">Customers</p>
        </Card>
        <Card className="p-4 bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
          <div className="text-xs text-muted-foreground font-medium mb-2">REVENUE</div>
          <div className="text-2xl font-bold">${dashboardStats?.revenue?.thisMonth || 0}</div>
          <p className="text-xs text-muted-foreground mt-1">This month</p>
        </Card>
      </div>

      {/* TWO-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN: Work & Customers */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Jobs */}
          <Card className="p-6 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40">
            <h3 className="text-lg font-semibold mb-4">Active Jobs ({activeJobs.length})</h3>
            {activeJobs.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active jobs at the moment</p>
            ) : (
              <div className="space-y-2">
                {activeJobs.map((job: any) => (
                  <div key={job.id} className="p-3 bg-slate-900/30 rounded-lg border border-slate-700/20 flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{job.user?.firstName} {job.user?.lastName}</p>
                      <p className="text-xs text-muted-foreground">{job.vehicle?.year} {job.vehicle?.make}</p>
                      <p className="text-xs text-cyan-400 mt-1">{job.serviceNeeded}</p>
                    </div>
                    <div className="text-right ml-2">
                      <Badge className={job.status === "in_service" ? "bg-purple-500/20 text-purple-400" : "bg-blue-500/20 text-blue-400"} variant="outline">
                        {job.status === "in_service" ? "In Service" : "Confirmed"}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {job.preferredDate ? format(new Date(job.preferredDate), "h:mm a") : "TBD"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Incoming Leads */}
          <Card className="p-6 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40">
            <h3 className="text-lg font-semibold mb-4">Incoming Leads ({incomingLeads.length})</h3>
            {incomingLeads.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending booking requests</p>
            ) : (
              <div className="space-y-2">
                {incomingLeads.map((lead: any) => (
                  <div key={lead.id} className="p-3 bg-slate-900/30 rounded-lg border border-slate-700/20 flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{lead.user?.firstName} {lead.user?.lastName}</p>
                      <p className="text-xs text-muted-foreground">{lead.vehicle?.year} {lead.vehicle?.make}</p>
                      <p className="text-xs text-yellow-400 mt-1">{lead.serviceNeeded}</p>
                    </div>
                    <div className="text-right ml-2">
                      <Badge className="bg-yellow-500/20 text-yellow-400" variant="outline">Pending</Badge>
                      <Button size="sm" variant="ghost" className="text-xs h-7 mt-1" onClick={() => updateStatusMutation.mutate({ bookingId: lead.id, status: "accepted" })}>
                        <Check className="h-3 w-3 mr-1" />
                        Accept
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* RIGHT COLUMN: Tools & Insights */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card className="p-4 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40">
            <h3 className="text-sm font-semibold mb-3">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" variant="outline" className="text-xs h-9">+ Quote</Button>
              <Button size="sm" variant="outline" className="text-xs h-9">+ Invoice</Button>
              <Button size="sm" variant="outline" className="text-xs h-9">+ Service</Button>
              <Button size="sm" variant="outline" className="text-xs h-9" onClick={() => navigate("/mechanic/messages")}>Inbox</Button>
              <Button size="sm" variant="outline" className="text-xs h-9 col-span-2">+ Photos</Button>
            </div>
          </Card>

          {/* Service Performance */}
          <Card className="p-4 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Performance
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Top Service:</span>
                <span className="font-medium">Oil Change</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Avg Time:</span>
                <span className="font-medium">45 min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Avg Quote:</span>
                <span className="font-medium">$150</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Repeat Rate:</span>
                <span className="font-medium text-cyan-400">{dashboardStats?.repeatPercent || 0}%</span>
              </div>
            </div>
          </Card>

          {/* AI Tools */}
          <Card className="p-4 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40">
            <h3 className="text-sm font-semibold mb-3">AI Tools</h3>
            <div className="space-y-2">
              <Button size="sm" variant="outline" className="w-full text-xs h-8 justify-start gap-2" onClick={() => navigate("/mechanic/ai-tools/quote-generator")}>
                <Zap className="h-3 w-3" /> Diagnostics
              </Button>
              <Button size="sm" variant="outline" className="w-full text-xs h-8 justify-start gap-2" onClick={() => navigate("/mechanic/ai-tools/quote-generator")}>
                <Calculator className="h-3 w-3" /> Quote Gen
              </Button>
              <Button size="sm" variant="outline" className="w-full text-xs h-8 justify-start gap-2" onClick={() => navigate("/mechanic/ai-tools/parts-finder")}>
                <Search className="h-3 w-3" /> Parts
              </Button>
            </div>
          </Card>

          {/* Customer Activity Chart */}
          <Card className="p-4 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Activity</h3>
              <div className="flex gap-1">
                <Button size="icon" variant={chartType === "pie" ? "default" : "ghost"} className="h-6 w-6" onClick={() => setChartType("pie")}>
                  <PieChart className="h-3 w-3" />
                </Button>
              </div>
            </div>
            {chartType === "pie" ? (
              <div className="flex justify-center h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChartComponent>
                    <Pie data={activityData} cx="50%" cy="50%" innerRadius={25} outerRadius={50} paddingAngle={1} dataKey="value">
                      {activityData.map((_, idx) => (
                        <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChartComponent>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="space-y-1 text-xs">
                {activityData.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span className="text-muted-foreground">{item.name}:</span>
                    <span className="font-medium">{item.value}%</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Delete Dialog */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Shop Listing</DialogTitle>
            <DialogDescription>Are you sure you want to delete this shop? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)} data-testid="button-cancel-delete">Cancel</Button>
            <Button variant="destructive" onClick={() => deleteMutation.mutate()} disabled={deleteMutation.isPending} data-testid="button-confirm-delete">
              {deleteMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
