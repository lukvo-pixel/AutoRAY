import { createContext, useContext, useState, useCallback, ReactNode } from "react";

// GLOBAL: Track recent banner notifications to prevent duplicates
let recentBannerKeys = new Map<string, number>();
const BANNER_DEDUP_WINDOW_MS = 1000; // Only allow one banner per (senderId, conversationId) within 1000ms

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
    console.log('[BannerContext] addBannerNotification called:', notification);
    
    // DEDUP: Check if same sender/conversation notified recently
    const bannerKey = `${notification.senderId}:${notification.conversationId}`;
    const lastTime = recentBannerKeys.get(bannerKey);
    const now = Date.now();
    
    if (lastTime && (now - lastTime) < BANNER_DEDUP_WINDOW_MS) {
      console.log('[BannerContext] Skipping - duplicate within dedup window');
      // Skip - too recent
      return;
    }
    
    // Record this notification
    recentBannerKeys.set(bannerKey, now);
    
    // Cleanup old entries
    recentBannerKeys.forEach((time, key) => {
      if (now - time > 5000) {
        recentBannerKeys.delete(key);
      }
    });

    const id = `banner-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newNotification: BannerNotification = {
      ...notification,
      id,
      timestamp: new Date(),
    };

    setNotifications((prev) => {
      // Keep max 3 notifications, remove oldest
      const updated = [newNotification, ...prev];
      console.log('[BannerContext] Updated notifications state:', updated.length, 'notifications');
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
