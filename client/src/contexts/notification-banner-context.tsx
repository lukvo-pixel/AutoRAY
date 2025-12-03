import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export interface BannerNotification {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string | null;
  messagePreview: string;
  conversationId: string;
  channel: "vizo" | "mechanic";
  timestamp: Date;
}

interface BannerNotificationContextType {
  notifications: BannerNotification[];
  addBannerNotification: (notification: Omit<BannerNotification, "id" | "timestamp">) => void;
  removeBannerNotification: (id: string) => void;
  clearAll: () => void;
}

const BannerNotificationContext = createContext<BannerNotificationContextType | undefined>(undefined);

export function BannerNotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<BannerNotification[]>([]);

  const addBannerNotification = useCallback((notification: Omit<BannerNotification, "id" | "timestamp">) => {
    const id = `banner-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newNotification: BannerNotification = {
      ...notification,
      id,
      timestamp: new Date(),
    };

    setNotifications((prev) => {
      // Keep max 3 notifications, remove oldest
      const updated = [newNotification, ...prev];
      return updated.slice(0, 3);
    });
  }, []);

  const removeBannerNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  return (
    <BannerNotificationContext.Provider value={{ notifications, addBannerNotification, removeBannerNotification, clearAll }}>
      {children}
    </BannerNotificationContext.Provider>
  );
}

export function useBannerNotification() {
  const context = useContext(BannerNotificationContext);
  if (!context) {
    throw new Error("useBannerNotification must be used within BannerNotificationProvider");
  }
  return context;
}
