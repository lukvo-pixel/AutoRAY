import { useEffect, useRef, useCallback } from 'react';
import { queryClient } from '@/lib/queryClient';
import { useAuth } from './useAuth';
import { useNotification } from '@/contexts/notification-context';

interface ConversationPreview {
  id: string;
  unreadCount: number;
  lastMessage?: string;
  lastMessageAt?: string;
}

export function useGlobalMessageListener() {
  const { user } = useAuth();
  const { activeConversation, activeTab } = useNotification();
  const lastSeenMessageIdsRef = useRef<Map<string, string>>(new Map());
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const checkForNewMessages = useCallback(async () => {
    if (!user?.id) return;

    try {
      // Fetch both user and mechanic conversations
      const [userConvsRes, mechanicConvsRes] = await Promise.all([
        fetch('/api/chat/conversations').then(r => r.json()).catch(() => []),
        fetch('/api/chat/mechanic/conversations').then(r => r.json()).catch(() => [])
      ]);

      const userConversations = Array.isArray(userConvsRes) ? userConvsRes : [];
      const mechanicConversations = Array.isArray(mechanicConvsRes) ? mechanicConvsRes : [];

      // Process all conversations for new messages
      for (const conv of userConversations) {
        await processConversationMessages(conv, 'vizo');
      }
      for (const conv of mechanicConversations) {
        await processConversationMessages(conv, 'mechanic');
      }

      // Update sidebar unread counts
      updateSidebarBadges(userConversations, mechanicConversations);
    } catch (error) {
      console.error('[GlobalMessageListener] Error checking messages:', error);
    }
  }, [user?.id]);

  const processConversationMessages = useCallback(async (conv: any, tab: 'vizo' | 'mechanic') => {
    if (!conv?.id) return;

    try {
      const messagesRes = await fetch(`/api/chat/conversations/${conv.id}/messages`).then(r => r.json()).catch(() => []);
      const messages = Array.isArray(messagesRes) ? messagesRes : (messagesRes?.messages || []);
      if (!Array.isArray(messages) || messages.length === 0) return;

      const lastSeenId = lastSeenMessageIdsRef.current.get(conv.id);
      const lastMessageInConv = messages[messages.length - 1];

      // Check if there are new messages for this conversation
      if (!lastSeenId || lastMessageInConv.id !== lastSeenId) {
        // Find the new messages (those after the last seen)
        const newMessages = lastSeenId
          ? messages.filter((m: any) => {
              // Compare by creation time or ID to find messages after last seen
              const lastSeenMsg = messages.find((msg: any) => msg.id === lastSeenId);
              if (!lastSeenMsg) return true;
              return new Date(m.createdAt) > new Date(lastSeenMsg.createdAt);
            })
          : messages;

        // Update last seen message ID
        if (lastMessageInConv.id) {
          lastSeenMessageIdsRef.current.set(conv.id, lastMessageInConv.id);
        }

        // For messages where receiverId === currentUserId, update the conversation
        newMessages.forEach((msg: any) => {
          if (msg.receiverId === user?.id) {
            // Update conversation list cache
            updateConversationInCache(conv.id, tab, {
              lastMessage: msg.content || msg.type,
              lastMessageAt: msg.createdAt,
              unreadCount: (conv.unreadCount || 0) + 1
            });

            // Only mark as read if user is viewing THIS conversation
            if (activeConversation === conv.id && activeTab === tab) {
              markConversationAsRead(conv.id);
            }
          }
        });

        // Move conversation to top
        moveConversationToTop(conv.id, tab);
      }
    } catch (error) {
      console.error(`[GlobalMessageListener] Error processing conversation ${conv.id}:`, error);
    }
  }, [user?.id, activeConversation, activeTab]);

  const updateConversationInCache = useCallback((
    conversationId: string,
    tab: 'vizo' | 'mechanic',
    updates: Partial<ConversationPreview>
  ) => {
    const queryKey = tab === 'mechanic' ? '/api/chat/mechanic/conversations' : '/api/chat/conversations';
    
    queryClient.setQueryData([queryKey], (old: any) => {
      if (!Array.isArray(old)) return old;
      return old.map((conv: any) =>
        conv.id === conversationId
          ? {
              ...conv,
              ...updates,
              unreadCount: Math.max(0, updates.unreadCount || conv.unreadCount || 0)
            }
          : conv
      );
    });

    // Also update the messages cache to add unread indicator
    queryClient.setQueryData([queryKey, conversationId, 'messages'], (old: any) => {
      if (!Array.isArray(old)) return old;
      // Mark all messages as unread if we're not viewing this conversation
      if (!(activeConversation === conversationId && activeTab === tab)) {
        return old.map((msg: any) => ({ ...msg, isRead: 0 }));
      }
      return old;
    });
  }, [activeConversation, activeTab]);

  const markConversationAsRead = useCallback((conversationId: string) => {
    fetch(`/api/chat/conversations/${conversationId}/mark-read`, { method: 'POST' }).catch(() => {});
    
    // Update cache immediately for optimistic UI
    const queryKey = activeTab === 'mechanic' ? '/api/chat/mechanic/conversations' : '/api/chat/conversations';
    queryClient.setQueryData([queryKey], (old: any) => {
      if (!Array.isArray(old)) return old;
      return old.map((conv: any) =>
        conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv
      );
    });

    // Mark all messages as read
    queryClient.setQueryData([queryKey, conversationId, 'messages'], (old: any) => {
      if (!Array.isArray(old)) return old;
      return old.map((msg: any) => ({ ...msg, isRead: 1 }));
    });
  }, [activeTab]);

  const moveConversationToTop = useCallback((conversationId: string, tab: 'vizo' | 'mechanic') => {
    const queryKey = tab === 'mechanic' ? '/api/chat/mechanic/conversations' : '/api/chat/conversations';
    
    queryClient.setQueryData([queryKey], (old: any) => {
      if (!Array.isArray(old)) return old;
      
      const convIndex = old.findIndex((c: any) => c.id === conversationId);
      if (convIndex === -1) return old;
      
      // Move to top
      const updated = [...old];
      const [conv] = updated.splice(convIndex, 1);
      return [conv, ...updated];
    });
  }, []);

  const updateSidebarBadges = useCallback((userConvs: any[], mechanicConvs: any[]) => {
    const vizoUnread = userConvs.reduce((sum: number, c: any) => sum + (c.unreadCount || 0), 0);
    const mechanicUnread = mechanicConvs.reduce((sum: number, c: any) => sum + (c.unreadCount || 0), 0);
    
    // Update unread query keys for sidebar badges
    queryClient.setQueryData(['/api/chat/unread/vizo'], { count: vizoUnread });
    queryClient.setQueryData(['/api/chat/unread/mechanic'], { count: mechanicUnread });
  }, []);

  // Start polling on mount
  useEffect(() => {
    if (!user?.id) return;

    // Initial check
    checkForNewMessages();

    // Poll every 2 seconds
    pollingIntervalRef.current = setInterval(checkForNewMessages, 2000);

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [user?.id, checkForNewMessages]);
}
