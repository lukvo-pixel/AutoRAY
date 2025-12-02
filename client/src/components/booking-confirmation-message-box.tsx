interface BookingConfirmationProps {
  shop: string;
  address: string;
  service: string;
  vehicle: string;
  date: string;
  time: string;
}

export function BookingConfirmationMessageBox({ 
  shop, 
  address, 
  service, 
  vehicle, 
  date, 
  time 
}: BookingConfirmationProps) {
  return (
    <div className="booking-confirm-box">
      <div className="booking-confirm-title">Booking Confirmed ✓</div>
      <div className="booking-confirm-row"><strong>Shop:</strong> <span>{shop || 'N/A'}</span></div>
      <div className="booking-confirm-row"><strong>Address:</strong> <span>{address || 'N/A'}</span></div>
      <div className="booking-confirm-row"><strong>Service:</strong> <span>{service || 'N/A'}</span></div>
      <div className="booking-confirm-row"><strong>Vehicle:</strong> <span>{vehicle || 'N/A'}</span></div>
      <div className="booking-confirm-row"><strong>Date:</strong> <span>{date || 'N/A'}</span></div>
      <div className="booking-confirm-row"><strong>Time:</strong> <span>{time || 'N/A'}</span></div>
      <div className="booking-confirm-footer">Thank you for booking with EvoSync!</div>
    </div>
  );
}
