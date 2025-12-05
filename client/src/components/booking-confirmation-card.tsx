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
  const formattedTime = format(messageTime, "MMM dd, yyyy • h:mm a");

  return (
    <div className="w-full flex justify-start px-0 py-0" data-testid="booking-confirmation-card">
      <div className="bg-cyan-500/15 border border-cyan-500/40 rounded-2xl p-4 max-w-sm shadow-lg shadow-cyan-500/20 space-y-3 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-base text-cyan-100">Booking Confirmed</h3>
        </div>

        <div className="space-y-2 text-sm">
          <div>
            <span className="text-cyan-200/60 text-xs font-semibold">Shop</span>
            <p className="text-cyan-100 font-medium">{shop}</p>
          </div>

          <div>
            <span className="text-cyan-200/60 text-xs font-semibold">Address</span>
            <p className="text-cyan-100 font-medium">{address}</p>
          </div>

          <div>
            <span className="text-cyan-200/60 text-xs font-semibold">Service</span>
            <p className="text-cyan-100 font-medium">{service}</p>
          </div>

          <div>
            <span className="text-cyan-200/60 text-xs font-semibold">Vehicle</span>
            <p className="text-cyan-100 font-medium">{vehicle}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-cyan-200/60 text-xs font-semibold">Date</span>
              <p className="text-cyan-100 font-medium text-sm">{date}</p>
            </div>
            <div>
              <span className="text-cyan-200/60 text-xs font-semibold">Time</span>
              <p className="text-cyan-100 font-medium text-sm">{time}</p>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-cyan-500/20">
          <p className="text-xs text-cyan-200/60">
            Thank you for booking with EvoSync! Your mechanic will reach out if additional information is needed.
          </p>
        </div>

        <div className="text-xs text-cyan-200/50 text-right">
          {formattedTime}
        </div>
      </div>
    </div>
  );
}
