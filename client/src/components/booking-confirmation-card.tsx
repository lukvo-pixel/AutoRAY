import { format } from "date-fns";

interface BookingConfirmationCardProps {
  shop: string;
  address: string;
  service: string;
  vehicle: string;
  date: string;
  time: string;
  createdAt: string;
}

export function BookingConfirmationCard({
  shop,
  address,
  service,
  vehicle,
  date,
  time,
  createdAt,
}: BookingConfirmationCardProps) {
  const messageTime = new Date(createdAt);
  const formattedTime = format(messageTime, "EEEE, MMMM d, yyyy – h:mm a");

  return (
    <div className="w-full flex justify-start px-0 py-0" data-testid="booking-confirmation-card">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-cyan-500/50 rounded-xl p-5 max-w-md shadow-lg space-y-3" style={{backgroundColor: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(10px)'}}>
        <div className="flex items-center gap-2">
          <div className="text-xl">📘</div>
          <h3 className="font-bold text-base text-white">Booking Confirmed</h3>
        </div>

        <div className="space-y-2 text-sm">
          <div>
            <span className="text-slate-400 text-xs font-semibold">Shop</span>
            <p className="text-white font-medium">{shop}</p>
          </div>

          <div>
            <span className="text-slate-400 text-xs font-semibold">Address</span>
            <p className="text-white font-medium">{address}</p>
          </div>

          <div>
            <span className="text-slate-400 text-xs font-semibold">Service</span>
            <p className="text-white font-medium">{service}</p>
          </div>

          <div>
            <span className="text-slate-400 text-xs font-semibold">Vehicle</span>
            <p className="text-white font-medium">{vehicle}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-slate-400 text-xs font-semibold">Date</span>
              <p className="text-white font-medium text-sm">{date}</p>
            </div>
            <div>
              <span className="text-slate-400 text-xs font-semibold">Time</span>
              <p className="text-white font-medium text-sm">{time}</p>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-700/50">
          <p className="text-xs text-slate-300">
            Thank you for booking with EvoSync! Your mechanic will reach out if additional information is needed.
          </p>
        </div>

        <div className="text-xs text-slate-500 text-right">
          {formattedTime}
        </div>
      </div>
    </div>
  );
}
