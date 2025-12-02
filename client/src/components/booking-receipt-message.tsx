interface BookingReceiptMessageProps {
  shop: string;
  address: string;
  service: string;
  vehicle: string;
  date: string;
  time: string;
  timestamp: string;
}

export function BookingReceiptMessage({
  shop,
  address,
  service,
  vehicle,
  date,
  time,
  timestamp,
}: BookingReceiptMessageProps) {
  const msgTime = new Date(timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
  
  return (
    <div className="w-full flex justify-start px-2 py-2" data-testid="booking-receipt-message">
      <div className="bg-card border-2 border-cyan-500/70 rounded-lg p-4 max-w-sm shadow-md">
        <h3 className="font-bold text-base text-foreground mb-3">Booking Confirmation</h3>
        
        <div className="space-y-2 text-sm text-foreground/90 font-medium">
          <div className="flex flex-col">
            <span className="font-semibold text-foreground/70">Shop:</span>
            <span className="text-foreground">{shop || "N/A"}</span>
          </div>
          
          <div className="flex flex-col">
            <span className="font-semibold text-foreground/70">Address:</span>
            <span className="text-foreground">{address || "N/A"}</span>
          </div>
          
          <div className="flex flex-col">
            <span className="font-semibold text-foreground/70">Service:</span>
            <span className="text-foreground">{service || "N/A"}</span>
          </div>
          
          <div className="flex flex-col">
            <span className="font-semibold text-foreground/70">Vehicle:</span>
            <span className="text-foreground">{vehicle || "N/A"}</span>
          </div>
          
          <div className="flex flex-col">
            <span className="font-semibold text-foreground/70">Date:</span>
            <span className="text-foreground">{date || "N/A"}</span>
          </div>
          
          <div className="flex flex-col">
            <span className="font-semibold text-foreground/70">Time:</span>
            <span className="text-foreground">{time || "N/A"}</span>
          </div>
        </div>
        
        <div className="mt-3 pt-3 border-t border-border text-xs text-foreground/60">
          Thank you for booking with EvoSync! The mechanic will reach out if additional information is needed.
        </div>
        
        <div className="text-xs text-foreground/40 mt-2">{msgTime}</div>
      </div>
    </div>
  );
}
