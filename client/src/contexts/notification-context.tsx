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
  addNotification: (notification: Omit<Notification, "id">, options?: { skipIfConversationOpen?: boolean; conversationId?: string }) => string;
  removeNotification: (id: string) => void;
  setActiveConversation: (conversationId: string | null) => void;
  activeConversation: string | null;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);

  const addNotification = useCallback((notification: Omit<Notification, "id">, options?: { skipIfConversationOpen?: boolean; conversationId?: string }) => {
    // Skip if user is already in this conversation
    if (options?.skipIfConversationOpen && options?.conversationId && activeConversation === options.conversationId) {
      return "";
    }

    const id = Math.random().toString(36).substr(2, 9);
    const fullNotification: Notification = { ...notification, id, type: notification.type || "default" };
    
    setNotifications((prev) => [...prev, fullNotification]);
    
    if (notification.duration !== 0) {
      setTimeout(() => {
        removeNotification(id);
      }, notification.duration || 4000);
    }
    
    return id;
  }, [activeConversation]);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, removeNotification, setActiveConversation, activeConversation }}>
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
