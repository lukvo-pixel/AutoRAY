import { format } from "date-fns";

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
  const msgTime = format(new Date(timestamp), "MMM dd, yyyy • h:mm a");
  
  return (
    <div className="w-full flex justify-start px-0 py-0" data-testid="booking-receipt-message">
      <div className="rounded-2xl p-4 max-w-sm space-y-2 bg-cyan-500/15 border border-cyan-500/40 shadow-lg shadow-cyan-500/20 backdrop-blur-sm">
        <h3 className="font-semibold text-sm text-cyan-100 flex items-center gap-2">
          Booking Confirmation
        </h3>
        
        <div className="space-y-1.5 text-sm">
          <div>
            <span className="font-medium text-cyan-200/60">Shop:</span>
            <p className="text-cyan-100">{shop || "N/A"}</p>
          </div>
          
          <div>
            <span className="font-medium text-cyan-200/60">Address:</span>
            <p className="text-cyan-100">{address || "N/A"}</p>
          </div>
          
          <div>
            <span className="font-medium text-cyan-200/60">Service:</span>
            <p className="text-cyan-100">{service || "N/A"}</p>
          </div>
          
          <div>
            <span className="font-medium text-cyan-200/60">Vehicle:</span>
            <p className="text-cyan-100">{vehicle || "N/A"}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="font-medium text-cyan-200/60 text-xs">Date:</span>
              <p className="text-cyan-100 text-sm">{date || "N/A"}</p>
            </div>
            
            <div>
              <span className="font-medium text-cyan-200/60 text-xs">Time:</span>
              <p className="text-cyan-100 text-sm">{time || "N/A"}</p>
            </div>
          </div>
        </div>
        
        <div className="pt-2 border-t border-cyan-500/20 text-xs text-cyan-200/60">
          Thank you for booking with EvoSync. Your mechanic will contact you if needed.
        </div>
        
        <div className="text-xs text-cyan-200/50 text-right">{msgTime}</div>
      </div>
    </div>
  );
}
