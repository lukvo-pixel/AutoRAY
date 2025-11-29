import { useNotification } from "@/contexts/notification-context";
import { X } from "lucide-react";

export function NotificationContainer() {
  const { notifications, removeNotification } = useNotification();

  return (
    <div
      style={{
        position: "fixed",
        bottom: "30px",
        right: "30px",
        zIndex: 9999,
        pointerEvents: "auto",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        maxWidth: "400px",
      }}
    >
      {notifications.map((notification) => (
        <div
          key={notification.id}
          style={{
            background: "rgba(30, 41, 59, 0.9)",
            border: "1px solid rgba(100, 200, 255, 0.3)",
            borderRadius: "12px",
            padding: "12px 16px",
            backdropFilter: "blur(10px)",
            animation: "slideIn 0.3s ease-out",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            boxShadow: "0 4px 20px rgba(59, 130, 246, 0.2)",
          }}
          className="text-sm text-slate-100"
        >
          <div>
            {notification.title && (
              <p style={{ fontWeight: 600, marginBottom: "4px" }}>{notification.title}</p>
            )}
            {notification.description && (
              <p style={{ fontSize: "0.875rem", opacity: 0.9 }}>{notification.description}</p>
            )}
          </div>
          <button
            onClick={() => removeNotification(notification.id)}
            style={{
              background: "none",
              border: "none",
              color: "rgba(255, 255, 255, 0.6)",
              cursor: "pointer",
              padding: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minWidth: "24px",
              minHeight: "24px",
            }}
            className="hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(400px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
}
