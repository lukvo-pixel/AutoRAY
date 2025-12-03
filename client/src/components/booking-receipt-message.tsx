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
    <div className="w-full flex justify-start px-3 py-2" data-testid="booking-receipt-message">
      <div className="rounded-2xl p-5 max-w-md space-y-2 message-card-gradient">
        <h3 className="font-semibold text-sm text-white flex items-center gap-2">
          Booking Confirmation
        </h3>
        
        <div className="space-y-1.5 text-sm">
          <div>
            <span className="font-medium text-white/75">Shop:</span>
            <p className="text-white/85">{shop || "N/A"}</p>
          </div>
          
          <div>
            <span className="font-medium text-white/75">Address:</span>
            <p className="text-white/85">{address || "N/A"}</p>
          </div>
          
          <div>
            <span className="font-medium text-white/75">Service:</span>
            <p className="text-white/85">{service || "N/A"}</p>
          </div>
          
          <div>
            <span className="font-medium text-white/75">Vehicle:</span>
            <p className="text-white/85">{vehicle || "N/A"}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="font-medium text-white/75 text-xs">Date:</span>
              <p className="text-white/85 text-sm">{date || "N/A"}</p>
            </div>
            
            <div>
              <span className="font-medium text-white/75 text-xs">Time:</span>
              <p className="text-white/85 text-sm">{time || "N/A"}</p>
            </div>
          </div>
        </div>
        
        <div className="pt-2 border-t border-white/10 text-xs text-white/70">
          Thank you for booking with EvoSync. Your mechanic will contact you if needed.
        </div>
        
        <div className="text-xs text-white/60 text-right">{msgTime}</div>
      </div>
    </div>
  );
}
