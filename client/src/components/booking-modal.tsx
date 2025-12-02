import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Car, Wrench, Loader2, MapPin, Star, Calendar } from "lucide-react";
import { format } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { WeeklyCalendar } from "@/components/weekly-calendar";
import type { Vehicle, Mechanics } from "@shared/schema";

interface BookingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefilledService?: string;
  prefilledMechanic?: Mechanics;
  prefilledVehicle?: Vehicle;
}

export function BookingModal({
  open,
  onOpenChange,
  prefilledService,
  prefilledMechanic,
  prefilledVehicle,
}: BookingModalProps) {
  const { toast } = useToast();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [selectedMechanicId, setSelectedMechanicId] = useState<string>("");
  const [serviceType, setServiceType] = useState("");
  const [description, setDescription] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [isDateTimeSelected, setIsDateTimeSelected] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedVehicleId(prefilledVehicle?.id || "");
      setSelectedMechanicId(prefilledMechanic?.id || "");
      setServiceType(prefilledService || "");
      setDescription("");
      setSelectedDate(undefined);
      setSelectedTime("");
      setIsDateTimeSelected(false);
    }
  }, [open, prefilledVehicle?.id, prefilledMechanic?.id, prefilledService]);

  const { data: vehiclesData } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const { data: mechanicsData } = useQuery<{ mechanics: Mechanics[] }>({
    queryKey: ["/api/mechanics"],
  });

  // Fetch availability for selected mechanic
  const { data: availabilityData } = useQuery({
    queryKey: ["/api/mechanics", selectedMechanicId, "availability"],
    enabled: !!selectedMechanicId,
    queryFn: async () => {
      const response = await fetch(`/api/mechanics/${selectedMechanicId}/availability`);
      return response.json();
    },
  });

  const vehicles = vehiclesData || [];
  const mechanics = mechanicsData?.mechanics || [];
  const bookedTimes = availabilityData?.bookedTimes || [];

  const createBookingMutation = useMutation({
    mutationFn: async (bookingData: {
      mechanicId: string;
      vehicleId: string;
      serviceType: string;
      description: string;
      requestedDate: string | null;
    }) => {
      const response = await apiRequest("POST", "/api/bookings", bookingData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Request Sent!",
        description: "Your booking request has been sent to the mechanic. Once they accept, your calendar slot will be confirmed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mechanics", selectedMechanicId, "availability"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mechanics/bookings"] });
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast({
        title: "Booking Failed",
        description: error.message || "Failed to create appointment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDateTimeSelect = (date: Date, time: string) => {
    setSelectedDate(date);
    setSelectedTime(time);
    setIsDateTimeSelected(true);
  };

  const handleSendRequest = () => {
    if (!selectedVehicleId || !selectedMechanicId || !serviceType) {
      toast({
        title: "Missing Information",
        description: "Please select a vehicle, mechanic, and service type.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedDate || !selectedTime) {
      toast({
        title: "Select Date & Time",
        description: "Please click on an available time slot in the calendar.",
        variant: "destructive",
      });
      return;
    }

    // Combine date and time into a single datetime
    const [hours, minutes] = selectedTime.split(":").map(Number);
    const combined = new Date(selectedDate);
    combined.setHours(hours, minutes, 0, 0);
    const finalDateTime = combined.toISOString();

    createBookingMutation.mutate({
      mechanicId: selectedMechanicId,
      vehicleId: selectedVehicleId,
      serviceType,
      description,
      requestedDate: finalDateTime,
    });
  };

  const selectedMechanic = mechanics.find(m => m.id === selectedMechanicId) || prefilledMechanic;
  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId) || prefilledVehicle;

  const commonServices = [
    "Oil Change",
    "Brake Service",
    "Tire Rotation",
    "Engine Diagnostics",
    "Transmission Service",
    "Battery Replacement",
    "AC Service",
    "General Inspection",
    "Wheel Alignment",
    "Exhaust Repair",
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Book Service Appointment
          </DialogTitle>
          <DialogDescription>
            Schedule a service appointment with a certified mechanic.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="vehicle" className="flex items-center gap-1">
              <Car className="h-4 w-4" />
              Select Vehicle
            </Label>
            <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
              <SelectTrigger data-testid="select-vehicle">
                <SelectValue placeholder="Choose your vehicle" />
              </SelectTrigger>
              <SelectContent>
                {vehicles.map((vehicle) => (
                  <SelectItem key={vehicle.id} value={vehicle.id}>
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedVehicle && (
              <div className="text-xs text-muted-foreground">
                {selectedVehicle.currentMileage?.toLocaleString() || "N/A"} miles
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="mechanic" className="flex items-center gap-1">
              <Wrench className="h-4 w-4" />
              Select Mechanic
            </Label>
            {prefilledMechanic ? (
              <div className="p-3 rounded-lg bg-muted/50 border">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{prefilledMechanic.businessName}</div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      {prefilledMechanic.city && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {prefilledMechanic.city}, {prefilledMechanic.state}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        {prefilledMechanic.rating || "5.0"}
                      </span>
                    </div>
                  </div>
                  <Badge variant="secondary">Selected</Badge>
                </div>
              </div>
            ) : (
              <Select value={selectedMechanicId} onValueChange={setSelectedMechanicId}>
                <SelectTrigger data-testid="select-mechanic">
                  <SelectValue placeholder="Choose a mechanic" />
                </SelectTrigger>
                <SelectContent>
                  {mechanics.map((mechanic) => (
                    <SelectItem key={mechanic.id} value={mechanic.id}>
                      <div className="flex items-center gap-2">
                        <span>{mechanic.businessName}</span>
                        {mechanic.city && (
                          <span className="text-muted-foreground text-xs">
                            ({mechanic.city})
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="service">Service Type</Label>
            <Select value={serviceType} onValueChange={setServiceType}>
              <SelectTrigger data-testid="select-service">
                <SelectValue placeholder="Select service needed" />
              </SelectTrigger>
              <SelectContent>
                {commonServices.map((service) => (
                  <SelectItem key={service} value={service}>
                    {service}
                  </SelectItem>
                ))}
                <SelectItem value="Other">Other (describe below)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Preferred Date & Time</Label>
            {selectedMechanicId ? (
              <>
                <WeeklyCalendar
                  mechanicId={selectedMechanicId}
                  bookedTimes={bookedTimes}
                  selectedDateTime={
                    selectedDate && selectedTime
                      ? { date: selectedDate, time: selectedTime }
                      : null
                  }
                  onSelectDateTime={handleDateTimeSelect}
                />
                {isDateTimeSelected && selectedDate && selectedTime && (
                  <div className="p-3 rounded-lg bg-accent/10 border border-accent/30 flex items-start gap-2">
                    <div className="flex-1">
                      <p className="text-sm font-medium">Selected: {format(selectedDate, "EEE, MMM d, yyyy")} at {selectedTime}</p>
                      <p className="text-xs text-muted-foreground mt-1">Click "Send Request" to book with the mechanic for confirmation.</p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="w-full p-6 bg-slate-900/40 border border-slate-700/40 rounded-md flex items-center justify-center text-center">
                <p className="text-sm text-muted-foreground">Select a mechanic above to view availability.</p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Additional Details (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Describe any symptoms, concerns, or specific requests..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[80px]"
              data-testid="textarea-description"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel-booking"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSendRequest}
            disabled={createBookingMutation.isPending || !selectedVehicleId || !selectedMechanicId || !serviceType || !isDateTimeSelected}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
            data-testid="button-send-request-booking"
          >
            {createBookingMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              "Send Request"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
