// Notification Service - integrates with Twilio for SMS alerts
// Configuration: Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER as env vars

export interface NotificationPayload {
  mechanicPhone: string;
  mechanicName: string;
  vehicleInfo: string;
  serviceType: string;
  requestedDate?: string;
}

export class NotificationService {
  private twilio = {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    phoneNumber: process.env.TWILIO_PHONE_NUMBER,
  };

  async sendLeadNotification(payload: NotificationPayload): Promise<boolean> {
    try {
      // If Twilio is configured, use it; otherwise log to console
      if (this.twilio.accountSid && this.twilio.authToken && this.twilio.phoneNumber) {
        return await this.sendTwilioSMS(payload);
      } else {
        // Fallback: log the notification (useful for development)
        console.log("📱 [Lead Notification]", {
          to: payload.mechanicPhone,
          from: this.twilio.phoneNumber || "AutoRAY",
          message: this.formatLeadMessage(payload),
          timestamp: new Date().toISOString(),
        });
        return true;
      }
    } catch (error) {
      console.error("Failed to send notification:", error);
      return false;
    }
  }

  private async sendTwilioSMS(payload: NotificationPayload): Promise<boolean> {
    // Production implementation with Twilio API
    const message = this.formatLeadMessage(payload);

    try {
      // Make HTTP request to Twilio API
      const response = await fetch("https://api.twilio.com/2010-04-01/Accounts/" + this.twilio.accountSid + "/Messages.json", {
        method: "POST",
        headers: {
          "Authorization": "Basic " + Buffer.from(this.twilio.accountSid + ":" + this.twilio.authToken).toString("base64"),
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          From: this.twilio.phoneNumber || "",
          To: payload.mechanicPhone,
          Body: message,
        }).toString(),
      });

      if (response.ok) {
        console.log("✓ SMS sent to", payload.mechanicPhone);
        return true;
      } else {
        console.error("Twilio error:", response.statusText);
        return false;
      }
    } catch (error) {
      console.error("Twilio API error:", error);
      return false;
    }
  }

  private formatLeadMessage(payload: NotificationPayload): string {
    let message = `🔧 New Service Lead on AutoRAY!\n\n`;
    message += `Shop: ${payload.mechanicName}\n`;
    message += `Vehicle: ${payload.vehicleInfo}\n`;
    message += `Service: ${payload.serviceType}`;

    if (payload.requestedDate) {
      message += `\nRequested: ${new Date(payload.requestedDate).toLocaleDateString()}`;
    }

    message += `\n\nLog in to AutoRAY to respond.`;
    return message;
  }
}

export const notificationService = new NotificationService();
