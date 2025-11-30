import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { 
  Check, Loader2, AlertCircle, Zap, Calculator, Search, MessageCircle, Wrench, X, MapPin, Star, 
  PieChart as PieChartIcon, BarChart3, MessageSquare, Clock, DollarSign, TrendingUp, Eye,
  Lightbulb, Brain, FileText, Wrench as WrenchIcon, Zap as ZapIcon
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import MechanicCreateListing from "@/pages/mechanic-create-listing";
import { useMechanicContext } from "@/contexts/mechanic-context";
import { 
  LineChart, Line, BarChart, Bar, PieChart as PieChartComponent, Pie, Cell, 
  ResponsiveContainer, Legend, Tooltip, XAxis, YAxis, CartesianGrid
} from "recharts";
import type { Mechanics } from "@shared/schema";

export default function MechanicDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { refreshMechanicState } = useMechanicContext();
  const [showWizard, setShowWizard] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedJobForDetails, setSelectedJobForDetails] = useState<any | null>(null);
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
      setSelectedJobForDetails(null);
      toast({ title: "Status updated", description: "Booking status has been updated successfully." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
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

  // Chart Data
  const revenueData = [
    { month: "Jun", revenue: 4200 },
    { month: "Jul", revenue: 5800 },
    { month: "Aug", revenue: 4900 },
    { month: "Sep", revenue: 6200 },
    { month: "Oct", revenue: 7100 },
    { month: "Nov", revenue: dashboardStats?.revenue?.thisMonth || 8500 },
  ];

  const servicesData = [
    { name: "Oil Change", count: 28 },
    { name: "Brake Pads", count: 19 },
    { name: "Tire Rotation", count: 16 },
    { name: "Battery", count: 12 },
    { name: "Air Filter", count: 10 },
  ];

  const trafficData = [
    { name: "Phone", value: 35 },
    { name: "Online", value: 40 },
    { name: "Repeat", value: 15 },
    { name: "Referral", value: 10 },
  ];

  const COLORS = ["#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];

  const upcomingJobs = bookings.filter((b: any) => 
    b.status === "pending" || b.status === "accepted" || b.status === "in_service"
  );

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      accepted: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      in_service: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      completed: "bg-green-500/20 text-green-400 border-green-500/30",
      cancelled: "bg-red-500/20 text-red-400 border-red-500/30",
    };
    return colors[status] || colors.pending;
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: "Pending",
      accepted: "Confirmed",
      in_service: "In Service",
      completed: "Completed",
      cancelled: "Cancelled",
    };
    return labels[status] || status;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* SHOP HEADER */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">{mechanic.businessName}</h1>
            {mechanic.isVerified && (
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">✓ Verified</Badge>
            )}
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
                {parseFloat(mechanic.rating || "4.8").toFixed(1)} rating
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

      {/* KPI TILES ROW */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="p-4 bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/20">
          <div className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wide">Jobs Today</div>
          <div className="text-3xl font-bold">{upcomingJobs.filter((b: any) => b.status === "in_service").length}</div>
          <p className="text-xs text-muted-foreground mt-2">Currently working</p>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
          <div className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wide">Upcoming</div>
          <div className="text-3xl font-bold">{upcomingJobs.filter((b: any) => b.status !== "in_service" && b.status !== "completed").length}</div>
          <p className="text-xs text-muted-foreground mt-2">Pending or confirmed</p>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-cyan-500/10 to-cyan-500/5 border-cyan-500/20">
          <div className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wide">Messages</div>
          <div className="text-3xl font-bold">{dashboardStats?.messagesRequiringResponse || 0}</div>
          <p className="text-xs text-muted-foreground mt-2">Need response</p>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
          <div className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wide">Repeat %</div>
          <div className="text-3xl font-bold">{dashboardStats?.repeatPercent || 0}%</div>
          <p className="text-xs text-muted-foreground mt-2">Customer loyalty</p>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
          <div className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wide">Revenue</div>
          <div className="text-3xl font-bold">${dashboardStats?.revenue?.thisMonth || 0}</div>
          <p className="text-xs text-muted-foreground mt-2">This month</p>
        </Card>
      </div>

      {/* UPCOMING JOBS SECTION */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Clock className="h-5 w-5 text-cyan-400" />
            Upcoming Jobs
          </h2>
          <Button size="sm" variant="outline" onClick={() => navigate("/mechanic/bookings")} data-testid="button-view-all-bookings">
            View All
          </Button>
        </div>

        {upcomingJobs.length === 0 ? (
          <Card className="p-8 text-center bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40">
            <p className="text-muted-foreground">No upcoming jobs scheduled</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {upcomingJobs.slice(0, 5).map((job: any) => (
              <Card key={job.id} className="p-4 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40 hover:border-slate-600/60 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  {/* Left: Customer & Vehicle Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-sm">{job.user?.firstName} {job.user?.lastName}</h3>
                      <Badge className={getStatusColor(job.status)} variant="outline">
                        {getStatusLabel(job.status)}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-xs">
                      <div>
                        <span className="text-muted-foreground">Vehicle:</span>
                        <p className="font-medium">{job.vehicle?.year} {job.vehicle?.make} {job.vehicle?.model}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Service:</span>
                        <p className="font-medium text-cyan-400">{job.serviceNeeded}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Appointment:</span>
                        <p className="font-medium">
                          {job.preferredDate ? format(new Date(job.preferredDate), "MMM d, h:mm a") : "TBD"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right: Action Buttons */}
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="text-xs h-8 gap-1"
                      onClick={() => setSelectedJobForDetails(job)}
                      data-testid={`button-view-details-${job.id}`}
                    >
                      <Eye className="h-3 w-3" />
                      Details
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="text-xs h-8 gap-1"
                      onClick={() => navigate(`/messages/mechanic?conversation=${job.userId}`)}
                      data-testid={`button-message-${job.id}`}
                    >
                      <MessageCircle className="h-3 w-3" />
                      Message
                    </Button>
                    {job.status === "pending" && (
                      <Button 
                        size="sm" 
                        className="text-xs h-8 gap-1 bg-blue-600 hover:bg-blue-500"
                        onClick={() => updateStatusMutation.mutate({ bookingId: job.id, status: "accepted" })}
                        disabled={updateStatusMutation.isPending}
                        data-testid={`button-confirm-${job.id}`}
                      >
                        {updateStatusMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                        Confirm
                      </Button>
                    )}
                    {job.status === "accepted" && (
                      <Button 
                        size="sm" 
                        className="text-xs h-8 gap-1 bg-purple-600 hover:bg-purple-500"
                        onClick={() => updateStatusMutation.mutate({ bookingId: job.id, status: "in_service" })}
                        disabled={updateStatusMutation.isPending}
                        data-testid={`button-start-job-${job.id}`}
                      >
                        {updateStatusMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wrench className="h-3 w-3" />}
                        Start
                      </Button>
                    )}
                    {job.status === "in_service" && (
                      <Button 
                        size="sm" 
                        className="text-xs h-8 gap-1 bg-green-600 hover:bg-green-500"
                        onClick={() => updateStatusMutation.mutate({ bookingId: job.id, status: "completed" })}
                        disabled={updateStatusMutation.isPending}
                        data-testid={`button-complete-${job.id}`}
                      >
                        {updateStatusMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                        Complete
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* SERVICE PERFORMANCE OVERVIEW */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-cyan-400" />
          Service Performance Overview
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <Card className="p-6 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40">
            <h3 className="text-sm font-semibold mb-4">Revenue Last 6 Months</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,150,200,0.1)" />
                <XAxis dataKey="month" stroke="rgba(150,150,150,0.5)" style={{ fontSize: "12px" }} />
                <YAxis stroke="rgba(150,150,150,0.5)" style={{ fontSize: "12px" }} />
                <Tooltip contentStyle={{ backgroundColor: "rgba(20,30,50,0.9)", border: "1px solid rgba(100,200,255,0.3)" }} />
                <Line type="monotone" dataKey="revenue" stroke="#06b6d4" strokeWidth={2} dot={{ fill: "#06b6d4", r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Services Chart */}
          <Card className="p-6 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40">
            <h3 className="text-sm font-semibold mb-4">Most Requested Services</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={servicesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,150,200,0.1)" />
                <XAxis dataKey="name" stroke="rgba(150,150,150,0.5)" style={{ fontSize: "11px" }} />
                <YAxis stroke="rgba(150,150,150,0.5)" style={{ fontSize: "12px" }} />
                <Tooltip contentStyle={{ backgroundColor: "rgba(20,30,50,0.9)", border: "1px solid rgba(100,200,255,0.3)" }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Traffic Chart */}
          <Card className="p-6 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40">
            <h3 className="text-sm font-semibold mb-4">Customer Traffic Sources</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChartComponent>
                <Pie data={trafficData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={1} dataKey="value">
                  {trafficData.map((_, idx) => (
                    <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "rgba(20,30,50,0.9)", border: "1px solid rgba(100,200,255,0.3)" }} />
              </PieChartComponent>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>

      {/* AI MECHANIC TOOLS SECTION */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Zap className="h-5 w-5 text-cyan-400" />
          EvoSync AI — Mechanic Intelligence Suite
        </h2>
        <Card className="p-6 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Button 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center gap-2 text-xs"
              onClick={() => navigate("/mechanic/ai-tools/quote-generator")}
              data-testid="button-ai-quote"
            >
              <Calculator className="h-5 w-5 text-cyan-400" />
              <span className="text-center">AI Quote<br />Writer</span>
            </Button>

            <Button 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center gap-2 text-xs"
              onClick={() => navigate("/mechanic/ai-tools/diagnostics")}
              data-testid="button-ai-diagnostics"
            >
              <Brain className="h-5 w-5 text-cyan-400" />
              <span className="text-center">AI<br />Diagnostics</span>
            </Button>

            <Button 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center gap-2 text-xs"
              onClick={() => navigate("/mechanic/ai-tools/reply-generator")}
              data-testid="button-ai-replies"
            >
              <MessageSquare className="h-5 w-5 text-cyan-400" />
              <span className="text-center">Customer<br />Reply Gen</span>
            </Button>

            <Button 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center gap-2 text-xs"
              onClick={() => navigate("/mechanic/ai-tools/recommendations")}
              data-testid="button-ai-recommendations"
            >
              <Lightbulb className="h-5 w-5 text-cyan-400" />
              <span className="text-center">AI<br />Recommendations</span>
            </Button>

            <Button 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center gap-2 text-xs"
              onClick={() => navigate("/mechanic/ai-tools/parts-finder")}
              data-testid="button-ai-parts"
            >
              <Search className="h-5 w-5 text-cyan-400" />
              <span className="text-center">Parts<br />Finder</span>
            </Button>

            <Button 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center gap-2 text-xs"
              onClick={() => navigate("/mechanic/ai-tools/time-estimator")}
              data-testid="button-ai-time"
            >
              <Clock className="h-5 w-5 text-cyan-400" />
              <span className="text-center">Job Time<br />Estimator</span>
            </Button>
          </div>
        </Card>
      </div>

      {/* Job Details Modal */}
      <Dialog open={!!selectedJobForDetails} onOpenChange={() => setSelectedJobForDetails(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Job Details</DialogTitle>
          </DialogHeader>
          {selectedJobForDetails && (
            <div className="space-y-6">
              {/* Customer Info */}
              <div className="border-b border-border/30 pb-4">
                <h3 className="font-semibold mb-3 text-sm">Customer Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Name:</span>
                    <p className="font-medium">{selectedJobForDetails.user?.firstName} {selectedJobForDetails.user?.lastName}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Phone:</span>
                    <p className="font-medium">{selectedJobForDetails.user?.phone || "N/A"}</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Email:</span>
                    <p className="font-medium">{selectedJobForDetails.user?.email || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* Vehicle Info */}
              <div className="border-b border-border/30 pb-4">
                <h3 className="font-semibold mb-3 text-sm">Vehicle Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Year/Make/Model:</span>
                    <p className="font-medium">{selectedJobForDetails.vehicle?.year} {selectedJobForDetails.vehicle?.make} {selectedJobForDetails.vehicle?.model}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">VIN:</span>
                    <p className="font-medium">{selectedJobForDetails.vehicle?.vin || "N/A"}</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Mileage:</span>
                    <p className="font-medium">{selectedJobForDetails.vehicle?.mileage?.toLocaleString() || "N/A"} miles</p>
                  </div>
                </div>
              </div>

              {/* Job Details */}
              <div className="border-b border-border/30 pb-4">
                <h3 className="font-semibold mb-3 text-sm">Service Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Service:</span>
                    <p className="font-medium text-cyan-400">{selectedJobForDetails.serviceNeeded}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Status:</span>
                    <Badge className={getStatusColor(selectedJobForDetails.status)} variant="outline">
                      {getStatusLabel(selectedJobForDetails.status)}
                    </Badge>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Appointment:</span>
                    <p className="font-medium">
                      {selectedJobForDetails.preferredDate 
                        ? format(new Date(selectedJobForDetails.preferredDate), "MMMM d, yyyy h:mm a")
                        : "TBD"
                      }
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Customer Notes:</span>
                    <p className="font-medium">{selectedJobForDetails.notes || "No notes provided"}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button 
                  variant="outline"
                  onClick={() => navigate(`/messages/mechanic?conversation=${selectedJobForDetails.userId}`)}
                  className="flex-1"
                  data-testid="button-message-customer"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Message Customer
                </Button>
                {selectedJobForDetails.status === "pending" && (
                  <Button 
                    className="flex-1 bg-blue-600 hover:bg-blue-500"
                    onClick={() => {
                      updateStatusMutation.mutate({ bookingId: selectedJobForDetails.id, status: "accepted" });
                    }}
                    disabled={updateStatusMutation.isPending}
                    data-testid="button-modal-confirm"
                  >
                    {updateStatusMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Confirm Job
                  </Button>
                )}
                {selectedJobForDetails.status === "accepted" && (
                  <Button 
                    className="flex-1 bg-purple-600 hover:bg-purple-500"
                    onClick={() => {
                      updateStatusMutation.mutate({ bookingId: selectedJobForDetails.id, status: "in_service" });
                    }}
                    disabled={updateStatusMutation.isPending}
                    data-testid="button-modal-start"
                  >
                    {updateStatusMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Start Job
                  </Button>
                )}
                {selectedJobForDetails.status === "in_service" && (
                  <Button 
                    className="flex-1 bg-green-600 hover:bg-green-500"
                    onClick={() => {
                      updateStatusMutation.mutate({ bookingId: selectedJobForDetails.id, status: "completed" });
                    }}
                    disabled={updateStatusMutation.isPending}
                    data-testid="button-modal-complete"
                  >
                    {updateStatusMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Mark Completed
                  </Button>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedJobForDetails(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
