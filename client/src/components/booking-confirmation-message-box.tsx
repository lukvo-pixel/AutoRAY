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
    <div className="booking-confirmation-box">
      <div className="booking-confirmation-title">Your Booking is Confirmed!</div>
      <div className="booking-confirmation-fields">
        <div className="booking-confirmation-item">Shop: {shop || 'N/A'}</div>
        <div className="booking-confirmation-item">Address: {address || 'N/A'}</div>
        <div className="booking-confirmation-item">Service: {service || 'N/A'}</div>
        <div className="booking-confirmation-item">Vehicle: {vehicle || 'N/A'}</div>
        <div className="booking-confirmation-item">Date: {date || 'N/A'}</div>
        <div className="booking-confirmation-item">Time: {time || 'N/A'}</div>
      </div>
      <div className="booking-confirmation-footer">
        Thank you for booking with EvoSync! The mechanic will review and contact you if needed.
      </div>
    </div>
  );
}
