import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, Search, Plus, RefreshCw, MessageCircle, Eye, CheckCircle2, X, MapPin, Wrench, Clock, Phone, Mail, AlertCircle } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

type BookingStatus = "pending" | "accepted" | "in_service" | "completed" | "cancelled";
type FilterType = "all" | "pending" | "confirmed" | "in_service" | "completed" | "cancelled";

const STATUS_COLORS: Record<BookingStatus, string> = {
  pending: "bg-[#FACC15] text-[#111827]",
  accepted: "bg-[#3B82F6] text-white",
  in_service: "bg-[#8B5CF6] text-white",
  completed: "bg-[#10B981] text-white",
  cancelled: "bg-[#EF4444] text-white font-semibold",
};

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  accepted: "Confirmed",
  in_service: "In Service",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function MechanicBookingsPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [filterStatus, setFilterStatus] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<{ from: string; to: string }>({ from: "", to: "" });
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [mechanicNotes, setMechanicNotes] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  // Fetch bookings
  const { data: bookingsData, isLoading: bookingsIsLoading, refetch } = useQuery({
    queryKey: ["/api/mechanics/bookings"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/mechanics/bookings");
      return await response.json();
    },
    staleTime: 0,
    gcTime: 0,
    refetchInterval: 3000,
  });

  const bookings = useMemo(() => {
    if (Array.isArray(bookingsData)) return bookingsData;
    return [];
  }, [bookingsData]);

  // Update status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: string; status: string }) => {
      const response = await apiRequest("PATCH", `/api/bookings/${bookingId}/status`, { status });
      return await response.json();
    },
    onSuccess: () => {
      toast({ title: "Success!", description: "Booking status updated" });
      // Invalidate ALL relevant caches so both mechanic and user dashboards update
      queryClient.invalidateQueries({ queryKey: ["/api/mechanics/bookings"] }); // Mechanic bookings list
      queryClient.invalidateQueries({ queryKey: ["/api/user/bookings"] }); // User's booking calendar
      queryClient.invalidateQueries({ queryKey: ["/api/user/bookings/calendar"] }); // Calendar events for user
      queryClient.invalidateQueries({ queryKey: ["/api/bookings/next"] }); // Next booking display
      queryClient.invalidateQueries({ queryKey: ["/api/chat/mechanic/conversations"] }); // Messaging
      queryClient.invalidateQueries({ queryKey: ["/api/chat/conversations"] }); // Messaging
      setUpdatingStatus(null);
      if (selectedBooking) {
        setSelectedBooking(null);
        setShowDetailsModal(false);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update booking status",
        variant: "destructive",
      });
      setUpdatingStatus(null);
    },
  });

  // Filter bookings
  const filteredBookings = useMemo(() => {
    let filtered = [...bookings];

    // Filter by status - normalize both "cancelled" and "canceled" spellings
    if (filterStatus !== "all") {
      const statusMap: Record<FilterType, BookingStatus[]> = {
        all: ["pending", "accepted", "in_service", "completed", "cancelled"],
        pending: ["pending"],
        confirmed: ["accepted"],
        in_service: ["in_service"],
        completed: ["completed"],
        cancelled: ["cancelled"],
      };
      filtered = filtered.filter((b: any) => {
        const normalizedStatus = b.status?.toLowerCase();
        const targetStatuses = statusMap[filterStatus];
        return targetStatuses.some(s => s.toLowerCase() === normalizedStatus);
      });
    }

    // Filter by search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (b: any) =>
          b.user?.firstName?.toLowerCase().includes(q) ||
          b.user?.lastName?.toLowerCase().includes(q) ||
          b.serviceNeeded?.toLowerCase().includes(q) ||
          b.vehicle?.make?.toLowerCase().includes(q) ||
          b.vehicle?.model?.toLowerCase().includes(q) ||
          b.id?.toLowerCase().includes(q)
      );
    }

    // Filter by date range
    if (dateRange.from || dateRange.to) {
      filtered = filtered.filter((b: any) => {
        if (!b.preferredDate) return false;
        const date = new Date(b.preferredDate);
        if (dateRange.from && date < new Date(dateRange.from)) return false;
        if (dateRange.to && date > new Date(dateRange.to)) return false;
        return true;
      });
    }

    // Global sort order: pending → confirmed (accepted) → in_service → completed → cancelled
    const sortPriority: Record<string, number> = {
      pending: 1,
      accepted: 2,
      in_service: 3,
      completed: 4,
      cancelled: 5,
      canceled: 5,
    };

    filtered.sort((a: any, b: any) => {
      const aPriority = sortPriority[a.status?.toLowerCase()] ?? 99;
      const bPriority = sortPriority[b.status?.toLowerCase()] ?? 99;
      return aPriority - bPriority;
    });

    return filtered;
  }, [bookings, filterStatus, searchQuery, dateRange]);

  const openDetails = (booking: any) => {
    setSelectedBooking(booking);
    setMechanicNotes(booking.mechanicNotes || "");
    setShowDetailsModal(true);
  };

  const handleStatusChange = (status: string) => {
    if (selectedBooking) {
      setUpdatingStatus(status);
      updateStatusMutation.mutate({ bookingId: selectedBooking.id, status });
    }
  };

  const handleQuickStatusUpdate = (booking: any, status: string) => {
    setUpdatingStatus(status);
    updateStatusMutation.mutate({ bookingId: booking.id, status });
  };

  if (bookingsIsLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto">
          <div className="h-8 w-48 bg-muted rounded-lg animate-pulse mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-48 bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* PAGE HEADER */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Calendar className="h-8 w-8 text-cyan-400" />
              Bookings & Appointments
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => refetch()} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              Add Manual Booking
            </Button>
          </div>
        </div>

        {/* SEARCH BAR */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by customer name, vehicle, service, or booking ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-slate-900/40 border-slate-700/40"
          />
        </div>

        {/* FILTER BAR */}
        <div className="flex items-center gap-2 flex-wrap pb-4 border-b border-slate-700/20">
          {(["all", "pending", "confirmed", "in_service", "completed", "cancelled"] as FilterType[]).map((status) => (
            <Button
              key={status}
              size="sm"
              variant={filterStatus === status ? "default" : "outline"}
              onClick={() => setFilterStatus(status)}
              className={filterStatus === status ? "bg-cyan-500/80 hover:bg-cyan-600/80 border-cyan-500" : ""}
              data-testid={`filter-${status}`}
            >
              {status === "all" ? "All" : STATUS_LABELS[status as BookingStatus] || status}
            </Button>
          ))}
          <div className="ml-auto flex items-center gap-2">
            <Input
              type="date"
              value={dateRange.from}
              onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
              className="h-9 bg-slate-900/40 border-slate-700/40 text-xs w-32"
              placeholder="From"
            />
            <span className="text-muted-foreground text-xs">to</span>
            <Input
              type="date"
              value={dateRange.to}
              onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
              className="h-9 bg-slate-900/40 border-slate-700/40 text-xs w-32"
              placeholder="To"
            />
            {(dateRange.from || dateRange.to) && (
              <Button size="sm" variant="ghost" onClick={() => setDateRange({ from: "", to: "" })} className="h-9 px-2">
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* BOOKINGS GRID OR EMPTY STATE */}
        {filteredBookings.length === 0 ? (
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Bookings Yet</h3>
            <p className="text-muted-foreground mb-6">
              Your customers will see your shop in the marketplace and can book services here.
            </p>
            <div className="flex justify-center gap-3">
              <Button variant="outline" size="sm">
                View Shop Listing
              </Button>
              <Button size="sm">Add Manual Booking</Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBookings.map((booking: any) => (
              <Card
                key={booking.id}
                className="p-5 bg-gradient-to-br from-slate-900/40 to-slate-800/20 border-slate-700/40 hover-elevate transition-all flex flex-col"
                data-testid={`card-booking-${booking.id}`}
              >
                {/* LEFT SIDE */}
                <div className="flex-1 mb-4 pb-4 border-b border-slate-700/20">
                  {/* Customer */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-cyan-400">
                        {booking.user?.firstName?.[0]}{booking.user?.lastName?.[0]}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {booking.user?.firstName} {booking.user?.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">{booking.id.slice(0, 8)}</p>
                    </div>
                  </div>

                  {/* Vehicle */}
                  <div className="flex items-start gap-2 mb-2 text-sm">
                    <Wrench className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground">Vehicle</p>
                      <p className="font-medium truncate">
                        {booking.vehicle?.year} {booking.vehicle?.make} {booking.vehicle?.model}
                      </p>
                    </div>
                  </div>

                  {/* Service */}
                  <div className="flex items-start gap-2 mb-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground">Service</p>
                      <p className="font-medium truncate">{booking.serviceNeeded}</p>
                    </div>
                  </div>

                  {/* Date & Time */}
                  <div className="flex items-start gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground">Appointment</p>
                      <p className="font-medium text-xs">
                        {booking.preferredDate ? format(new Date(booking.preferredDate), "MMM d, h:mm a") : "Not scheduled"}
                      </p>
                    </div>
                  </div>

                  {/* Requested On - only for pending and confirmed */}
                  {booking.createdAt && (
                    <div className="flex items-start gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-muted-foreground">Requested on</p>
                        <p className="font-medium text-xs">
                          {new Date(booking.createdAt).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "numeric",
                            minute: "2-digit"
                          })}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* RIGHT SIDE */}
                <div className="space-y-3">
                  {/* Status Badge */}
                  <div className="flex justify-center">
                    <StatusBadge status={booking.status} label={STATUS_LABELS[booking.status as BookingStatus]} />
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full text-xs h-8 gap-1"
                      onClick={() => openDetails(booking)}
                      data-testid={`button-view-details-${booking.id}`}
                    >
                      <Eye className="h-3 w-3" />
                      View Details
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full text-xs h-8 gap-1"
                      onClick={() => {
                        navigate(`/messages/mechanic?conversation=${booking.userId}`);
                      }}
                      data-testid={`button-message-${booking.id}`}
                    >
                      <MessageCircle className="h-3 w-3" />
                      Message Customer
                    </Button>

                    {/* Quick Status Buttons */}
                    {booking.status === "pending" && (
                      <Button
                        size="sm"
                        className="w-full text-xs h-8 bg-green-600/80 hover:bg-green-700/80 gap-1"
                        onClick={() => handleQuickStatusUpdate(booking, "accepted")}
                        disabled={updatingStatus === "accepted"}
                        data-testid={`button-confirm-${booking.id}`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Confirm
                      </Button>
                    )}
                    {booking.status === "accepted" && (
                      <Button
                        size="sm"
                        className="w-full text-xs h-8 bg-purple-600/80 hover:bg-purple-700/80 gap-1"
                        onClick={() => handleQuickStatusUpdate(booking, "in_service")}
                        disabled={updatingStatus === "in_service"}
                        data-testid={`button-start-${booking.id}`}
                      >
                        <Clock className="h-3 w-3" />
                        Start Job
                      </Button>
                    )}
                    {(booking.status === "accepted" || booking.status === "in_service") && (
                      <Button
                        size="sm"
                        className="w-full text-xs h-8 bg-blue-600/80 hover:bg-blue-700/80 gap-1"
                        onClick={() => handleQuickStatusUpdate(booking, "completed")}
                        disabled={updatingStatus === "completed"}
                        data-testid={`button-complete-${booking.id}`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Mark Completed
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* BOOKING DETAILS MODAL */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto booking-details-modal">
          <style>{`
            .booking-details-modal {
              background: rgba(20, 20, 40, 0.95) !important;
              backdrop-filter: blur(18px) !important;
              border: 1px solid rgba(0, 255, 255, 0.25) !important;
              box-shadow: 0 0 25px rgba(0, 255, 255, 0.2), inset 0 0 20px rgba(0, 255, 255, 0.05) !important;
              color: #fff !important;
            }
            
            .booking-details-modal * {
              opacity: 1 !important;
            }
            
            .booking-details-modal h4,
            .booking-details-modal p {
              color: #fff !important;
              opacity: 1 !important;
            }
            
            .booking-details-modal .text-muted-foreground {
              color: rgba(255, 255, 255, 0.7) !important;
              opacity: 1 !important;
            }
            
            .booking-details-modal button {
              opacity: 1 !important;
            }
            
            .booking-details-modal .bg-slate-900\\/40 {
              background: rgba(15, 23, 42, 0.6) !important;
              opacity: 1 !important;
            }
          `}</style>
          <DialogHeader>
            <DialogTitle className="text-white">Booking Details</DialogTitle>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-6">
              {/* LEFT: Customer & Vehicle Info */}
              <div className="space-y-4 pb-4 border-b border-slate-700/20">
                <div>
                  <h4 className="text-xs font-semibold text-cyan-400 mb-2 uppercase">Customer Information</h4>
                  <div className="space-y-2 p-4 bg-slate-900/60 rounded-lg border border-cyan-500/30">
                    <p className="font-semibold text-white">
                      {selectedBooking.user?.firstName} {selectedBooking.user?.lastName}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-cyan-200">
                      <Phone className="h-4 w-4" />
                      {selectedBooking.user?.phoneNumber || "No phone"}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-cyan-200">
                      <Mail className="h-4 w-4" />
                      {selectedBooking.user?.email || "No email"}
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-cyan-400 mb-2 uppercase">Vehicle Details</h4>
                  <div className="space-y-2 p-4 bg-slate-900/60 rounded-lg border border-cyan-500/30">
                    <p className="font-semibold text-white">
                      {selectedBooking.vehicle?.year} {selectedBooking.vehicle?.make} {selectedBooking.vehicle?.model}
                    </p>
                    {selectedBooking.vehicle?.vin && (
                      <p className="text-sm text-cyan-200">VIN: {selectedBooking.vehicle.vin}</p>
                    )}
                    {selectedBooking.vehicle?.currentMileage && (
                      <p className="text-sm text-cyan-200">Mileage: {selectedBooking.vehicle.currentMileage} mi</p>
                    )}
                  </div>
                </div>

                {selectedBooking.description && (
                  <div>
                    <h4 className="text-xs font-semibold text-cyan-400 mb-2 uppercase">Customer Notes</h4>
                    <p className="p-4 bg-slate-900/60 rounded-lg border border-cyan-500/30 text-sm text-white">
                      {selectedBooking.description}
                    </p>
                  </div>
                )}
              </div>

              {/* RIGHT: Service & Status Info */}
              <div className="space-y-4 pb-4 border-b border-slate-700/20">
                <div>
                  <h4 className="text-xs font-semibold text-cyan-400 mb-2 uppercase">Service Requested</h4>
                  <p className="p-4 bg-slate-900/60 rounded-lg border border-cyan-500/30 font-semibold text-white">
                    {selectedBooking.serviceNeeded}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-semibold text-cyan-400 mb-2 uppercase">Appointment Date</h4>
                    <p className="p-4 bg-slate-900/60 rounded-lg border border-cyan-500/30 font-semibold text-sm text-white">
                      {selectedBooking.preferredDate ? format(new Date(selectedBooking.preferredDate), "MMM d, yyyy h:mm a") : "Not scheduled"}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-cyan-400 mb-2 uppercase">Price Estimate</h4>
                    <p className="p-4 bg-slate-900/60 rounded-lg border border-cyan-500/30 font-semibold text-sm text-white">
                      ${selectedBooking.estimatedPrice || "TBD"}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-cyan-400 mb-2 uppercase">Status</h4>
                  <Select value={selectedBooking.status} onValueChange={handleStatusChange} disabled={updateStatusMutation.isPending}>
                    <SelectTrigger className="bg-slate-900/60 border-cyan-500/30 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="accepted">Confirmed</SelectItem>
                      <SelectItem value="in_service">In Service</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Mechanic Notes */}
              <div>
                <h4 className="text-xs font-semibold text-cyan-400 mb-2 uppercase">Mechanic Notes</h4>
                <Textarea
                  value={mechanicNotes}
                  onChange={(e) => setMechanicNotes(e.target.value)}
                  placeholder="Add internal notes about this booking..."
                  className="bg-slate-900/60 border-cyan-500/30 text-white placeholder:text-cyan-300/50 min-h-24"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailsModal(false)} className="text-white">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
