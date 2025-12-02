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
  return (
    <div className="w-full flex justify-center mb-4" data-testid="booking-receipt-message">
      <div className="bg-gradient-to-r from-slate-700/60 to-slate-800/60 border border-slate-600/40 rounded-xl p-6 max-w-md backdrop-blur-sm shadow-lg">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl">📄</span>
          <h3 className="font-bold text-lg text-white">Booking Confirmed</h3>
        </div>
        
        <div className="space-y-2.5 text-sm text-slate-200">
          <div className="flex justify-between items-start">
            <span className="font-semibold text-slate-300">Shop:</span>
            <span className="text-right max-w-xs">{shop || "N/A"}</span>
          </div>
          
          <div className="flex justify-between items-start">
            <span className="font-semibold text-slate-300">Address:</span>
            <span className="text-right max-w-xs">{address || "N/A"}</span>
          </div>
          
          <div className="flex justify-between items-start">
            <span className="font-semibold text-slate-300">Service:</span>
            <span className="text-right max-w-xs">{service || "N/A"}</span>
          </div>
          
          <div className="flex justify-between items-start">
            <span className="font-semibold text-slate-300">Vehicle:</span>
            <span className="text-right max-w-xs">{vehicle || "N/A"}</span>
          </div>
          
          <div className="flex justify-between items-start">
            <span className="font-semibold text-slate-300">Date:</span>
            <span className="text-right max-w-xs">{date || "N/A"}</span>
          </div>
          
          <div className="flex justify-between items-start">
            <span className="font-semibold text-slate-300">Time:</span>
            <span className="text-right max-w-xs">{time || "N/A"}</span>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-slate-600/40 text-xs text-slate-400">
          Thank you for booking with EvoSync! The mechanic will reach out if additional information is needed.
        </div>
        
        <div className="text-xs text-slate-500 mt-3">{new Date(timestamp).toLocaleTimeString()}</div>
      </div>
    </div>
  );
}
