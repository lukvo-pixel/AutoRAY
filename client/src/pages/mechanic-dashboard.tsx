import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status-badge";
import { NotificationBell } from "@/components/notification-bell";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { 
  Check, Loader2, AlertCircle, Zap, Calculator, Search, MessageCircle, Wrench, X, MapPin, Star, 
  BarChart3, MessageSquare, Clock, DollarSign, TrendingUp, Eye, Sparkles, 
  Award, Bot, Bell, Trash2, ArrowLeft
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
  const [cancellationNotifications, setCancellationNotifications] = useState<any[]>([]);
  const queryClient = useQueryClient();

  // Fetch mechanic listing
  const { data: myListingData, refetch } = useQuery<{ hasMechanic: boolean; mechanic: Mechanics | null }>({
    queryKey: ["/api/mechanic/my-listing"],
    staleTime: 5 * 60 * 1000,
  });

  const mechanic = myListingData?.mechanic ? (myListingData.mechanic as Mechanics) : undefined;

  // Fetch REAL bookings
  const { data: bookingsData = [], refetch: refetchBookings } = useQuery({
    queryKey: ["/api/mechanics/bookings"],
    queryFn: async () => {
      try {
        const response = await apiRequest("GET", "/api/mechanics/bookings");
        const data = await response.json();
        return Array.isArray(data) ? data : [];
      } catch (error) {
        return [];
      }
    },
    enabled: !!mechanic,
    refetchInterval: 30000,
  });

  const bookings = useMemo(() => {
    return Array.isArray(bookingsData) ? bookingsData : [];
  }, [bookingsData]);

  // Fetch REAL labor cost stats
  const { data: laborCostStats = { monthlyLabels: [], monthlyLaborTotals: [], estimatedLaborThisMonth: 0 } } = useQuery({
    queryKey: ["/api/mechanic/labor-cost-stats", mechanic?.id || "none"],
    queryFn: async () => {
      if (!mechanic?.id) return { monthlyLabels: [], monthlyLaborTotals: [], estimatedLaborThisMonth: 0 };
      try {
        const response = await apiRequest("GET", `/api/mechanic/${mechanic.id}/labor-cost-stats`);
        return await response.json();
      } catch (error) {
        return { monthlyLabels: [], monthlyLaborTotals: [], estimatedLaborThisMonth: 0 };
      }
    },
    enabled: !!mechanic?.id,
    refetchInterval: 30000,
  });

  // Build labor cost data directly (no extra useMemo needed)
  const laborCostData = useMemo(() => {
    return (laborCostStats?.monthlyLabels || []).map((month: string, idx: number) => ({
      month,
      laborCost: ((laborCostStats?.monthlyLaborTotals?.[idx]) || 0) / 100,
    }));
  }, [laborCostStats]);

  const handleListingCreated = async () => {
    await refetch();
    setShowWizard(false);
  };

  // WebSocket listener for cancellation notifications
  useEffect(() => {
    const ws = new WebSocket(
      `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/api/ws`
    );

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        
        if (message.type === "notification" && message.notificationType === "appointmentCanceled") {
          const notification = message.notification;
          
          // Add notification to state
          setCancellationNotifications((prev) => [notification, ...prev]);
          
          // Refetch bookings to update UI
          queryClient.invalidateQueries({ queryKey: ["/api/mechanics/bookings"] });
          
          // Show toast
          toast({
            title: "Appointment Canceled",
            description: `${message.notification.serviceName} appointment on ${message.notification.appointmentDate} has been canceled.`,
          });
        }
      } catch (error) {
        console.error("[Dashboard] Failed to parse WebSocket message:", error);
      }
    };

    ws.onerror = () => {
      console.error("[Dashboard] WebSocket connection error");
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [queryClient, toast]);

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
      const msg = error?.message || "Failed to update status";
      toast({ title: "Error", description: msg, variant: "destructive" });
    },
  });

  const deleteCanceledBookingMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const response = await apiRequest("DELETE", `/api/bookings/${bookingId}`);
      return await response.json();
    },
    onSuccess: async () => {
      await refetchBookings();
      toast({ title: "Canceled appointment deleted", description: "The appointment has been removed from your records." });
    },
    onError: (error: any) => {
      const msg = error?.message || "Failed to delete appointment";
      toast({ title: "Error", description: msg, variant: "destructive" });
    },
  });

  if (!mechanic) {
    return (
      <>
        <div className="relative min-h-screen overflow-hidden" style={{ background: 'linear-gradient(135deg, #050b12 0%, #0b1320 100%)' }}>
          {/* Subtle hologram background lines */}
          <div className="absolute inset-0 opacity-5 pointer-events-none">
            <svg className="w-full h-full" preserveAspectRatio="none">
              <defs>
                <pattern id="hologram" x="100" y="100" width="100" height="100" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="100" y2="100" stroke="#4D7CFF" strokeWidth="0.5" />
                  <line x1="100" y1="0" x2="0" y2="100" stroke="#8A2BE2" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#hologram)" />
            </svg>
          </div>

          {/* Main Content */}
          <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
            <div className="w-full max-w-2xl">
              {/* Premium Glassmorphism Card */}
              <Card className="relative border border-cyan-400/20 bg-gradient-to-br from-[rgba(20,25,45,0.7)] via-[rgba(20,25,45,0.6)] to-[rgba(20,25,45,0.5)] backdrop-blur-xl shadow-2xl space-y-8 p-8 md:p-12">
                {/* Neon glow effect */}
                <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-cyan-400/5 via-purple-400/5 to-cyan-400/5 pointer-events-none" />

                <div className="relative z-10 space-y-8">
                  {/* Header */}
                  <div className="text-center space-y-3">
                    <div className="flex justify-center mb-4">
                      <div className="p-3 rounded-full bg-gradient-to-r from-cyan-400/20 to-purple-400/20 border border-cyan-400/30">
                        <Sparkles className="h-8 w-8 text-cyan-400" />
                      </div>
                    </div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                      Create Your Mechanic Shop Profile
                    </h1>
                    <p className="text-muted-foreground text-lg">
                      Unlock bookings, shop tools, customer messages, and full EvoSync AI support.
                    </p>
                  </div>

                  {/* Three Steps */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { step: 1, title: "Shop Info", desc: "Shop name, location, description" },
                      { step: 2, title: "Services Offered", desc: "Services + pricing" },
                      { step: 3, title: "Verification", desc: "Upload photos, optional license" }
                    ].map((item) => (
                      <div key={item.step} className="p-4 rounded-lg border border-cyan-400/20 bg-[rgba(20,25,45,0.4)] backdrop-blur text-center space-y-2 hover:border-cyan-400/40 transition-colors">
                        <div className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-gradient-to-r from-cyan-400/30 to-purple-400/30 border border-cyan-400/50 text-xs font-bold text-cyan-400">
                          {item.step}
                        </div>
                        <p className="font-semibold text-sm">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                    ))}
                  </div>

                  {/* Benefits Row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-cyan-400/10">
                    {[
                      { icon: Zap, label: "Instant booking\nmanagement" },
                      { icon: MessageCircle, label: "Customer\nmessaging" },
                      { icon: Award, label: "Review & rating\ntools" },
                      { icon: Bot, label: "EvoSync AI quoting &\ndiagnostics" }
                    ].map((item, i) => (
                      <div key={i} className="flex flex-col items-center gap-2 text-center">
                        <item.icon className="h-5 w-5 text-cyan-400" />
                        <p className="text-xs text-muted-foreground leading-tight">{item.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* CTA Button */}
                  <Button
                    size="lg"
                    onClick={() => setShowWizard(true)}
                    data-testid="button-create-first-listing"
                    className="w-full h-14 text-base font-semibold relative overflow-hidden group"
                    style={{
                      background: 'linear-gradient(90deg, #00d4ff 0%, #00ffff 100%)',
                      boxShadow: '0 0 20px rgba(0, 212, 255, 0.5), 0 0 40px rgba(0, 255, 255, 0.3)'
                    }}
                  >
                    <span className="relative z-10">✨ Create My Shop</span>
                    <div className="absolute inset-0 bg-white/10 group-hover:bg-white/20 transition-colors" />
                  </Button>
                </div>
              </Card>
            </div>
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

  // Calculate REAL data from bookings (exclude canceled)
  const jobsToday = bookings.filter((b: any) => b.status === "in_service").length;
  const upcomingBookings = bookings.filter((b: any) => 
    (b.status === "pending" || b.status === "accepted")
  ).length;
  const canceledBookings = bookings.filter((b: any) => b.status === "canceled").length;
  
  // Calculate repeat customer percentage from REAL data
  const uniqueCustomerIds = new Set(bookings.map((b: any) => b.userId));
  const totalUniqueCustomers = uniqueCustomerIds.size;
  let repeatCustomerCount = 0;
  const customerBookingCount = new Map<string, number>();
  bookings.forEach((b: any) => {
    const count = customerBookingCount.get(b.userId) || 0;
    customerBookingCount.set(b.userId, count + 1);
  });
  customerBookingCount.forEach((count) => {
    if (count > 1) repeatCustomerCount++;
  });
  const repeatPercent = totalUniqueCustomers > 0 ? Math.round((repeatCustomerCount / totalUniqueCustomers) * 100) : 0;

  // Calculate total revenue from REAL bookings (sum of all booking prices)
  const monthlyRevenue = bookings.reduce((sum: number, b: any) => {
    const bookingDate = new Date(b.preferredDate || b.createdAt || 0);
    const now = new Date();
    // Only count this month's bookings
    if (bookingDate.getMonth() === now.getMonth() && bookingDate.getFullYear() === now.getFullYear()) {
      return sum + (b.priceEstimate || 0);
    }
    return sum;
  }, 0);

  // Get next upcoming booking (exclude canceled)
  const nextBooking = bookings
    .filter((b: any) => b.status !== "completed" && b.status !== "canceled")
    .sort((a: any, b: any) => new Date(a.preferredDate || 0).getTime() - new Date(b.preferredDate || 0).getTime())
    [0] || null;

  // Build chart data from REAL bookings
  const serviceCountMap = new Map<string, number>();
  bookings.forEach((b: any) => {
    const service = b.serviceNeeded || "Other";
    serviceCountMap.set(service, (serviceCountMap.get(service) || 0) + 1);
  });

  const servicesData = Array.from(serviceCountMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Build traffic sources from REAL bookings (referral types)
  const trafficSourceMap = new Map<string, number>();
  bookings.forEach((b: any) => {
    const source = b.referralSource || "Direct";
    trafficSourceMap.set(source, (trafficSourceMap.get(source) || 0) + 1);
  });

  const trafficData = Array.from(trafficSourceMap.entries())
    .map(([name, value]) => ({ name, value }))
    .slice(0, 4);

  const COLORS = ["#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-[#FACC15] text-[#111827]",
      accepted: "bg-[#3B82F6] text-white",
      in_service: "bg-[#8B5CF6] text-white",
      completed: "bg-[#10B981] text-white",
      cancelled: "bg-[#EF4444] text-white font-semibold",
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
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0A0F18 0%, #0F0F19 100%)' }}>
      <div className="p-6 max-w-7xl mx-auto space-y-8">
        {/* HEADER WITH BACK BUTTON */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex-1">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('/explore/cars')}
              className="mb-4 border-primary/20"
              data-testid="button-back-marketplace"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Marketplace
            </Button>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground via-primary to-purple-500 bg-clip-text text-transparent">{mechanic.businessName}</h1>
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
          <div className="flex gap-2 items-center">
            <NotificationBell mechanicId={mechanic.id} />
            <Button size="sm" variant="outline" onClick={() => navigate(`/mechanic/${mechanic.id}`)} data-testid="button-view-profile" className="border-primary/20">
              View Profile
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate(`/mechanic/edit/${mechanic.id}`)} data-testid="button-edit-listing" className="border-primary/20">
              Edit Shop
            </Button>
          </div>
        </div>

        {/* CANCELLATION NOTIFICATIONS */}
        {cancellationNotifications.length > 0 && (
          <div className="space-y-3">
            {cancellationNotifications.slice(0, 3).map((notif: any) => (
              <Card
                key={notif.id}
                className="p-4 border-primary/10 bg-gradient-to-br from-white/4 to-white/[0.01] backdrop-blur-xl rounded-2xl hover-elevate transition-all"
              >
                <div className="flex items-start gap-3">
                  <Bell className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-red-400">Appointment Canceled</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      <span className="font-medium">{notif.customerName}</span> canceled their appointment for <span className="font-medium text-primary">{notif.serviceName}</span> scheduled for <span className="font-medium">{notif.appointmentDate}</span>.
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* KPI TILES - HORIZONTAL CARDS LIKE CAR FINDER */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="p-6 border-primary/10 bg-gradient-to-br from-white/4 to-white/[0.01] backdrop-blur-xl rounded-2xl hover-elevate transition-all flex flex-col items-center text-center">
            <div className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">{jobsToday}</div>
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide mt-2">Jobs Today</p>
            <p className="text-xs text-muted-foreground mt-1">Currently working</p>
          </Card>

          <Card className="p-6 border-primary/10 bg-gradient-to-br from-white/4 to-white/[0.01] backdrop-blur-xl rounded-2xl hover-elevate transition-all flex flex-col items-center text-center">
            <div className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">{upcomingBookings}</div>
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide mt-2">Upcoming</p>
            <p className="text-xs text-muted-foreground mt-1">Pending or confirmed</p>
          </Card>

          <Card className="p-6 border-red-500/20 bg-gradient-to-br from-red-500/5 to-red-500/[0.01] backdrop-blur-xl rounded-2xl hover-elevate transition-all flex flex-col items-center text-center">
            <div className="text-4xl font-bold text-red-400">{canceledBookings}</div>
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide mt-2">Canceled</p>
            <p className="text-xs text-muted-foreground mt-1">Customer cancellations</p>
          </Card>

          <Card className="p-6 border-primary/10 bg-gradient-to-br from-white/4 to-white/[0.01] backdrop-blur-xl rounded-2xl hover-elevate transition-all flex flex-col items-center text-center">
            <div className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">0</div>
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide mt-2">Messages</p>
            <p className="text-xs text-muted-foreground mt-1">Need response</p>
          </Card>

          <Card className="p-6 border-primary/10 bg-gradient-to-br from-white/4 to-white/[0.01] backdrop-blur-xl rounded-2xl hover-elevate transition-all flex flex-col items-center text-center">
            <div className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">{repeatPercent}%</div>
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide mt-2">Repeat %</p>
            <p className="text-xs text-muted-foreground mt-1">Customer loyalty</p>
          </Card>

          <Card className="p-6 border-primary/10 bg-gradient-to-br from-white/4 to-white/[0.01] backdrop-blur-xl rounded-2xl hover-elevate transition-all flex flex-col items-center text-center">
            <div className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">${(laborCostStats?.estimatedLaborThisMonth || 0) / 100}</div>
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide mt-2">Labor Cost</p>
            <p className="text-xs text-muted-foreground mt-1">This month</p>
          </Card>
        </div>

      {/* TODAY'S WORKFLOW SECTION */}
      <div>
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2 bg-gradient-to-r from-foreground via-primary to-purple-500 bg-clip-text text-transparent">
          <Clock className="h-5 w-5 text-primary" />
          Today's Workflow
        </h2>
        
        {/* NEXT APPOINTMENT */}
        {nextBooking ? (
          <Card className="p-6 border-primary/10 bg-gradient-to-br from-white/4 to-white/[0.01] backdrop-blur-xl rounded-2xl hover-elevate transition-all">
            <h2 className="text-lg font-bold mb-4 bg-gradient-to-r from-foreground via-primary to-purple-500 bg-clip-text text-transparent">Next Appointment</h2>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <h3 className="font-semibold">{nextBooking.user?.firstName} {nextBooking.user?.lastName}</h3>
                <StatusBadge status={nextBooking.status} label={getStatusLabel(nextBooking.status)} />
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Vehicle:</span>
                  <p className="font-medium">{nextBooking.vehicle?.year} {nextBooking.vehicle?.make} {nextBooking.vehicle?.model}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Service:</span>
                  <p className="font-medium text-cyan-400">{nextBooking.serviceNeeded}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Appointment:</span>
                  <p className="font-medium">
                    {nextBooking.preferredDate ? format(new Date(nextBooking.preferredDate), "MMM d, h:mm a") : "TBD"}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2 flex-shrink-0">
              <Button 
                size="sm" 
                variant="outline" 
                className="text-xs h-8 gap-1"
                onClick={() => setSelectedJobForDetails(nextBooking)}
                data-testid="button-view-details"
              >
                <Eye className="h-3 w-3" />
                Details
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                className="text-xs h-8 gap-1"
                onClick={() => navigate(`/messages/mechanic?conversation=${nextBooking.userId}`)}
                data-testid="button-message-next"
              >
                <MessageCircle className="h-3 w-3" />
                Message
              </Button>
              {nextBooking.status === "pending" && (
                <Button 
                  size="sm" 
                  className="text-xs h-8 gap-1 bg-blue-600 hover:bg-blue-500"
                  onClick={() => updateStatusMutation.mutate({ bookingId: nextBooking.id, status: "accepted" })}
                  disabled={updateStatusMutation.isPending}
                  data-testid="button-confirm-next"
                >
                  {updateStatusMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                  Confirm
                </Button>
              )}
              {nextBooking.status === "accepted" && (
                <Button 
                  size="sm" 
                  className="text-xs h-8 gap-1 bg-purple-600 hover:bg-purple-500"
                  onClick={() => updateStatusMutation.mutate({ bookingId: nextBooking.id, status: "in_service" })}
                  disabled={updateStatusMutation.isPending}
                  data-testid="button-start-job-next"
                >
                  {updateStatusMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wrench className="h-3 w-3" />}
                  Start Job
                </Button>
              )}
            </div>
          </div>
          </Card>
        ) : (
          <Card className="p-8 text-center border-primary/10 bg-gradient-to-br from-white/4 to-white/[0.01] backdrop-blur-xl rounded-2xl">
            <p className="text-muted-foreground">No upcoming appointments.</p>
          </Card>
        )}
      </div>

      {/* CANCELED APPOINTMENTS SECTION */}
      {canceledBookings > 0 && (
        <div>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2 bg-gradient-to-r from-red-400 to-red-500 bg-clip-text text-transparent">
            <AlertCircle className="h-5 w-5 text-red-400" />
            Canceled Appointments ({canceledBookings})
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {bookings
              .filter((b: any) => b.status === "canceled")
              .map((booking: any) => (
                <Card key={booking.id} className="p-4 border-red-500/20 bg-gradient-to-br from-red-500/5 to-red-500/[0.01] backdrop-blur-xl rounded-2xl hover-elevate transition-all">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-red-400">{booking.user?.firstName} {booking.user?.lastName}</h3>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Vehicle:</span>
                          <p className="font-medium text-xs">{booking.vehicle?.year} {booking.vehicle?.make} {booking.vehicle?.model}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Service:</span>
                          <p className="font-medium text-red-400 text-xs">{booking.serviceNeeded}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Was Scheduled:</span>
                          <p className="font-medium text-xs">
                            {booking.preferredDate ? format(new Date(booking.preferredDate), "MMM d, h:mm a") : "TBD"}
                          </p>
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="text-xs h-8 gap-1 flex-shrink-0"
                      onClick={() => deleteCanceledBookingMutation.mutate(booking.id)}
                      disabled={deleteCanceledBookingMutation.isPending}
                      data-testid={`button-delete-canceled-${booking.id}`}
                    >
                      {deleteCanceledBookingMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
        </div>
      )}

      {/* SERVICE PERFORMANCE OVERVIEW - ALL REAL DATA */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2 bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
          <TrendingUp className="h-5 w-5 text-primary" />
          Service Performance Overview
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Labor Cost Chart */}
          <Card className="p-6 border-primary/10 bg-gradient-to-br from-white/4 to-white/[0.01] backdrop-blur-xl rounded-2xl hover-elevate transition-all">
            <div className="mb-4">
              <h3 className="text-sm font-semibold bg-gradient-to-r from-foreground via-primary to-purple-500 bg-clip-text text-transparent">Labor Cost (Last 6 Months)</h3>
              <p className="text-xs text-muted-foreground mt-1">Auto-updates based on completed jobs</p>
            </div>
            {laborCostData.some((d: any) => d.laborCost > 0) ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={laborCostData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,150,200,0.1)" />
                  <XAxis dataKey="month" stroke="rgba(150,150,150,0.5)" style={{ fontSize: "12px" }} />
                  <YAxis stroke="rgba(150,150,150,0.5)" style={{ fontSize: "12px" }} label={{ value: "Labor Cost ($)", angle: -90, position: "insideLeft" }} />
                  <Tooltip contentStyle={{ backgroundColor: "rgba(20,30,50,0.9)", border: "1px solid rgba(100,200,255,0.3)" }} formatter={(value: number) => `$${value.toFixed(2)}`} />
                  <Line type="monotone" dataKey="laborCost" stroke="#f97316" strokeWidth={2} dot={{ fill: "#f97316", r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">No labor data yet</div>
            )}
          </Card>

          {/* Services Chart - REAL DATA */}
          <Card className="p-6 border-primary/10 bg-gradient-to-br from-white/4 to-white/[0.01] backdrop-blur-xl rounded-2xl hover-elevate transition-all">
            <h3 className="text-sm font-semibold mb-4 bg-gradient-to-r from-foreground via-primary to-purple-500 bg-clip-text text-transparent">Most Requested Services</h3>
            {servicesData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={servicesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,150,200,0.1)" />
                  <XAxis dataKey="name" stroke="rgba(150,150,150,0.5)" style={{ fontSize: "11px" }} />
                  <YAxis stroke="rgba(150,150,150,0.5)" style={{ fontSize: "12px" }} />
                  <Tooltip contentStyle={{ backgroundColor: "rgba(20,30,50,0.9)", border: "1px solid rgba(100,200,255,0.3)" }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">No service data yet</div>
            )}
          </Card>

          {/* Traffic Chart */}
          <Card className="p-6 border-primary/10 bg-gradient-to-br from-white/4 to-white/[0.01] backdrop-blur-xl rounded-2xl hover-elevate transition-all">
            <h3 className="text-sm font-semibold mb-4 bg-gradient-to-r from-foreground via-primary to-purple-500 bg-clip-text text-transparent">Customer Traffic Sources</h3>
            {trafficData.length > 0 ? (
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
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">No traffic data yet</div>
            )}
          </Card>
        </div>
      </div>

      {/* Job Details Modal */}
      <Dialog open={!!selectedJobForDetails} onOpenChange={() => setSelectedJobForDetails(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Job Details</DialogTitle>
          </DialogHeader>
          {selectedJobForDetails && (
            <div className="space-y-6">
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
                </div>
              </div>

              <div className="border-b border-border/30 pb-4">
                <h3 className="font-semibold mb-3 text-sm">Vehicle Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Vehicle:</span>
                    <p className="font-medium">{selectedJobForDetails.vehicle?.year} {selectedJobForDetails.vehicle?.make} {selectedJobForDetails.vehicle?.model}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Mileage:</span>
                    <p className="font-medium">{selectedJobForDetails.vehicle?.mileage?.toLocaleString() || "N/A"} miles</p>
                  </div>
                </div>
              </div>

              <div className="border-b border-border/30 pb-4">
                <h3 className="font-semibold mb-3 text-sm">Service Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Service:</span>
                    <p className="font-medium text-cyan-400">{selectedJobForDetails.serviceNeeded}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Status:</span>
                    <StatusBadge status={selectedJobForDetails.status} label={getStatusLabel(selectedJobForDetails.status)} />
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
                </div>
              </div>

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
                    Confirm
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
    </div>
  );
}
