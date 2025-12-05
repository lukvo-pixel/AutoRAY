import { useNotification } from "@/contexts/notification-context";
import { X } from "lucide-react";
import { useState } from "react";

export function NotificationContainer() {
  const { notifications, removeNotification } = useNotification();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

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
    >
      {notifications.map((notification) => (
        <div
          key={notification.id}
          onMouseEnter={() => setHoveredId(notification.id)}
          onMouseLeave={() => setHoveredId(null)}
          style={{
            background: "rgba(15, 25, 45, 0.85)",
            border: "1px solid rgba(0, 229, 255, 0.2)",
            borderRadius: "12px",
            padding: "12px 16px",
            backdropFilter: "blur(12px)",
            animation: "toastSlideIn 0.3s ease-out",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            boxShadow: "0 8px 24px rgba(0, 229, 255, 0.15)",
            opacity: hoveredId === notification.id ? 1 : 0.95,
            transition: "all 0.2s ease",
          }}
          className="text-sm text-slate-100"
        >
          <div>
            {notification.title && (
              <p style={{ fontWeight: 600, marginBottom: "4px", color: "rgba(255, 255, 255, 0.95)" }}>
                {notification.title}
              </p>
            )}
            {notification.description && (
              <p style={{ fontSize: "0.875rem", opacity: 0.85, color: "rgba(255, 255, 255, 0.75)" }}>
                {notification.description}
              </p>
            )}
          </div>
          <button
            onClick={() => removeNotification(notification.id)}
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
              transition: "color 0.2s ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = "rgba(255, 255, 255, 0.8)";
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
            transform: translateX(400px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes toastFadeOut {
          from {
            opacity: 1;
            transform: translateX(0);
          }
          to {
            opacity: 0;
            transform: translateX(400px);
          }
        }
      `}</style>
    </div>
  );
}
