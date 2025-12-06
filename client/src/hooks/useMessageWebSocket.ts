import { useEffect, useRef, useCallback, useState } from "react";
import { queryClient } from "@/lib/queryClient";
import { useNotification } from "@/contexts/notification-context";
import { useBannerNotification } from "@/contexts/notification-banner-context";

interface MessageEvent {
  type: 'connected' | 'new_message' | 'conversation_update' | 'message_read';
  payload?: any;
  userId?: string;
}

interface UseMessageWebSocketOptions {
  userId: string | null;
  activeConversationId: string | null;
  activeTab: 'vizo' | 'mechanic';
}

export function useMessageWebSocket({ userId, activeConversationId, activeTab }: UseMessageWebSocketOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const [isConnected, setIsConnected] = useState(false);
  const { addNotification } = useNotification();
  const { addBannerNotification } = useBannerNotification();

  const handleIncomingMessage = useCallback(async (event: MessageEvent) => {
    if (event.type === 'new_message' && event.payload) {
      const { message, sender } = event.payload;
      const channel = message.channel || 'vizo';
      
      const isCurrentConversation = activeConversationId === message.conversationId;
      
      if (isCurrentConversation && channel === activeTab) {
        queryClient.invalidateQueries({ 
          queryKey: channel === 'vizo' 
            ? ["/api/vizo/messages", message.conversationId]
            : ["/api/chat/conversations", message.conversationId, "messages"]
        });
      } else {
        // Show Mac-style banner notification
        console.log('[WebSocket] New message not in current conversation, adding notifications');
        addBannerNotification({
          senderId: sender?.id || '',
          senderName: sender?.firstName || 'Someone',
          senderAvatar: sender?.profileImageUrl || null,
          messagePreview: message.content?.substring(0, 100) || 'New message',
          conversationId: message.conversationId,
          channel: channel as "vizo" | "mechanic"
        });
        
        console.log('[WebSocket] Calling addNotification for message from', sender?.firstName);
        const notificationId = addNotification({
          title: `New message from ${sender?.firstName || 'Someone'}`,
          description: message.content?.substring(0, 50) + (message.content?.length > 50 ? '...' : ''),
          type: 'info',
          duration: 4000
        });
        console.log('[WebSocket] addNotification returned:', notificationId);
        
        // Persist notification to database
        if (notificationId) {
          try {
            await fetch('/api/notifications', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                title: `New message from ${sender?.firstName || 'Someone'}`,
                message: message.content?.substring(0, 100) || 'New message',
                type: 'message',
                senderId: sender?.id,
                read: false
              })
            });
          } catch (err) {
            console.error('Failed to persist notification:', err);
          }
        }
      }
      
      if (channel === 'vizo') {
        queryClient.invalidateQueries({ queryKey: ["/messages/vizo"] });
        queryClient.invalidateQueries({ queryKey: ["/api/chat/unread/vizo"] });
      } else {
        queryClient.invalidateQueries({ queryKey: ["/messages/mechanics"] });
        queryClient.invalidateQueries({ queryKey: ["/api/chat/unread/mechanic"] });
      }
      
      queryClient.invalidateQueries({ queryKey: ["/api/follows/following-with-profile"] });
    } else if (event.type === 'conversation_update') {
      const { conversationId, updateType } = event.payload || {};
      
      if (updateType === 'unread_cleared') {
        queryClient.invalidateQueries({ queryKey: ["/api/chat/unread/vizo"] });
        queryClient.invalidateQueries({ queryKey: ["/api/chat/unread/mechanic"] });
        queryClient.invalidateQueries({ queryKey: ["/messages/vizo"] });
        queryClient.invalidateQueries({ queryKey: ["/messages/mechanics"] });
      }
    }
  }, [activeConversationId, activeTab, addNotification, addBannerNotification]);

  const connect = useCallback(() => {
    if (!userId) return;
    
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/messages?userId=${userId}`;
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('[WebSocket] Connected');
        setIsConnected(true);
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
        console.log('[WebSocket] Disconnected:', e.code);
        setIsConnected(false);
        wsRef.current = null;
        
        if (e.code !== 1000 && reconnectAttemptsRef.current < 5) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptsRef.current++;
            connect();
          }, delay);
        }
      };

      ws.onerror = (err) => {
        console.error('[WebSocket] Error:', err);
      };
    } catch (err) {
      console.error('[WebSocket] Connection failed:', err);
    }
  }, [userId, handleIncomingMessage]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnect');
      wsRef.current = null;
    }
    setIsConnected(false);
  }, []);

  const sendMarkRead = useCallback((conversationId: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'mark_read',
        conversationId
      }));
    }
  }, []);

  useEffect(() => {
    if (userId) {
      connect();
    }
    
    return () => {
      disconnect();
    };
  }, [userId, connect, disconnect]);

  return {
    isConnected,
    sendMarkRead,
    reconnect: connect
  };
}
