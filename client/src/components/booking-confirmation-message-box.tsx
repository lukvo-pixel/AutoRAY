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
        <div className="booking-confirmation-field">
          <span className="booking-confirmation-label">Shop:</span>
          <span className="booking-confirmation-value">{shop || 'N/A'}</span>
        </div>
        
        <div className="booking-confirmation-field">
          <span className="booking-confirmation-label">Address:</span>
          <span className="booking-confirmation-value">{address || 'N/A'}</span>
        </div>
        
        <div className="booking-confirmation-field">
          <span className="booking-confirmation-label">Service:</span>
          <span className="booking-confirmation-value">{service || 'N/A'}</span>
        </div>
        
        <div className="booking-confirmation-field">
          <span className="booking-confirmation-label">Vehicle:</span>
          <span className="booking-confirmation-value">{vehicle || 'N/A'}</span>
        </div>
        
        <div className="booking-confirmation-field">
          <span className="booking-confirmation-label">Date:</span>
          <span className="booking-confirmation-value">{date || 'N/A'}</span>
        </div>
        
        <div className="booking-confirmation-field">
          <span className="booking-confirmation-label">Time:</span>
          <span className="booking-confirmation-value">{time || 'N/A'}</span>
        </div>
      </div>
      
      <div className="booking-confirmation-footer">
        Thank you for booking with EvoSync! The mechanic will review and contact you if needed.
      </div>
    </div>
  );
}
