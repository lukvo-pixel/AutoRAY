import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export interface Notification {
  id: string;
  title: string;
  description: string;
  type?: "default" | "success" | "error" | "info";
  duration?: number;
}

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, "id">, options?: { skipIfConversationOpen?: boolean; conversationId?: string; activeTab?: "vizo" | "mechanic" }) => string;
  removeNotification: (id: string) => void;
  setActiveConversation: (conversationId: string | null) => void;
  setActiveTab: (tab: "vizo" | "mechanic") => void;
  activeConversation: string | null;
  activeTab: "vizo" | "mechanic";
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"vizo" | "mechanic">("vizo");

  const addNotification = useCallback((notification: Omit<Notification, "id">, options?: { skipIfConversationOpen?: boolean; conversationId?: string; activeTab?: "vizo" | "mechanic" }) => {
    // Skip if user is already in this conversation AND on the same tab
    if (options?.skipIfConversationOpen && options?.conversationId) {
      // Only skip if conversation ID matches AND tab matches
      if (activeConversation === options.conversationId && options?.activeTab === activeTab) {
        return "";
      }
    }

    const id = `notif-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const fullNotification: Notification = { ...notification, id, type: notification.type || "default" };
    
    console.log('[Notification] Adding notification:', { title: fullNotification.title, id });
    setNotifications((prev) => {
      console.log('[Notification] State update - adding to notifications array. Prev length:', prev.length);
      return [...prev, fullNotification];
    });
    
    // Send browser notification for messages
    if ("Notification" in window && Notification.permission === "granted") {
      if (notification.title.includes("message")) {
        new Notification(notification.title, {
          body: notification.description,
          icon: "/logo.png",
          tag: "message-notification",
          requireInteraction: false,
        });
      }
    }
    
    if (notification.duration !== 0) {
      setTimeout(() => {
        removeNotification(id);
      }, notification.duration || 4000);
    }
    
    return id;
  }, [activeConversation, activeTab]);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, removeNotification, setActiveConversation, setActiveTab, activeConversation, activeTab }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotification must be used within NotificationProvider");
  }
  return context;
}
