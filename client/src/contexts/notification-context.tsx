import { createContext, useContext, useState, useCallback, useEffect, useRef, ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useBannerNotification } from "@/contexts/notification-banner-context";

// GLOBAL: Track notified messages to prevent duplicates
let lastNotifiedMessageIds = new Set<string>();
// SECONDARY DEDUP: Track recent notifications to prevent spam within same millisecond
let recentNotificationKeys = new Map<string, number>();
const DEDUP_WINDOW_MS = 500; // Only allow one notification per (senderId, conversationId) within 500ms

export interface Notification {
  id: string;
  title: string;
  description: string;
  type?: "default" | "success" | "error" | "info";
  duration?: number;
}

interface MessageEvent {
  type: 'connected' | 'new_message' | 'conversation_update' | 'message_read' | 'new_notification';
  payload?: any;
  userId?: string;
}

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, "id">, options?: { skipIfConversationOpen?: boolean; conversationId?: string; activeTab?: "vizo" | "mechanic" }) => string;
  removeNotification: (id: string) => void;
  setActiveConversation: (conversationId: string | null) => void;
  setActiveTab: (tab: "vizo" | "mechanic") => void;
  activeConversation: string | null;
  activeTab: "vizo" | "mechanic";
  wsConnected: boolean;
  sendMarkRead: (conversationId: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"vizo" | "mechanic">("vizo");
  const [wsConnected, setWsConnected] = useState(false);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const activeConversationRef = useRef<string | null>(null);
  const activeTabRef = useRef<"vizo" | "mechanic">("vizo");
  const addBannerRef = useRef<any>(null);
  const currentUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    activeConversationRef.current = activeConversation;
    activeTabRef.current = activeTab;
  }, [activeConversation, activeTab]);

  const addNotification = useCallback((notification: Omit<Notification, "id">, options?: { skipIfConversationOpen?: boolean; conversationId?: string; activeTab?: "vizo" | "mechanic" }) => {
    if (options?.skipIfConversationOpen && options?.conversationId) {
      if (activeConversationRef.current === options.conversationId && options?.activeTab === activeTabRef.current) {
        return "";
      }
    }

    const id = `notif-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const fullNotification: Notification = { ...notification, id, type: notification.type || "default" };
    
    setNotifications((prev) => [...prev, fullNotification]);
    
    // Note: Browser notifications are DISABLED to avoid duplicate notifications
    // We use toast + banner notifications instead, which are deduplicated
    
    if (notification.duration !== 0) {
      setTimeout(() => {
        removeNotification(id);
      }, notification.duration || 4000);
    }
    
    return id;
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const handleIncomingMessage = useCallback(async (event: MessageEvent) => {
    // Handle both 'new_message' and 'new_notification' event types for message delivery
    if ((event.type === 'new_message' || (event.type === 'new_notification' && event.payload?.type === 'message')) && event.payload) {
      const payload = event.payload;
      
      // Skip if payload ID is missing or from current user
      if (!payload.id || payload.senderId === currentUserIdRef.current) {
        return;
      }
      
      // PRIMARY DEDUP: Check if message ID already processed
      if (lastNotifiedMessageIds.has(payload.id)) {
        // Message already processed - stop here
        return;
      }
      
      // SECONDARY DEDUP: Check if same sender/conversation notified within last 500ms
      const notificationKey = `${payload.senderId}:${payload.conversationId}`;
      const lastNotificationTime = recentNotificationKeys.get(notificationKey);
      const now = Date.now();
      
      if (lastNotificationTime && (now - lastNotificationTime) < DEDUP_WINDOW_MS) {
        // Too recent - skip this notification
        return;
      }
      
      // Add to primary dedup set
      lastNotifiedMessageIds.add(payload.id);
      
      // Add to secondary dedup map
      recentNotificationKeys.set(notificationKey, now);
      
      // Cleanup: Remove old entries from secondary dedup map
      recentNotificationKeys.forEach((time, key) => {
        if (now - time > 5000) {
          recentNotificationKeys.delete(key);
        }
      });
      
      // Keep primary set size manageable (max 1000 entries)
      if (lastNotifiedMessageIds.size > 1000) {
        const idsArray = Array.from(lastNotifiedMessageIds);
        lastNotifiedMessageIds = new Set(idsArray.slice(-500));
      }
      
      // For chat messages (mechanic channel), default to 'mechanic' if channel is missing
      // This ensures messages route to the correct conversation list
      const messageChannel = payload.channel || (payload.conversationId ? 'mechanic' : 'vizo');
      const message = {
        conversationId: payload.conversationId,
        content: payload.content,
        channel: messageChannel
      };
      const sender = payload.sender;
      const channel = messageChannel;
      
      const isCurrentConversation = activeConversationRef.current === message.conversationId;
      
      // ONLY show toast if user is NOT currently viewing this conversation
      if (!isCurrentConversation || channel !== activeTabRef.current) {
        // Add toast notification
        addNotification({
          title: `New message from ${sender?.firstName || 'Someone'}`,
          description: message.content?.substring(0, 100) || 'New message',
          type: 'info',
          duration: 5000
        }, { skipIfConversationOpen: true, conversationId: message.conversationId, activeTab: channel });
        
        // Add banner notification
        if (addBannerRef.current) {
          addBannerRef.current({
            senderId: payload.senderId || sender?.id || '',
            senderName: payload.senderName || sender?.firstName || 'Someone',
            senderAvatar: sender?.profileImage || null,
            messagePreview: message.content?.substring(0, 100) || 'New message',
            conversationId: message.conversationId,
            channel: channel as "vizo" | "mechanic"
          });
        }
      }
      
      // Always refetch if user is viewing the conversation to show message immediately
      if (isCurrentConversation && channel === activeTabRef.current) {
        await queryClient.refetchQueries({ 
          queryKey: channel === 'vizo' 
            ? ["/api/vizo/messages", message.conversationId, "messages"]
            : ["/api/chat/conversations", message.conversationId, "messages"]
        });
      }
      
      // Directly update the message cache for the conversation
      const queryKey = channel === 'vizo' 
        ? ["/api/vizo/messages", message.conversationId, "messages"]
        : ["/api/chat/conversations", message.conversationId, "messages"];
      
      queryClient.setQueryData(queryKey, (old: any) => {
        if (!old || !old.messages) return old;
        
        // Check if message already exists to avoid duplicates
        const exists = old.messages.some((m: any) => m.id === payload.id);
        if (exists) return old;
        
        return {
          ...old,
          messages: [...old.messages, {
            id: payload.id,
            conversationId: payload.conversationId,
            content: payload.content,
            senderId: payload.senderId,
            type: payload.type || "text",
            imageUrl: payload.imageUrl,
            channel: channel,
            createdAt: payload.timestamp || new Date().toISOString(),
            sender: payload.sender,
            isRead: 0
          }]
        };
      });
      
      // Always update conversation lists and unread counts
      if (channel === 'vizo') {
        queryClient.invalidateQueries({ queryKey: ["/messages/vizo"] });
        queryClient.invalidateQueries({ queryKey: ["/api/chat/unread/vizo"] });
      } else {
        queryClient.invalidateQueries({ queryKey: ["/messages/mechanics"] });
        queryClient.invalidateQueries({ queryKey: ["/api/chat/unread/mechanic"] });
      }
    } else if (event.type === 'conversation_update') {
      const { updateType } = event.payload || {};
      
      if (updateType === 'unread_cleared') {
        queryClient.invalidateQueries({ queryKey: ["/api/chat/unread/vizo"] });
        queryClient.invalidateQueries({ queryKey: ["/api/chat/unread/mechanic"] });
        queryClient.invalidateQueries({ queryKey: ["/messages/vizo"] });
        queryClient.invalidateQueries({ queryKey: ["/messages/mechanics"] });
      }
    } else if (event.type === 'new_notification' && event.payload?.type === 'followRequest:new') {
      const payload = event.payload;
      const sender = payload.sender || {};
      const senderName = sender.username || sender.firstName || payload.senderUsername || 'Someone';
      
      if (addBannerRef.current) {
        addBannerRef.current({
          senderId: payload.senderId || sender.id || '',
          senderName: senderName,
          senderAvatar: sender.profileImage || payload.senderAvatar || null,
          messagePreview: `${senderName} sent you a follow request`,
          conversationId: null,
          channel: 'vizo' as "vizo" | "mechanic"
        });
      }
      
      const id = `notif-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      const fullNotification: Notification = {
        id,
        title: 'Follow Request',
        description: `${senderName} sent you a follow request`,
        type: 'info',
        duration: 5000
      };
      
      setNotifications((prev) => [...prev, fullNotification]);
      
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 5000);
      
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    }
  }, []);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.onclose = null;
      wsRef.current.close(1000, 'User logout');
      wsRef.current = null;
    }
    setWsConnected(false);
    reconnectAttemptsRef.current = 0;
  }, []);

  const connect = useCallback((userId: string) => {
    if (!userId) return;
    
    const currentState = wsRef.current?.readyState;
    if (currentState === WebSocket.OPEN || currentState === WebSocket.CONNECTING) {
      return;
    }
    
    if (wsRef.current) {
      wsRef.current.onclose = null;
      wsRef.current.close(1000, 'Reconnecting');
      wsRef.current = null;
    }
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/messages?userId=${userId}`;
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
        reconnectAttemptsRef.current = 0;
      };

      ws.onmessage = (e) => {
        try {
          const event: MessageEvent = JSON.parse(e.data);
          handleIncomingMessage(event);
        } catch (err) {
          console.error('[WebSocket] Parse error:', err);
        }
      };

      ws.onclose = (e) => {
        setWsConnected(false);
        wsRef.current = null;
        
        if (e.code !== 1000 && reconnectAttemptsRef.current < 5) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptsRef.current++;
            connect(userId);
          }, delay);
        }
      };

      ws.onerror = () => {};
    } catch (err) {
      console.error('[WebSocket] Connection failed:', err);
    }
  }, [handleIncomingMessage]);

  const sendMarkRead = useCallback((conversationId: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'mark_read',
        conversationId
      }));
    }
  }, []);

  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close(1000, 'Provider unmount');
      }
    };
  }, []);

  return (
    <NotificationContext.Provider value={{ 
      notifications, 
      addNotification, 
      removeNotification, 
      setActiveConversation, 
      setActiveTab, 
      activeConversation, 
      activeTab,
      wsConnected,
      sendMarkRead
    }}>
      <WebSocketConnector connect={connect} disconnect={disconnect} addBannerRef={addBannerRef} currentUserIdRef={currentUserIdRef} />
      {children}
    </NotificationContext.Provider>
  );
}

function WebSocketConnector({ connect, disconnect, addBannerRef, currentUserIdRef }: { connect: (userId: string) => void; disconnect: () => void; addBannerRef: React.MutableRefObject<any>; currentUserIdRef: React.MutableRefObject<string | null> }) {
  const { addBannerNotification } = useBannerNotification();
  const connectedUserIdRef = useRef<string | null>(null);
  
  const { data: user } = useQuery<{ id: string }>({
    queryKey: ["/api/auth/user"],
  });

  useEffect(() => {
    addBannerRef.current = addBannerNotification;
  }, [addBannerNotification, addBannerRef]);

  useEffect(() => {
    if (user?.id) {
      currentUserIdRef.current = user.id;
      if (connectedUserIdRef.current !== user.id) {
        connectedUserIdRef.current = user.id;
        connect(user.id);
      }
    } else if (connectedUserIdRef.current !== null) {
      currentUserIdRef.current = null;
      connectedUserIdRef.current = null;
      disconnect();
    }
  }, [user?.id, connect, disconnect]);

  return null;
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotification must be used within NotificationProvider");
  }
  return context;
}
