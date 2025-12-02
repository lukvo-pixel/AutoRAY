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
    <div className="w-full flex justify-start px-2 py-1" data-testid="booking-receipt-message">
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 border-2 border-cyan-500/60 rounded-[10px] p-4 max-w-md shadow-lg">
        <h3 className="font-bold text-base text-white mb-3 flex items-center gap-2">
          <span>📄</span>
          Booking Confirmation
        </h3>
        
        <div className="space-y-2 text-sm text-slate-200">
          <div className="flex flex-col">
            <span className="font-semibold text-slate-300 text-xs">Shop:</span>
            <span className="text-white text-sm">{shop || "N/A"}</span>
          </div>
          
          <div className="flex flex-col">
            <span className="font-semibold text-slate-300 text-xs">Address:</span>
            <span className="text-white text-sm">{address || "N/A"}</span>
          </div>
          
          <div className="flex flex-col">
            <span className="font-semibold text-slate-300 text-xs">Service:</span>
            <span className="text-white text-sm">{service || "N/A"}</span>
          </div>
          
          <div className="flex flex-col">
            <span className="font-semibold text-slate-300 text-xs">Vehicle:</span>
            <span className="text-white text-sm">{vehicle || "N/A"}</span>
          </div>
          
          <div className="flex flex-col">
            <span className="font-semibold text-slate-300 text-xs">Date:</span>
            <span className="text-white text-sm">{date || "N/A"}</span>
          </div>
          
          <div className="flex flex-col">
            <span className="font-semibold text-slate-300 text-xs">Time:</span>
            <span className="text-white text-sm">{time || "N/A"}</span>
          </div>
        </div>
        
        <div className="mt-3 pt-3 border-t border-slate-600/40 text-xs text-slate-400">
          Thank you for booking with EvoSync! Your mechanic will review and reach out if needed.
        </div>
        
        <div className="text-xs text-slate-500 mt-2">{msgTime}</div>
      </div>
    </div>
  );
}
