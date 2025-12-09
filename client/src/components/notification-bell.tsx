import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Bell, Calendar, AlertCircle, Clock, Zap, X, MessageSquare, Check, Trash2, UserPlus, Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { useNotification } from "@/contexts/notification-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useQueryClient } from "@tanstack/react-query";

// Monochrome icon component - returns white icons at 70% opacity
function getNotificationIcon(type: string) {
  const iconProps = { className: "h-4 w-4", style: { color: "rgba(255, 255, 255, 0.7)" } };
  
  switch (type) {
    case "booking_created":
    case "booking_confirmed":
      return <Calendar {...iconProps} />;
    case "booking_canceled":
    case "system_alert":
      return <AlertCircle {...iconProps} />;
    case "appointment_updated":
      return <Clock {...iconProps} />;
    case "maintenance_reminder":
      return <Zap {...iconProps} />;
    case "message":
      return <MessageSquare {...iconProps} />;
    case "followRequest":
      return <UserPlus {...iconProps} />;
    case "vehicle_added":
      return <Car {...iconProps} />;
    default:
      return <Bell {...iconProps} />;
  }
}

export interface MechanicNotification {
  id: string;
  type: "booking_created" | "booking_confirmed" | "booking_canceled" | "appointment_updated" | "system_alert" | "maintenance_reminder" | "message" | "followRequest" | "vehicle_added";
  title: string;
  message: string;
  timestamp: Date;
  bookingId?: string;
  conversationId?: string;
  userId?: string;
  senderId?: string;
  actionLabel?: string;
  actionHref?: string;
}

interface NotificationBellProps {
  mechanicId?: string;
}

// Separate component for the panel that will be portaled
function NotificationPanel({
  isOpen,
  notifications,
  onClose,
}: {
  isOpen: boolean;
  notifications: MechanicNotification[];
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Close panel on ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleEsc);
      // Prevent page scroll when panel is open
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  // Close panel on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        if ((e.target as HTMLElement).id !== "notification-panel-backdrop") {
          onClose();
        }
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleNotificationClick = (notification: MechanicNotification) => {
    if (
      notification.type === "booking_created" ||
      notification.type === "booking_canceled" ||
      notification.type === "appointment_updated"
    ) {
      window.location.href = `/mechanic/bookings`;
    } else if (notification.type === "message" && notification.conversationId) {
      // Navigate to messages with conversation ID
      window.location.href = `/messages?conversationId=${notification.conversationId}`;
    }
    onClose();
  };

  return createPortal(
    <>
      {/* Backdrop */}
      <div
        id="notification-panel-backdrop"
        className="fixed inset-0 z-40 bg-black/40"
        onClick={onClose}
        data-testid="notification-panel-backdrop"
      />

      {/* Slide-in Panel - Premium Glass Design */}
      <div
        ref={panelRef}
        className="fixed top-0 right-0 h-screen z-50 flex flex-col overflow-hidden"
        style={{
          width: "400px",
          animation: "slideInFromRight 0.3s cubic-bezier(0.32, 0.72, 0.3, 1)",
          background: "rgba(15, 15, 20, 0.55)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderLeft: "1px solid rgba(255, 255, 255, 0.06)",
          boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.05), -20px 25px 50px rgba(0, 0, 0, 0.4)",
        }}
        data-testid="notification-panel"
        onTouchStart={(e) => {
          const startX = e.touches[0].clientX;
          const handleTouchEnd = (e: TouchEvent) => {
            const endX = e.changedTouches[0].clientX;
            if (startX - endX > 50) {
              onClose();
            }
            document.removeEventListener("touchend", handleTouchEnd);
          };
          document.addEventListener("touchend", handleTouchEnd);
        }}
      >
        {/* Panel Content */}
        <div className="flex flex-col h-full">
          {/* Header */}
          <div
            className="px-6 py-4 border-b flex items-center justify-between flex-shrink-0"
            style={{
              borderColor: "rgba(255, 255, 255, 0.06)",
              background: "rgba(255, 255, 255, 0.02)",
            }}
          >
            <div>
              <h3 className="text-lg font-semibold text-white" style={{ opacity: 0.85 }}>Notifications</h3>
              <p className="text-xs mt-1" style={{ color: "rgba(255, 255, 255, 0.35)" }}>
                {notifications.length === 0
                  ? "No new notifications"
                  : `${notifications.length} notification${notifications.length === 1 ? "" : "s"}`}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg transition-all duration-200"
              style={{
                color: "rgba(255, 255, 255, 0.5)",
                background: "rgba(255, 255, 255, 0.03)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
                e.currentTarget.style.color = "rgba(255, 255, 255, 0.7)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.03)";
                e.currentTarget.style.color = "rgba(255, 255, 255, 0.5)";
              }}
              data-testid="button-close-notification-panel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Notifications List with Scroll Gradient */}
          <div className="flex-1 overflow-y-auto relative" style={{ scrollBehavior: "smooth" }}>
            {/* Top Fade Gradient */}
            <div
              className="absolute top-0 left-0 right-0 h-8 pointer-events-none z-10"
              style={{
                background: "linear-gradient(to bottom, rgba(15, 15, 20, 0.8), transparent)",
              }}
            />

            {notifications.length === 0 ? (
              <div className="px-6 py-16 text-center flex flex-col items-center justify-center h-full">
                <Bell className="h-10 w-10 mb-4" style={{ color: "rgba(255, 255, 255, 0.25)" }} />
                <p style={{ color: "rgba(255, 255, 255, 0.5)", fontSize: "14px" }}>No new notifications</p>
              </div>
            ) : (
              <div className="px-4 py-4 space-y-2">
                {notifications.map((notification) => (
                  <button
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className="w-full px-3.5 py-3 rounded-xl transition-all duration-200 text-left group"
                    style={{
                      background: "rgba(30, 30, 35, 0.45)",
                      border: "1px solid rgba(255, 255, 255, 0.06)",
                      backdropFilter: "blur(10px)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "rgba(30, 30, 35, 0.55)";
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "rgba(30, 30, 35, 0.45)";
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.06)";
                    }}
                    data-testid={`notification-item-${notification.id}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex-shrink-0">{getNotificationIcon(notification.type)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium text-white" style={{ opacity: 0.85 }}>
                            {notification.title}
                          </p>
                          <span className="text-xs whitespace-nowrap ml-2" style={{ color: "rgba(255, 255, 255, 0.35)" }}>
                            {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-xs mt-2 line-clamp-2" style={{ color: "rgba(255, 255, 255, 0.6)" }}>
                          {notification.message}
                        </p>
                        {notification.actionLabel && (
                          <div className="mt-2">
                            <span className="text-xs font-medium" style={{ color: "rgba(255, 255, 255, 0.6)" }}>
                              {notification.actionLabel} →
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Bottom Fade Gradient */}
            <div
              className="absolute bottom-0 left-0 right-0 h-8 pointer-events-none z-10"
              style={{
                background: "linear-gradient(to top, rgba(15, 15, 20, 0.8), transparent)",
              }}
            />
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div
              className="px-4 py-3 border-t flex-shrink-0"
              style={{
                borderColor: "rgba(255, 255, 255, 0.06)",
                background: "rgba(255, 255, 255, 0.02)",
              }}
            >
              <button
                className="w-full text-xs h-8 rounded-lg font-medium transition-all duration-200"
                style={{
                  color: "rgba(255, 255, 255, 0.7)",
                  background: "rgba(255, 255, 255, 0.04)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                }}
                onClick={() => {
                  // Clear notifications logic would go here
                  onClose();
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
                  e.currentTarget.style.color = "rgba(255, 255, 255, 0.85)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.04)";
                  e.currentTarget.style.color = "rgba(255, 255, 255, 0.7)";
                }}
                data-testid="button-clear-notifications"
              >
                Clear All
              </button>
            </div>
          )}
        </div>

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
    </>,
    document.body
  );
}

interface FollowRequest {
  id: string;
  firstName?: string;
  lastName?: string;
  profileImage: string | null;
  createdAt: string;
  status?: string;
}

export function NotificationBell({ mechanicId }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<MechanicNotification[]>([]);
  const [followRequests, setFollowRequests] = useState<FollowRequest[]>([]);
  const [hasUnread, setHasUnread] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const { notifications: contextNotifications } = useNotification();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Refs for click-outside detection
  const drawerRef = useRef<HTMLDivElement>(null);
  const bellButtonRef = useRef<HTMLButtonElement>(null);
  
  // Track last seen timestamp to avoid duplicate toasts
  const lastSeenTimestampRef = useRef<number>(Date.now());
  const shownToastIdsRef = useRef<Set<string>>(new Set());
  
  // Helper to get toast title based on notification type
  const getNotificationToastTitle = (type: string): string => {
    switch (type) {
      case "booking_created": return "New Booking";
      case "booking_confirmed": return "Booking Confirmed";
      case "booking_canceled": return "Booking Canceled";
      case "appointment_updated": return "Appointment Updated";
      case "system_alert": return "System Alert";
      case "maintenance_reminder": return "Maintenance Reminder";
      case "message": return "New Message";
      case "followRequest": return "Follow Request";
      case "vehicle_added": return "Vehicle Added";
      default: return "New Notification";
    }
  };

  // Load notifications and follow requests on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const [notifResponse, followResponse, profileResponse] = await Promise.all([
          fetch('/api/notifications', { credentials: 'include' }),
          fetch('/api/friends/requests', { credentials: 'include' }),
          fetch('/api/profile', { credentials: 'include' })
        ]);
        
        if (profileResponse.ok) {
          const user = await profileResponse.json();
          if (user?.id) {
            localStorage.setItem('userId', user.id);
          }
        }
        
        if (notifResponse.ok) {
          const dbNotifications = await notifResponse.json();
          const sidebarNotifs = dbNotifications.map((n: any) => ({
            id: n.id,
            type: n.type || 'message',
            title: n.title,
            message: n.message,
            timestamp: new Date(n.createdAt),
          }));
          setNotifications(sidebarNotifs);
          if (sidebarNotifs.length > 0) {
            setHasUnread(true);
          }
        }
        
        if (followResponse.ok) {
          const requests = await followResponse.json();
          const pendingOnly = requests
            .filter((r: any) => r.status === 'pending')
            .map((r: any) => ({
              id: r.senderId || r.id,
              firstName: r.sender?.firstName || r.firstName,
              lastName: r.sender?.lastName || r.lastName,
              profileImage: r.sender?.profileImage || r.profileImage || null,
              createdAt: r.createdAt,
              status: r.status,
            }));
          setFollowRequests(pendingOnly);
          if (pendingOnly.length > 0) {
            setHasUnread(true);
          }
        }
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // Polling for new notifications - shows toast for all new notification types
  useEffect(() => {
    const pollForNotifications = async () => {
      try {
        const response = await fetch('/api/notifications', { credentials: 'include' });
        if (!response.ok) return;
        
        const dbNotifications = await response.json();
        
        // Check for new notifications since last check
        for (const n of dbNotifications) {
          const notifTimestamp = new Date(n.createdAt).getTime();
          const notifId = n.id?.toString() || `notif-${notifTimestamp}`;
          
          // Skip if we've already shown a toast for this notification
          if (shownToastIdsRef.current.has(notifId)) {
            continue;
          }
          
          // Skip if notification is older than when we started tracking
          if (notifTimestamp <= lastSeenTimestampRef.current) {
            continue;
          }
          
          // Show toast for this new notification
          shownToastIdsRef.current.add(notifId);
          setHasUnread(true);
          
          toast({
            title: n.title || getNotificationToastTitle(n.type || 'message'),
            description: n.message || 'You have a new notification',
            duration: 3000,
          });
          
          // Add to notifications list if not already there
          setNotifications(prev => {
            if (prev.some(existing => existing.id === notifId)) {
              return prev;
            }
            return [{
              id: notifId,
              type: n.type || 'message',
              title: n.title,
              message: n.message,
              timestamp: new Date(n.createdAt),
            }, ...prev].slice(0, 30);
          });
        }
        
        // Update last seen timestamp to now
        lastSeenTimestampRef.current = Date.now();
      } catch (err) {
        console.error('[NotificationBell] Polling error:', err);
      }
    };
    
    // Poll every 7 seconds
    const pollInterval = setInterval(pollForNotifications, 7000);
    
    return () => clearInterval(pollInterval);
  }, [toast]);

  // Listen to real-time events
  useEffect(() => {
    // Retry logic to wait for userId to be set in localStorage
    let retries = 0;
    const maxRetries = 10;
    
    const setupWebSocket = () => {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        retries++;
        if (retries < maxRetries) {
          console.log(`[NotificationBell] Waiting for userId... (attempt ${retries}/${maxRetries})`);
          setTimeout(setupWebSocket, 200);
        } else {
          console.warn('[NotificationBell] Failed to get userId after retries');
        }
        return;
      }

      const ws = new WebSocket(
        `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/ws/messages?userId=${userId}`
      );

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          console.log("[NotificationBell] WebSocket message:", message);

          // Handle new_message events for chat messages (Vizo and Mechanic)
          if (message.type === 'new_message' && message.payload) {
            const payload = message.payload;
            const currentUserId = localStorage.getItem('userId');
            
            // Skip if from current user
            if (payload.senderId === currentUserId) {
              return;
            }
            
            const notifId = `msg-${payload.id || Date.now()}`;
            
            // Skip if already shown
            if (shownToastIdsRef.current.has(notifId)) {
              return;
            }
            
            shownToastIdsRef.current.add(notifId);
            lastSeenTimestampRef.current = Date.now();
            
            const senderName = payload.senderName || 'New Message';
            const messagePreview = payload.content?.substring(0, 100) || 'New message';
            const channel = payload.channel || 'vizo';
            
            // Add to bell notifications list
            addNotification({
              id: notifId,
              type: "message",
              title: senderName,
              message: messagePreview,
              timestamp: new Date(),
              conversationId: payload.conversationId,
              senderId: payload.senderId,
              actionLabel: channel === 'vizo' ? "Open Vizo Chat" : "Open Chat",
            });
            setHasUnread(true);
            
            // Show ONLY compact top-right notification (no banner)
            // Toast will trigger when notification is clicked via the bell panel
            toast({
              title: senderName,
              description: messagePreview,
              duration: 5000,
            });
            console.log('[NotificationBell] Added new_message to bell notifications:', notifId);
            return;
          }

          // Handle follow requests from the new notification system
          if (message.type === 'new_notification') {
            const payload = message.payload;
            
            // Handle follow request events
            if (payload.type === 'followRequest:new') {
              console.log("[NotificationBell] New follow request:", payload);
              const notifId = `follow-req-${payload.senderId}-${Date.now()}`;
              shownToastIdsRef.current.add(notifId);
              lastSeenTimestampRef.current = Date.now();
              
              const newRequest: FollowRequest = {
                id: payload.senderId,
                firstName: payload.sender?.firstName || payload.senderUsername || '',
                lastName: payload.sender?.lastName || '',
                profileImage: payload.sender?.profileImage || payload.profileImage || null,
                createdAt: payload.createdAt,
                status: 'pending',
              };
              setFollowRequests(prev => [newRequest, ...prev]);
              setHasUnread(true);
              setIsOpen(true); // Open notification panel automatically
              const senderName = `${payload.sender?.firstName || payload.senderUsername || 'User'} ${payload.sender?.lastName || ''}`.trim();
              toast({
                title: "New Follow Request!",
                description: `${senderName} sent you a follow request`,
                duration: 5000,
              });
              return;
            }
            
            // Handle other notification types
            if (payload.type === 'follow' || payload.type === 'follow_accepted') {
              const notifId = `follow-${payload.fromUserId}-${Date.now()}`;
              shownToastIdsRef.current.add(notifId);
              lastSeenTimestampRef.current = Date.now();
              
              const title = payload.type === 'follow' ? "New Follower" : "Follow Accepted";
              addNotification({
                id: notifId,
                type: "message",
                title,
                message: payload.message,
                timestamp: new Date(),
              });
              setHasUnread(true);
              toast({
                title,
                description: payload.message || 'Someone interacted with your profile',
                duration: 3000,
              });
              return;
            }
            
            // DISABLED: Duplicate message handler
            // Messages are now handled by the 'new_message' event type handler above
            // to prevent duplicate notifications
            /*
            if (payload.type === 'message' && payload.conversationId) {
              const notifId = `msg-${payload.senderId}-${payload.conversationId}-${Date.now()}`;
              shownToastIdsRef.current.add(notifId);
              lastSeenTimestampRef.current = Date.now();
              
              const title = payload.senderName || "New Message";
              const message = payload.content || payload.message || "New message";
              addNotification({
                id: notifId,
                type: "message",
                title,
                message,
                timestamp: new Date(),
                conversationId: payload.conversationId,
                senderId: payload.senderId,
                actionLabel: "Open Chat",
              });
              setHasUnread(true);
              toast({
                title,
                description: message,
                duration: 3000,
              });
              return;
            }
            */
          }

          // Filter for mechanic-specific notifications (exclude chat messages)
          if (message.type === "notification") {
            const notificationType = message.notificationType;
            let title = "";
            let notifMessage = "";
            let notifId = "";

            // FILTER: Only include system, maintenance, booking, and appointment events
            // Exclude "customerMessage" type which is chat
            if (notificationType === "appointmentCreated") {
              notifId = `booking-${message.notification.bookingId}-${Date.now()}`;
              shownToastIdsRef.current.add(notifId);
              lastSeenTimestampRef.current = Date.now();
              
              title = "New Booking Created";
              notifMessage = `${message.notification.customerName} booked ${message.notification.serviceName}`;
              addNotification({
                id: notifId,
                type: "booking_created",
                title,
                message: notifMessage,
                timestamp: new Date(),
                bookingId: message.notification.bookingId,
                actionLabel: "Open Booking",
              });
              toast({ title, description: notifMessage, duration: 3000 });
            } else if (notificationType === "appointmentCanceled") {
              notifId = `cancel-${message.notification.bookingId}-${Date.now()}`;
              shownToastIdsRef.current.add(notifId);
              lastSeenTimestampRef.current = Date.now();
              
              title = "Appointment Canceled";
              notifMessage = `${message.notification.customerName}'s ${message.notification.serviceName} appointment was canceled`;
              addNotification({
                id: notifId,
                type: "booking_canceled",
                title,
                message: notifMessage,
                timestamp: new Date(),
                bookingId: message.notification.bookingId,
                actionLabel: "View Details",
              });
              toast({ title, description: notifMessage, duration: 3000 });
            } else if (notificationType === "appointmentUpdated") {
              notifId = `update-${message.notification.bookingId}-${Date.now()}`;
              shownToastIdsRef.current.add(notifId);
              lastSeenTimestampRef.current = Date.now();
              
              title = "Appointment Updated";
              notifMessage = `${message.notification.serviceName} appointment details have changed`;
              addNotification({
                id: notifId,
                type: "appointment_updated",
                title,
                message: notifMessage,
                timestamp: new Date(),
                bookingId: message.notification.bookingId,
                actionLabel: "View Booking",
              });
              toast({ title, description: notifMessage, duration: 3000 });
            } else if (notificationType === "systemAlert") {
              notifId = `alert-${Date.now()}`;
              shownToastIdsRef.current.add(notifId);
              lastSeenTimestampRef.current = Date.now();
              
              title = "System Alert";
              notifMessage = message.notification.message || "System update required";
              addNotification({
                id: notifId,
                type: "system_alert",
                title,
                message: notifMessage,
                timestamp: new Date(),
              });
              toast({ title, description: notifMessage, duration: 3000 });
            } else if (notificationType === "maintenanceReminder") {
              notifId = `maint-${Date.now()}`;
              shownToastIdsRef.current.add(notifId);
              lastSeenTimestampRef.current = Date.now();
              
              title = "Maintenance Reminder";
              notifMessage = message.notification.message || "Schedule maintenance";
              addNotification({
                id: notifId,
                type: "maintenance_reminder",
                title,
                message: notifMessage,
                timestamp: new Date(),
              });
              toast({ title, description: notifMessage, duration: 3000 });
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
    };
    
    // Call setupWebSocket to start the connection with retry logic
    setupWebSocket();
  }, []);

  // Convert context notifications to sidebar notifications to keep them synced
  useEffect(() => {
    const newNotifications = contextNotifications.filter(
      (contextNotif) => !notifications.some((n) => n.id === contextNotif.id)
    );

    if (newNotifications.length > 0) {
      setNotifications((prev) => {
        const sidebarNotifs = newNotifications.map((contextNotif) => ({
          id: contextNotif.id,
          type: "message" as const,
          title: contextNotif.title,
          message: contextNotif.description,
          timestamp: new Date(),
        }));
        return [
          ...sidebarNotifs,
          ...prev
        ].slice(0, 30);
      });
      setHasUnread(true);
    }
  }, [contextNotifications]);

  // Handle outside click and ESC key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      
      // If drawer is open and click is not inside drawer and not on bell button, close it
      if (
        isOpen &&
        drawerRef.current &&
        bellButtonRef.current &&
        !drawerRef.current.contains(target) &&
        !bellButtonRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscKey);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscKey);
    };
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

  const handleClearAll = async () => {
    try {
      const response = await fetch('/api/notifications', { method: 'DELETE' });
      if (response.ok) {
        setNotifications([]);
        setHasUnread(false);
      }
    } catch (err) {
      console.error('Failed to clear notifications:', err);
    }
  };

  const handleClosePanel = () => {
    setIsOpen(false);
  };

  const handleAcceptRequest = async (senderId: string) => {
    try {
      const request = followRequests.find(r => r.id === senderId);
      if (!request) return;

      await apiRequest("POST", `/api/friends/requests/${senderId}/accept`, {});
      
      setFollowRequests(prev => prev.filter(r => r.id !== senderId));
      
      const username = `${request.firstName || ''} ${request.lastName || ''}`.trim() || 'User';
      const newNotification: MechanicNotification = {
        id: `accepted-${senderId}-${Date.now()}`,
        type: 'message',
        title: `Accepted Follow Request`,
        message: `You accepted ${username}'s follow request`,
        timestamp: new Date(),
      };
      setNotifications(prev => [newNotification, ...prev].slice(0, 20));
      
      toast({
        title: "Request accepted!",
        description: `You are now following ${username}`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/friends/requests'] });
    } catch (err) {
      console.error('Failed to accept request:', err);
      toast({
        title: "Error",
        description: "Failed to accept request",
        variant: "destructive",
      });
    }
  };

  const handleDeclineRequest = async (senderId: string) => {
    try {
      await apiRequest("POST", `/api/friends/requests/${senderId}/decline`, {});
      setFollowRequests(prev => prev.filter(r => r.id !== senderId));
      toast({
        title: "Request declined",
      });
    } catch (err) {
      console.error('Failed to decline request:', err);
      toast({
        title: "Error",
        description: "Failed to decline request",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      {/* Notification Bell Button */}
      <button
        ref={bellButtonRef}
        onClick={handleOpenPanel}
        className="relative p-2 rounded-lg transition-all duration-300 active:scale-95"
        style={{
          color: "rgba(255, 255, 255, 0.7)",
          background: hasUnread ? "rgba(255, 255, 255, 0.08)" : "transparent",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = hasUnread ? "rgba(255, 255, 255, 0.08)" : "transparent";
        }}
        data-testid="button-notification-bell"
      >
        <Bell className="h-5 w-5 transition-all duration-300" />
        {hasUnread && (
          <div
            className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full animate-pulse"
            style={{
              background: "rgba(255, 255, 255, 0.6)",
            }}
          />
        )}
      </button>

      {/* Backdrop with click-outside detection */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9998,
            backgroundColor: 'transparent',
          }}
          data-testid="notification-panel-backdrop"
        />
      )}

      {/* Notification Drawer Panel */}
      {createPortal(
        <div
          ref={drawerRef}
          style={{
            position: 'fixed',
            top: 0,
            right: 0,
            width: '420px',
            height: '100vh',
            background: 'rgba(15, 15, 20, 0.55)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderLeft: '1px solid rgba(255, 255, 255, 0.06)',
            zIndex: 9999,
            transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
            transition: 'transform 0.3s ease-out',
            display: 'flex',
            flexDirection: 'column',
            pointerEvents: isOpen ? 'auto' : 'none',
            boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.05)",
          }}
          data-testid="notification-panel"
        >
          {/* Header with Close button */}
          <div style={{ padding: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255, 255, 255, 0.02)' }}>
            <h2 style={{ color: '#ffffff', margin: 0, fontSize: '18px', fontWeight: 600, opacity: 0.85 }}>Notifications</h2>
            <button
              onClick={handleClosePanel}
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: 'none',
                color: 'rgba(255, 255, 255, 0.5)',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '6px',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                e.currentTarget.style.color = 'rgba(255, 255, 255, 0.5)';
              }}
              data-testid="button-close-notification-panel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Notifications list */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
            {isLoading ? (
              <p style={{ color: 'rgba(255, 255, 255, 0.6)', textAlign: 'center', paddingTop: '24px' }}>Loading...</p>
            ) : (
              <>
                {/* Follow Requests Section */}
                <div style={{ marginBottom: '16px' }}>
                  <p style={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', margin: '0 0 8px 0', paddingLeft: '4px', letterSpacing: '0.5px' }}>Follow Requests</p>
                  {followRequests.length === 0 ? (
                    <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '13px' }}>No follow requests yet</p>
                  ) : (
                    followRequests.map((req) => (
                      <div key={req.id} style={{ padding: '12px', marginBottom: '8px', background: 'rgba(30, 30, 35, 0.45)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '12px', transition: 'all 0.2s ease' }} onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(30, 30, 35, 0.55)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                      }} onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(30, 30, 35, 0.45)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                      }} data-testid={`follow-request-${req.id}`}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: '8px' }}>
                          <Avatar style={{ width: '40px', height: '40px', flexShrink: 0 }}>
                            <AvatarImage src={req.profileImage || undefined} />
                            <AvatarFallback>{(req.firstName || 'U').charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div style={{ flex: 1 }}>
                            <p style={{ color: '#ffffff', margin: '0 0 2px 0', fontWeight: 600, fontSize: '14px', opacity: 0.85 }}>{`${req.firstName || ''} ${req.lastName || ''}`.trim() || 'User'}</p>
                            <p style={{ color: 'rgba(255, 255, 255, 0.6)', margin: 0, fontSize: '12px' }}>requested to follow you</p>
                            <p style={{ color: 'rgba(255, 255, 255, 0.35)', margin: '4px 0 0 0', fontSize: '11px' }}>{formatDistanceToNow(new Date(req.createdAt), { addSuffix: true })}</p>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => handleAcceptRequest(req.id)}
                            style={{
                              flex: 1,
                              padding: '6px 12px',
                              background: 'rgba(255, 255, 255, 0.05)',
                              border: '1px solid rgba(255, 255, 255, 0.08)',
                              color: 'rgba(255, 255, 255, 0.75)',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              fontSize: '12px',
                              fontWeight: 500,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                            }}
                            data-testid={`button-accept-request-${req.id}`}
                          >
                            <Check size={14} /> Confirm
                          </button>
                          <button
                            onClick={() => handleDeclineRequest(req.id)}
                            style={{
                              padding: '6px 12px',
                              background: 'transparent',
                              border: '1px solid rgba(255, 255, 255, 0.08)',
                              color: 'rgba(255, 255, 255, 0.6)',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              fontSize: '12px',
                              transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)';
                              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)';
                              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                              e.currentTarget.style.background = 'transparent';
                            }}
                            data-testid={`button-decline-request-${req.id}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* General Notifications Section */}
                <p style={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', margin: '0 0 8px 0', paddingLeft: '4px', letterSpacing: '0.5px' }}>General Notifications</p>

                {notifications.length === 0 && followRequests.length === 0 ? (
                  <p style={{ color: 'rgba(255, 255, 255, 0.6)', textAlign: 'center', paddingTop: '24px' }}>No notifications</p>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif.id} style={{ padding: '12px', marginBottom: '8px', background: 'rgba(30, 30, 35, 0.45)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s ease' }} onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(30, 30, 35, 0.55)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                    }} onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(30, 30, 35, 0.45)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                    }} data-testid={`notification-item-${notif.id}`}>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                        <div style={{ marginTop: '2px' }}>{getNotificationIcon(notif.type)}</div>
                        <div style={{ flex: 1 }}>
                          <p style={{ color: '#ffffff', margin: '0 0 4px 0', fontWeight: 500, fontSize: '14px', opacity: 0.85 }}>{notif.title}</p>
                          <p style={{ color: 'rgba(255, 255, 255, 0.6)', margin: 0, fontSize: '13px' }}>{notif.message}</p>
                          <p style={{ color: 'rgba(255, 255, 255, 0.35)', margin: '4px 0 0 0', fontSize: '12px' }}>{formatDistanceToNow(notif.timestamp, { addSuffix: true })}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </div>

          {/* Footer with Clear All button */}
          {notifications.length > 0 && (
            <div style={{ padding: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', justifyContent: 'flex-end', background: 'rgba(255, 255, 255, 0.02)' }}>
              <button
                onClick={handleClearAll}
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: 'rgba(255, 255, 255, 0.7)',
                  padding: '6px 14px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 500,
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.85)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                }}
                data-testid="button-clear-notifications"
              >
                Clear All
              </button>
            </div>
          )}
        </div>,
        document.body
      )}
    </>
  );
}
