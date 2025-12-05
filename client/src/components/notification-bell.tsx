import { useState, useEffect, useRef } from "react";
import { Bell, Calendar, AlertCircle, Clock, Zap, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";

export interface MechanicNotification {
  id: string;
  type: "booking_created" | "booking_canceled" | "appointment_updated" | "system_alert" | "maintenance_reminder";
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
  const panelRef = useRef<HTMLDivElement>(null);

  // Listen to real-time events
  useEffect(() => {
    const ws = new WebSocket(
      `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/api/ws`
    );

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);

        // Filter for mechanic-specific notifications (exclude chat messages)
        if (message.type === "notification") {
          const notificationType = message.notificationType;

          // FILTER: Only include system, maintenance, booking, and appointment events
          // Exclude "customerMessage" type which is chat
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
          } else if (notificationType === "systemAlert") {
            addNotification({
              id: `alert-${Date.now()}`,
              type: "system_alert",
              title: "System Alert",
              message: message.notification.message || "System update required",
              timestamp: new Date(),
            });
          } else if (notificationType === "maintenanceReminder") {
            addNotification({
              id: `maint-${Date.now()}`,
              type: "maintenance_reminder",
              title: "Maintenance Reminder",
              message: message.notification.message || "Schedule maintenance",
              timestamp: new Date(),
            });
          }
          // NOTE: "customerMessage" notifications are intentionally NOT included
          // Chat messages should only appear in the Messages page, not the notification bell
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

  // Close panel on ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen]);

  // Close panel on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const addNotification = (notification: MechanicNotification) => {
    setNotifications((prev) => [notification, ...prev].slice(0, 20)); // Keep last 20
    setHasUnread(true);
  };

  const handleOpenPanel = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setHasUnread(false);
    }
  };

  const handleNotificationClick = (notification: MechanicNotification) => {
    if (notification.type === "booking_created" || notification.type === "booking_canceled" || notification.type === "appointment_updated") {
      window.location.href = `/mechanic/bookings`;
    }
    setIsOpen(false);
  };

  const getNotificationIcon = (type: MechanicNotification["type"]) => {
    switch (type) {
      case "booking_created":
        return <Calendar className="h-4 w-4 text-cyan-400" />;
      case "booking_canceled":
        return <AlertCircle className="h-4 w-4 text-red-400" />;
      case "appointment_updated":
        return <Clock className="h-4 w-4 text-purple-400" />;
      case "system_alert":
        return <AlertCircle className="h-4 w-4 text-yellow-400" />;
      case "maintenance_reminder":
        return <Zap className="h-4 w-4 text-blue-400" />;
      default:
        return <Bell className="h-4 w-4 text-primary" />;
    }
  };

  return (
    <>
      {/* Notification Bell Button */}
      <button
        onClick={handleOpenPanel}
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

      {/* Notification Slide-in Panel from Right */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            data-testid="notification-panel-backdrop"
          />
          
          {/* Slide-in Panel */}
          <div
            ref={panelRef}
            className="fixed right-0 top-0 h-screen w-96 z-50 animate-in slide-in-from-right-96 duration-300"
            data-testid="notification-panel"
            style={{
              animation: "slideInFromRight 0.3s ease-out",
            }}
          >
            <Card className="h-full border-cyan-500/20 bg-gradient-to-br from-[rgba(15,25,45,0.95)] to-[rgba(15,25,45,0.85)] backdrop-blur-2xl shadow-2xl overflow-hidden rounded-none flex flex-col">
              {/* Header */}
              <div className="px-6 py-4 border-b border-cyan-500/10 bg-gradient-to-r from-cyan-500/5 to-purple-500/5 flex items-center justify-between flex-shrink-0">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Notifications</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {notifications.length === 0 ? "No new notifications" : `${notifications.length} notification${notifications.length === 1 ? "" : "s"}`}
                  </p>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-cyan-500/10 rounded-lg transition-colors"
                  data-testid="button-close-notification-panel"
                >
                  <X className="h-5 w-5 text-foreground/70 hover:text-foreground" />
                </button>
              </div>

              {/* Notifications List */}
              <div className="flex-1 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-6 py-12 text-center">
                    <Bell className="h-8 w-8 text-muted-foreground/50 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No new notifications</p>
                  </div>
                ) : (
                  <div className="divide-y divide-cyan-500/10">
                    {notifications.map((notification) => (
                      <button
                        key={notification.id}
                        onClick={() => handleNotificationClick(notification)}
                        className="w-full px-6 py-4 hover:bg-cyan-500/5 transition-colors duration-150 text-left group border-l-2 border-l-transparent hover:border-l-cyan-400"
                        data-testid={`notification-item-${notification.id}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 flex-shrink-0">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground group-hover:text-cyan-400 transition-colors">
                              {notification.title}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">
                              {notification.message}
                            </p>
                            <div className="flex items-center justify-between mt-2.5">
                              <span className="text-xs text-muted-foreground/70">
                                {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                              </span>
                              {notification.actionLabel && (
                                <span className="text-xs text-cyan-400 group-hover:text-cyan-300 transition-colors font-medium">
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
                <div className="px-6 py-3 border-t border-cyan-500/10 bg-cyan-500/5 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-xs h-8"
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

            <style>{`
              @keyframes slideInFromRight {
                from {
                  transform: translateX(100%);
                  opacity: 0;
                }
                to {
                  transform: translateX(0);
                  opacity: 1;
                }
              }
            `}</style>
          </div>
        </>
      )}
    </>
  );
}
