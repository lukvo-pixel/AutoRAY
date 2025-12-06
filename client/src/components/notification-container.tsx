import { useNotification } from "@/contexts/notification-context";
import { X } from "lucide-react";
import { useState, useRef, useEffect } from "react";

export function NotificationContainer() {
  const { notifications, removeNotification, addNotification } = useNotification();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const timerRef = useRef<Record<string, NodeJS.Timeout>>({});
  const testTriggeredRef = useRef(false);

  console.log('[NotificationContainer] Rendered. Current notifications count:', notifications.length);
  
  // Test notification on first mount - remove after debugging
  useEffect(() => {
    if (!testTriggeredRef.current) {
      testTriggeredRef.current = true;
      console.log('[NotificationContainer] Testing notification system...');
      setTimeout(() => {
        addNotification({
          title: 'Notification System Test',
          description: 'If you see this, notifications are working!',
          type: 'info',
          duration: 5000
        });
      }, 2000);
    }
  }, [addNotification]);

  // Auto-dismiss with hover pause
  useEffect(() => {
    notifications.forEach((notification) => {
      if (!timerRef.current[notification.id]) {
        timerRef.current[notification.id] = setTimeout(
          () => {
            removeNotification(notification.id);
            delete timerRef.current[notification.id];
          },
          notification.duration || 4500
        );
      }
    });

    return () => {
      Object.values(timerRef.current).forEach(clearTimeout);
    };
  }, [notifications, removeNotification]);

  const handleMouseEnter = (id: string) => {
    setHoveredId(id);
    if (timerRef.current[id]) {
      clearTimeout(timerRef.current[id]);
    }
  };

  const handleMouseLeave = (id: string) => {
    setHoveredId(null);
    timerRef.current[id] = setTimeout(
      () => {
        removeNotification(id);
        delete timerRef.current[id];
      },
      2000
    );
  };

  return (
    <div
      style={{
        position: "fixed",
        top: "80px",
        right: "20px",
        zIndex: 9999,
        pointerEvents: "auto",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        maxWidth: "380px",
      }}
      data-testid="notification-container"
    >
      {/* DEBUG: Remove this after fixing */}
      <div style={{
        background: 'rgba(255,0,0,0.8)',
        color: 'white',
        padding: '8px 12px',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: 'bold'
      }}>
        DEBUG: Notifications ({notifications.length})
      </div>
      {notifications.map((notification) => (
        <div
          key={notification.id}
          onMouseEnter={() => handleMouseEnter(notification.id)}
          onMouseLeave={() => handleMouseLeave(notification.id)}
          style={{
            background: "rgba(255, 255, 255, 0.12)",
            border: "1px solid rgba(0, 255, 255, 0.25)",
            borderRadius: "18px",
            padding: "16px",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            animation: "toastSlideIn 0.15s cubic-bezier(0.32, 0.72, 0.3, 1)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            boxShadow: "0 8px 25px rgba(0, 0, 0, 0.35), 0 0 12px rgba(0, 255, 255, 0.22)",
            opacity: hoveredId === notification.id ? 1 : 0.92,
            transition: "all 0.25s ease-out",
            zIndex: 99999,
          }}
          className="text-sm text-white"
          data-testid={`toast-notification-${notification.id}`}
        >
          <div>
            {notification.title && (
              <p
                style={{
                  fontWeight: 600,
                  marginBottom: "4px",
                  color: "#ffffff",
                  fontSize: "0.95rem",
                }}
              >
                {notification.title}
              </p>
            )}
            {notification.description && (
              <p style={{ fontSize: "0.85rem", color: "rgba(255, 255, 255, 0.75)" }}>
                {notification.description}
              </p>
            )}
          </div>
          <button
            onClick={() => {
              if (timerRef.current[notification.id]) {
                clearTimeout(timerRef.current[notification.id]);
              }
              removeNotification(notification.id);
              delete timerRef.current[notification.id];
            }}
            style={{
              background: "none",
              border: "none",
              color: "rgba(255, 255, 255, 0.5)",
              cursor: "pointer",
              padding: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minWidth: "24px",
              minHeight: "24px",
              transition: "color 0.25s ease-out",
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = "rgba(255, 255, 255, 0.9)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.color = "rgba(255, 255, 255, 0.5)";
            }}
            data-testid="button-close-toast"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
      <style>{`
        @keyframes toastSlideIn {
          from {
            opacity: 0;
            transform: translateX(400px) translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0) translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
