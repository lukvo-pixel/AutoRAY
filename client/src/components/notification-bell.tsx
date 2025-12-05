import { useState, useEffect, useRef } from "react";
import { Bell, Calendar, MessageSquare, AlertCircle, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format, formatDistanceToNow } from "date-fns";

export interface MechanicNotification {
  id: string;
  type: "booking_created" | "booking_canceled" | "message_received" | "appointment_updated";
  title: string;
  message: string;
  timestamp: Date;
  bookingId?: string;
  userId?: string;
  actionLabel?: string;
  actionHref?: string;
}

interface NotificationBellProps {
  mechanicId?: string;
}

export function NotificationBell({ mechanicId }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<MechanicNotification[]>([]);
  const [hasUnread, setHasUnread] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Listen to real-time events
  useEffect(() => {
    const ws = new WebSocket(
      `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/api/ws`
    );

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);

        // Filter for mechanic-specific notifications
        if (message.type === "notification") {
          const notificationType = message.notificationType;

          if (notificationType === "appointmentCreated") {
            addNotification({
              id: `booking-${message.notification.bookingId}-${Date.now()}`,
              type: "booking_created",
              title: "New Booking Created",
              message: `${message.notification.customerName} booked ${message.notification.serviceName}`,
              timestamp: new Date(),
              bookingId: message.notification.bookingId,
              actionLabel: "Open Booking",
            });
          } else if (notificationType === "appointmentCanceled") {
            addNotification({
              id: `cancel-${message.notification.bookingId}-${Date.now()}`,
              type: "booking_canceled",
              title: "Appointment Canceled",
              message: `${message.notification.customerName}'s ${message.notification.serviceName} appointment was canceled`,
              timestamp: new Date(),
              bookingId: message.notification.bookingId,
              actionLabel: "View Details",
            });
          } else if (notificationType === "customerMessage") {
            addNotification({
              id: `msg-${message.notification.userId}-${Date.now()}`,
              type: "message_received",
              title: "New Message",
              message: `${message.notification.customerName} sent you a message`,
              timestamp: new Date(),
              userId: message.notification.userId,
              actionLabel: "Open Messages",
            });
          } else if (notificationType === "appointmentUpdated") {
            addNotification({
              id: `update-${message.notification.bookingId}-${Date.now()}`,
              type: "appointment_updated",
              title: "Appointment Updated",
              message: `${message.notification.serviceName} appointment details have changed`,
              timestamp: new Date(),
              bookingId: message.notification.bookingId,
              actionLabel: "View Booking",
            });
          }
        }
      } catch (error) {
        console.error("[NotificationBell] Failed to parse WebSocket message:", error);
      }
    };

    ws.onerror = () => {
      console.error("[NotificationBell] WebSocket connection error");
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);

  const addNotification = (notification: MechanicNotification) => {
    setNotifications((prev) => [notification, ...prev].slice(0, 20)); // Keep last 20
    setHasUnread(true);
  };

  const handleOpenDropdown = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setHasUnread(false);
    }
  };

  const handleNotificationClick = (notification: MechanicNotification) => {
    if (notification.type === "booking_created" || notification.type === "booking_canceled" || notification.type === "appointment_updated") {
      window.location.href = `/mechanic/bookings`;
    } else if (notification.type === "message_received") {
      window.location.href = `/mechanic/messages`;
    }
  };

  const getNotificationIcon = (type: MechanicNotification["type"]) => {
    switch (type) {
      case "booking_created":
        return <Calendar className="h-4 w-4 text-cyan-400" />;
      case "booking_canceled":
        return <AlertCircle className="h-4 w-4 text-red-400" />;
      case "message_received":
        return <MessageSquare className="h-4 w-4 text-blue-400" />;
      case "appointment_updated":
        return <Clock className="h-4 w-4 text-purple-400" />;
      default:
        return <Bell className="h-4 w-4 text-primary" />;
    }
  };

  return (
    <div className="relative">
      {/* Notification Bell Button */}
      <button
        onClick={handleOpenDropdown}
        className="relative p-2 rounded-lg transition-all duration-300 hover:bg-cyan-500/10 hover:scale-110 active:scale-95"
        style={{
          boxShadow: hasUnread ? "0 0 12px rgba(0, 229, 255, 0.5)" : "none",
        }}
        data-testid="button-notification-bell"
      >
        <Bell
          className="h-5 w-5 text-primary transition-all duration-300"
          style={{
            filter: hasUnread ? "drop-shadow(0 0 8px rgba(0, 229, 255, 0.7))" : "none",
          }}
        />
        {hasUnread && (
          <div
            className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-cyan-400 animate-pulse"
            style={{
              boxShadow: "0 0 8px rgba(0, 229, 255, 0.8)",
            }}
          />
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute right-0 top-full mt-2 w-80 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
          data-testid="notification-dropdown"
        >
          <Card className="border-cyan-500/20 bg-gradient-to-br from-[rgba(15,25,45,0.95)] to-[rgba(15,25,45,0.85)] backdrop-blur-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b border-cyan-500/10 bg-gradient-to-r from-cyan-500/5 to-purple-500/5">
              <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {notifications.length === 0 ? "No new notifications" : `${notifications.length} notification${notifications.length === 1 ? "" : "s"}`}
              </p>
            </div>

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <Bell className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No new notifications</p>
                </div>
              ) : (
                <div className="divide-y divide-cyan-500/10">
                  {notifications.map((notification) => (
                    <button
                      key={notification.id}
                      onClick={() => {
                        handleNotificationClick(notification);
                        setIsOpen(false);
                      }}
                      className="w-full px-4 py-3 hover:bg-cyan-500/5 transition-colors duration-150 text-left group"
                      data-testid={`notification-item-${notification.id}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-1 flex-shrink-0">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground group-hover:text-cyan-400 transition-colors">
                            {notification.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-muted-foreground/70">
                              {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                            </span>
                            {notification.actionLabel && (
                              <span className="text-xs text-cyan-400 group-hover:text-cyan-300 transition-colors">
                                {notification.actionLabel} →
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="px-4 py-2 border-t border-cyan-500/10 bg-cyan-500/5">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-xs h-7"
                  onClick={() => {
                    setNotifications([]);
                    setIsOpen(false);
                  }}
                  data-testid="button-clear-notifications"
                >
                  Clear All
                </Button>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
