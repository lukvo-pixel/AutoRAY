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
      <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-5 max-w-md shadow-md space-y-2">
        <h3 className="font-semibold text-sm text-gray-900 dark:text-white flex items-center gap-2">
          Booking Confirmation
        </h3>
        
        <div className="space-y-1.5 text-sm">
          <div>
            <span className="font-medium text-gray-600 dark:text-gray-400">Shop:</span>
            <p className="text-gray-900 dark:text-gray-100">{shop || "N/A"}</p>
          </div>
          
          <div>
            <span className="font-medium text-gray-600 dark:text-gray-400">Address:</span>
            <p className="text-gray-900 dark:text-gray-100">{address || "N/A"}</p>
          </div>
          
          <div>
            <span className="font-medium text-gray-600 dark:text-gray-400">Service:</span>
            <p className="text-gray-900 dark:text-gray-100">{service || "N/A"}</p>
          </div>
          
          <div>
            <span className="font-medium text-gray-600 dark:text-gray-400">Vehicle:</span>
            <p className="text-gray-900 dark:text-gray-100">{vehicle || "N/A"}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="font-medium text-gray-600 dark:text-gray-400 text-xs">Date:</span>
              <p className="text-gray-900 dark:text-gray-100 text-sm">{date || "N/A"}</p>
            </div>
            
            <div>
              <span className="font-medium text-gray-600 dark:text-gray-400 text-xs">Time:</span>
              <p className="text-gray-900 dark:text-gray-100 text-sm">{time || "N/A"}</p>
            </div>
          </div>
        </div>
        
        <div className="pt-2 border-t border-gray-300 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-400">
          Thank you for booking with EvoSync. Your mechanic will contact you if needed.
        </div>
        
        <div className="text-xs text-gray-500 dark:text-gray-500 text-right">{msgTime}</div>
      </div>
    </div>
  );
}
