import { useState, useEffect, useRef, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNotification } from "@/contexts/notification-context";
import { MessageCircle, Send, ArrowLeft, Wrench, Clock, Star, Users, Film, Check, CheckCheck, Plus, Trash2, TrashIcon, Wifi, WifiOff } from "lucide-react";
import { format, isToday, isYesterday } from "date-fns";
import { MentionAutocomplete } from "@/components/mention-autocomplete";
import { UserSearchResultCard } from "@/components/user-search-result-card";
import { FriendRequestPanel } from "@/components/friend-request-panel";
import { FriendRequestButton } from "@/components/friend-request-button";
import { FriendRequestModal } from "@/components/friend-request-modal";
import { FollowCircles } from "@/components/follow-circles";
import { EmojiPicker } from "@/components/emoji-picker";
import { BookingConfirmationMessageBox } from "@/components/booking-confirmation-message-box";
import { BookingReceiptMessage } from "@/components/booking-receipt-message";

type MessageTab = "vizo" | "mechanic";

interface Mechanic {
  id: string;
  businessName: string;
  logoUrl: string | null;
  phone: string | null;
}

interface Conversation {
  id: string;
  mechanicId: string;
  userId: string;
  bookingId: string | null;
  lastMessageAt: string;
  createdAt: string;
  mechanic: Mechanic | null;
  unreadCount: number;
  hasUnreadBookingConfirmation?: boolean;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type?: string;
  imageUrl?: string;
  isRead: number;
  readAt?: string | null;
  deliveredAt?: string | null;
  createdAt: string;
  sender: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  } | null;
}

function formatMessageDate(date: Date) {
  return format(date, "MMM dd, yyyy • h:mm a");
}

function formatConversationDate(date: Date) {
  if (isToday(date)) return format(date, "h:mm a");
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMM d");
}

export default function ChatPage() {
  const { toast } = useToast();
  const [location] = useLocation();
  const [, setLocation] = useLocation();
  const { addNotification, setActiveConversation, setActiveTab: setNotificationActiveTab } = useNotification();
  
  // ROUTING DETECTION: Determine default tab from URL
  const getDefaultTab = (): MessageTab => {
    if (location?.includes("/messages/mechanic")) return "mechanic";
    if (location?.includes("/messages/vizo")) return "vizo";
    return "vizo";
  };

  const [activeTab, setActiveTab] = useState<MessageTab>(getDefaultTab());
  const [vizoConversationId, setVizoConversationId] = useState<string | null>(null);
  const [mechanicConversationId, setMechanicConversationId] = useState<string | null>(null);
  const selectedConversation = activeTab === "vizo" ? vizoConversationId : mechanicConversationId;
  
  // Extract conversationId or mechanicId from query params
  useEffect(() => {
    if (!location) return;
    const params = new URLSearchParams(location.split("?")[1] || "");
    const convId = params.get("conversationId");
    const mechanicId = params.get("mechanic");
    
    if (convId) {
      if (activeTab === "mechanic") {
        setMechanicConversationId(convId);
      } else {
        setVizoConversationId(convId);
      }
    }
  }, [location, activeTab]);
  
  useEffect(() => {
    setActiveConversation(selectedConversation);
    setNotificationActiveTab(activeTab);
    
    // Clear unread badge when opening conversation
    if (selectedConversation) {
      try {
        apiRequest(`/api/chat/conversations/${selectedConversation}/mark-read`, "POST", {}).catch(() => {});
        // Immediately update UI state to clear unread count
        if (activeTab === "mechanic") {
          queryClient.setQueryData(["/messages/mechanics"], (old: any) => {
            if (!Array.isArray(old)) return old;
            return old.map((conv: any) => 
              conv.id === selectedConversation ? { ...conv, unreadCount: 0 } : conv
            );
          });
          // Refetch unread count to ensure accuracy
          queryClient.invalidateQueries({ queryKey: ["/api/chat/unread/mechanic"] });
        } else {
          queryClient.setQueryData(["/messages/vizo"], (old: any) => {
            if (!Array.isArray(old)) return old;
            return old.map((conv: any) => 
              conv.conversationId === selectedConversation ? { ...conv, unreadCount: 0 } : conv
            );
          });
          // Refetch unread count to ensure accuracy
          queryClient.invalidateQueries({ queryKey: ["/api/chat/unread/vizo"] });
        }
      } catch (e) {
        // Silently fail if endpoint doesn't exist
      }
    }
  }, [selectedConversation, activeTab, setActiveConversation, setNotificationActiveTab]);

  // Clear caches and reset state when tab switches
  useEffect(() => {
    setPrevMessagesCount(0);
    setVizoConversationId(null);
    setMechanicConversationId(null);
    queryClient.removeQueries({ queryKey: ["/api/vizo/messages"] });
    queryClient.removeQueries({ queryKey: ["/api/chat/conversations"] });
  }, [activeTab]);

  const [messageInput, setMessageInput] = useState("");
  const [mechanicOnline, setMechanicOnline] = useState(true);
  const [prevMessagesCount, setPrevMessagesCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});
  const [messageText, setMessageText] = useState("");
  const [suggestedUsers, setSuggestedUsers] = useState<any[]>([]);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [showFriendRequestModal, setShowFriendRequestModal] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const { data: user } = useQuery<{ id: string }>({
    queryKey: ["/api/auth/user"],
  });

  // WebSocket connection is handled by NotificationContext
  const { wsConnected, sendMarkRead } = useNotification();

  // SEPARATE QUERIES: Vizo conversations (removed polling - use manual refresh)
  const { data: vizoConversations = [], isLoading: loadingVizoConversations, refetch: refetchVizoConversations } = useQuery<any[]>({
    queryKey: ["/messages/vizo"],
    enabled: activeTab === "vizo",
  });

  // SEPARATE QUERIES: Mechanic conversations - FETCH ALL with no limit
  const { data: rawMechanicConversations = [], isLoading: loadingMechanicConversations, refetch: refetchMechanicConversations } = useQuery<any[]>({
    queryKey: ["/messages/mechanics"],
    enabled: activeTab === "mechanic",
    refetchInterval: 5000,
  });

  // DEDUPLICATION: Frontend deduplication to ensure only ONE conversation per mechanicId
  // (in case backend has stale duplicates, this is a defensive measure)
  const mechanicConversations = useMemo(() => {
    const dedupMap = new Map<string, any>();
    rawMechanicConversations.forEach((conv) => {
      const key = conv.mechanicId;
      if (!dedupMap.has(key)) {
        dedupMap.set(key, conv);
      }
    });
    return Array.from(dedupMap.values());
  }, [rawMechanicConversations]);

  // Handle mechanic parameter from URL to auto-select conversation
  useEffect(() => {
    if (!location || activeTab !== "mechanic" || !mechanicConversations.length) return;
    const params = new URLSearchParams(location.split("?")[1] || "");
    const mechanicId = params.get("mechanic");
    
    if (mechanicId) {
      const conversation = mechanicConversations.find((c: any) => c.mechanicId === mechanicId);
      if (conversation && mechanicConversationId !== conversation.id) {
        setMechanicConversationId(conversation.id);
      }
    }
  }, [location, activeTab, mechanicConversations, mechanicConversationId]);

  // Use the correct conversations array based on active tab
  const conversations = activeTab === "vizo" ? vizoConversations : mechanicConversations;
  const loadingConversations = activeTab === "vizo" ? loadingVizoConversations : loadingMechanicConversations;

  const { data: followCircles = [], isLoading: loadingCircles } = useQuery<any[]>({
    queryKey: ["/api/follows/following-with-profile"],
    enabled: activeTab === "vizo",
  });

  const { data: vizoUnread = 0 } = useQuery<number>({
    queryKey: ["/api/chat/unread/vizo"],
  });

  const { data: mechanicUnread = 0 } = useQuery<number>({
    queryKey: ["/api/chat/unread/mechanic"],
  });

  // Message sequencing: ensure messages are sorted by timestamp to prevent race conditions
  const { data: chatData = { messages: [] }, isLoading: loadingMessages, refetch: refetchMessages } = useQuery<any>({
    queryKey: [activeTab === "vizo" ? "/api/vizo/messages" : "/api/chat/conversations", selectedConversation, "messages"],
    queryFn: async () => {
      if (!selectedConversation) return { messages: [] };
      if (activeTab === "vizo") {
        const res = await fetch(`/api/vizo/messages/${selectedConversation}`);
        if (!res.ok) return { messages: [] };
        let messages = await res.json();
        // Filter: ONLY show Vizo messages (channel="vizo"), exclude system/booking messages
        messages = Array.isArray(messages) 
          ? messages.filter((m: any) => m.channel === "vizo" && m.type !== "system" && m.type !== "booking_receipt")
              .sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
          : [];
        return { messages };
      } else {
        const res = await fetch(`/api/chat/conversations/${selectedConversation}/messages`);
        if (!res.ok) return { messages: [] };
        const data = await res.json();
        // Mechanic messages: channel="mechanic" only
        const messages = Array.isArray(data.messages) 
          ? data.messages.filter((m: any) => m.channel === "mechanic")
              .sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
          : [];
        return { messages };
      }
    },
    enabled: !!selectedConversation,
  });

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      if (activeTab === "vizo") {
        const res = await apiRequest("POST", `/api/vizo/messages/${selectedConversation}`, { content });
        return res.json();
      } else {
        const res = await apiRequest("POST", `/api/chat/conversations/${selectedConversation}/messages`, { content });
        return res.json();
      }
    },
    onSuccess: async (message: any) => {
      const preview = messageInput.trim().slice(0, 50);
      // Show "Message Sent" toast only for mechanic messages, not vizo
      if (activeTab !== "vizo") {
        toast({
          title: "Message Sent",
          description: preview,
          duration: 3000,
        });
      }
      setMessageInput("");
      // Optimistically add message to cache - DO NOT refetch as it will overwrite this
      queryClient.setQueryData([activeTab === "vizo" ? "/api/vizo/messages" : "/api/chat/conversations", selectedConversation, "messages"], (old: any) => {
        if (!old || !old.messages) return old;
        return {
          ...old,
          messages: [...old.messages, { ...message, channel: activeTab === "vizo" ? "vizo" : "mechanic" }]
        };
      });
      // Invalidate conversation list so it refreshes next time (updates lastMessageAt, unread counts)
      if (activeTab === "vizo") {
        queryClient.invalidateQueries({ queryKey: ["/messages/vizo"] });
      } else {
        queryClient.invalidateQueries({ queryKey: ["/messages/mechanics"] });
      }
    },
    onError: (error: any) => {
      const errorMsg = error?.data?.error || error?.message || "Failed to send message";
      addNotification({ title: "Send failed", description: errorMsg, type: "error" });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: async (messageId: string) => {
      return fetch(`/api/chat/messages/${messageId}`, { method: "DELETE" }).then(r => r.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [activeTab === "vizo" ? "/api/vizo/messages" : "/api/chat/conversations", selectedConversation, "messages"] });
    },
  });

  const deleteConversationMutation = useMutation({
    mutationFn: async () => {
      return fetch(`/api/chat/conversations/${selectedConversation}`, { method: "DELETE" }).then(r => r.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [activeTab === "vizo" ? "/messages/vizo" : "/messages/mechanics"] });
      if (activeTab === "mechanic") {
        setMechanicConversationId(null);
      } else {
        setVizoConversationId(null);
      }
    },
  });

  // NOTIFICATION: Tab-aware with correct tab filtering and deduplication
  useEffect(() => {
    const messages = Array.isArray(chatData?.messages) ? chatData.messages : [];
    if (messages && messages.length > prevMessagesCount) {
      const newMessages = messages.slice(prevMessagesCount);
      const seenIds = new Set<string>();
      
      newMessages.forEach((msg: any) => {
        if (msg.senderId !== user?.id && !seenIds.has(msg.id)) {
          seenIds.add(msg.id);
          const senderName = msg.sender?.firstName || (msg.senderName || "Someone");
          addNotification({
            title: `Message from ${senderName}`,
            description: msg.content.substring(0, 50) + (msg.content.length > 50 ? "..." : ""),
            type: "info",
            duration: 4000,
          }, {
            skipIfConversationOpen: true,
            conversationId: selectedConversation || undefined,
            activeTab: activeTab,
          });

          if (!audioRef.current) {
            audioRef.current = new Audio("data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAAB9AAACABAAZGF0YQIAAAAAAA==");
          }
          audioRef.current.play().catch(() => {});
        }
      });

      setPrevMessagesCount(messages.length);
    }
    
    // Cleanup audio ref to prevent memory leaks
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [chatData?.messages, user?.id, addNotification, prevMessagesCount, activeTab]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatData]);

  useEffect(() => {
    if (selectedConversation && inputRef.current) {
      inputRef.current.focus();
      if (activeTab === "vizo") {
        apiRequest("POST", `/api/vizo/messages/${selectedConversation}/mark-read`, {}).catch(() => {});
      } else {
        apiRequest("POST", `/api/chat/${selectedConversation}/mark-read`, {}).catch(() => {});
      }
    }
  }, [selectedConversation, activeTab]);

  const handleSendMessage = () => {
    if (messageInput.trim() && selectedConversation) {
      sendMutation.mutate(messageInput.trim());
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedConversation) return;

    try {
      const formData = new FormData();
      formData.append("file", file);
      const endpoint = activeTab === "vizo" 
        ? `/api/vizo/messages/${selectedConversation}/upload`
        : `/api/chat/${selectedConversation}/upload`;
      
      const res = await fetch(endpoint, { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      
      const { imageUrl } = await res.json();
      const messagePayload = activeTab === "vizo"
        ? { content: "[Image]", type: "image", imageUrl }
        : { content: "[Image]", type: "image", imageUrl };
      
      if (activeTab === "vizo") {
        await apiRequest("POST", `/api/vizo/messages/${selectedConversation}`, messagePayload);
      } else {
        await apiRequest("POST", `/api/chat/conversations/${selectedConversation}/messages`, messagePayload);
      }
      
      await queryClient.invalidateQueries({ queryKey: [activeTab === "vizo" ? "/api/vizo/messages" : "/api/chat/conversations", selectedConversation, "messages"] });
    } catch (error) {
      addNotification({ title: "Image upload failed", description: "", type: "error" });
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleEmojiInsert = (emoji: string) => {
    setMessageInput(prev => prev + emoji);
  };

  const messages = Array.isArray(chatData) ? chatData : (Array.isArray(chatData?.messages) ? chatData.messages : []);
  
  const selectedFriend = activeTab === "vizo" && selectedConversation 
    ? conversations.find((c: any) => c.conversationId === selectedConversation)
    : null;

  const searchQuery_deb = useQuery({
    queryKey: ["/api/vizo/search-users", searchQuery],
    queryFn: async () => {
      if (!searchQuery || searchQuery.length < 2) return [];
      const res = await fetch(`/api/vizo/search-users?q=${encodeURIComponent(searchQuery)}`);
      return res.json();
    },
    enabled: !!searchQuery && searchQuery.length >= 2,
  });

  const suggestedQuery = useQuery({
    queryKey: ["/api/users/suggested"],
    queryFn: async () => {
      const res = await fetch("/api/users/suggested");
      if (!res.ok) return [];
      return res.json();
    },
  });

  const friendRequestsQuery = useQuery({
    queryKey: ["/api/friends/requests"],
    queryFn: async () => {
      const res = await fetch("/api/friends/requests");
      if (!res.ok) return [];
      const data = await res.json();
      return data;
    },
    enabled: activeTab === "vizo",
    refetchInterval: 10000,
  });

  useEffect(() => {
    if (activeTab === "vizo") {
      friendRequestsQuery.refetch();
    }
  }, [activeTab]);

  useEffect(() => {
    if (searchQuery_deb.data) setSearchResults(searchQuery_deb.data);
  }, [searchQuery_deb.data]);

  useEffect(() => {
    if (suggestedQuery.data) setSuggestedUsers(suggestedQuery.data);
  }, [suggestedQuery.data]);

  useEffect(() => {
    if (friendRequestsQuery.data) setPendingRequests(friendRequestsQuery.data);
  }, [friendRequestsQuery.data]);

  const followMutation = useMutation({
    mutationFn: (userId: string) => apiRequest("POST", "/api/vizo/follow", { followingId: userId }),
    onSuccess: (_, userId) => {
      setFollowingMap(p => ({ ...p, [userId]: true }));
      queryClient.invalidateQueries({ queryKey: ["/messages/vizo"] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      addNotification({ title: "Following! Chat ready.", description: "", duration: 2000 });
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: (userId: string) => apiRequest("POST", "/api/vizo/unfollow", { followingId: userId }),
    onSuccess: (_, userId) => {
      setFollowingMap(p => ({ ...p, [userId]: false }));
    },
  });

  const acceptRequestMutation = useMutation({
    mutationFn: (userId: string) => {
      return apiRequest("POST", `/api/friends/requests/${userId}/accept`, {});
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      friendRequestsQuery.refetch();
      addNotification({ title: "✓ Friend request accepted!", description: "", duration: 2000 });
    },
    onError: (error) => {
      addNotification({ title: "Failed to accept request", description: "", type: "error", duration: 3000 });
    },
  });

  const declineRequestMutation = useMutation({
    mutationFn: (userId: string) => {
      return apiRequest("POST", `/api/friends/requests/${userId}/decline`, {});
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      friendRequestsQuery.refetch();
      addNotification({ title: "Request declined", description: "", duration: 2000 });
    },
    onError: (error) => {
      addNotification({ title: "Failed to decline request", description: "", type: "error", duration: 3000 });
    },
  });

  const insertMention = (username: string) => {
    const lastAtIndex = messageText.lastIndexOf("@");
    if (lastAtIndex === -1) return;
    const before = messageText.substring(0, lastAtIndex);
    const after = messageText.substring(messageText.indexOf(" ", lastAtIndex) || messageText.length);
    setMessageText(before + "@" + username + after);
    setMentionOpen(false);
  };

  return (
    <div className="flex flex-row h-screen overflow-hidden" style={{
      background: 'linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 100%)'
    }}>
      <FriendRequestModal
        isOpen={showFriendRequestModal}
        onClose={() => setShowFriendRequestModal(false)}
        requests={pendingRequests}
        onAccept={(userId) => acceptRequestMutation.mutate(userId)}
        onDecline={(userId) => declineRequestMutation.mutate(userId)}
        isLoading={acceptRequestMutation.isPending || declineRequestMutation.isPending}
      />

      <div className="flex flex-row flex-1">
        <div style={{ width: '360px', minWidth: '360px', maxWidth: '360px', height: '100%', position: 'relative', overflow: 'auto', flexShrink: 0 }} className="border-r border-border/20 flex flex-col bg-background/50">
          {activeTab === "vizo" && (
            <FollowCircles
              circles={followCircles}
              selectedId={selectedConversation || undefined}
              onSelectCircle={async (userId) => {
                try {
                  const response = await apiRequest("POST", `/api/vizo/conversation/${userId}`, {}) as any;
                  if (response?.conversationId) {
                    setVizoConversationId(response.conversationId);
                    queryClient.invalidateQueries({ queryKey: ["/messages/vizo"] });
                  }
                } catch (error) {
                  addNotification({ title: "Failed to load conversation", description: "", type: "error" });
                }
              }}
              isLoading={loadingCircles}
            />
          )}

          {activeTab === "vizo" && pendingRequests.length > 0 && (
            <div className="relative z-20 border-b border-border/20">
              <FriendRequestPanel
                requests={pendingRequests}
                onAccept={(userId) => acceptRequestMutation.mutate(userId)}
                onDecline={(userId) => declineRequestMutation.mutate(userId)}
                isLoading={acceptRequestMutation.isPending || declineRequestMutation.isPending}
              />
            </div>
          )}

          {/* Tab Switcher */}
          <div className="px-4 pt-4 pb-2 border-b border-border/20">
            <div className="flex gap-2">
              <Button 
                size="sm" 
                variant={activeTab === "vizo" ? "default" : "outline"} 
                className="flex-1 text-xs" 
                onClick={() => setActiveTab("vizo")}
                data-testid="tab-vizo"
              >
                Vizo
              </Button>
              <Button 
                size="sm" 
                variant={activeTab === "mechanic" ? "default" : "outline"} 
                className="flex-1 text-xs"
                onClick={() => setActiveTab("mechanic")}
                data-testid="tab-mechanic"
              >
                Mechanic
              </Button>
            </div>
          </div>

          <div className="relative z-10 p-4 border-b border-border/20 bg-background/30">
            <Input 
              placeholder={activeTab === "vizo" ? "Search friends..." : "Search..."} 
              value={activeTab === "vizo" ? searchQuery : ""}
              onChange={(e) => activeTab === "vizo" && setSearchQuery(e.target.value)}
              className="h-10 bg-background/40 border-border/30 rounded-full text-sm"
              data-testid="input-search-conversations"
            />
          </div>

          <ScrollArea className="flex-1 relative z-0">
            {activeTab === "vizo" && searchQuery ? (
              <>
                {!Array.isArray(searchResults) || searchResults.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground text-sm">No users found</div>
                ) : (
                  <div className="space-y-2 p-4">
                    {searchResults.map((user: any) => (
                      <UserSearchResultCard
                        key={user.id}
                        user={user}
                        onFollow={() => followMutation.mutate(user.id)}
                        onMessage={async (userId) => {
                          try {
                            const response = await apiRequest("POST", `/api/vizo/conversation/${userId}`, {}) as any;
                            if (response?.conversationId) {
                              setVizoConversationId(response.conversationId);
                              queryClient.invalidateQueries({ queryKey: ["/messages/vizo"] });
                            }
                          } catch (error) {
                            addNotification({ title: "Failed to open conversation", description: "", type: "error" });
                          }
                        }}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : activeTab === "vizo" && suggestedUsers.length > 0 ? (
              <div className="p-4 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Suggested For You</p>
                  <div className="space-y-2">
                    {suggestedUsers.slice(0, 5).map((user) => (
                      <UserSearchResultCard
                        key={user.id}
                        user={user}
                        onFollow={() => followMutation.mutate(user.id)}
                        onMessage={async (userId) => {
                          try {
                            const response = await apiRequest("POST", `/api/vizo/conversation/${userId}`, {}) as any;
                            if (response?.conversationId) {
                              setVizoConversationId(response.conversationId);
                              queryClient.invalidateQueries({ queryKey: ["/messages/vizo"] });
                            }
                          } catch (error) {
                            addNotification({ title: "Failed to open conversation", description: "", type: "error" });
                          }
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : activeTab === "vizo" && !searchQuery && Array.isArray(conversations) ? (
              <div className="divide-y divide-border/20">
                {!Array.isArray(conversations) || (conversations.length === 0 && followCircles.length === 0) ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <p className="text-sm mb-4">Select a friend to start messaging</p>
                    <Button variant="outline" onClick={() => setLocation("/vizo")} className="text-xs" data-testid="button-browse-vizo">
                      Browse Vizo Feed
                    </Button>
                  </div>
                ) : conversations.length === 0 && followCircles.length > 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <p className="text-sm">Click a profile above to start messaging</p>
                  </div>
                ) : (
                  conversations.map((friend: any) => (
                    <button
                      key={friend.id}
                      onClick={() => {
                        if (friend.conversationId) {
                          setVizoConversationId(friend.conversationId);
                        }
                      }}
                      className={`w-full px-4 py-3 text-left transition-colors hover:bg-card/40 cursor-pointer ${
                        selectedConversation === friend.conversationId ? "bg-card/60" : ""
                      }`}
                      data-testid={`friend-message-${friend.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 flex-shrink-0">
                          <AvatarImage src={friend.profileImage || undefined} />
                          <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                            {(friend.firstName?.[0] || '?')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className={`text-sm truncate ${friend.unreadCount > 0 ? "font-semibold" : "font-medium"}`}>
                                {friend.firstName} {friend.lastName}
                              </span>
                              {friend.unreadCount > 0 && (
                                <Badge className="bg-blue-500 text-white text-xs font-semibold flex-shrink-0">
                                  {friend.unreadCount > 9 ? "9+" : friend.unreadCount}
                                </Badge>
                              )}
                            </div>
                            {friend.isVerified && (
                              <Badge className="text-xs flex-shrink-0">✓</Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">
                            {friend.lastMessage && typeof friend.lastMessage === 'string' 
                              ? friend.lastMessage.substring(0, 40) + (friend.lastMessage.length > 40 ? '...' : '') 
                              : 'No messages yet'}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            ) : activeTab === "mechanic" && loadingConversations ? (
              <div className="flex items-center justify-center h-20 text-muted-foreground text-sm">Loading...</div>
            ) : activeTab === "mechanic" && !conversations?.length ? (
              <div className="flex items-center justify-center h-20 text-muted-foreground text-sm">No mechanic messages</div>
            ) : activeTab === "mechanic" && (
              <div className="divide-y divide-border/20">
                {conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className={`w-full px-4 py-3 text-left transition-all duration-300 hover:bg-card/40 group ${
                      selectedConversation === conv.id ? "bg-card/60" : ""
                    }`}
                    style={conv.hasUnreadBookingConfirmation ? {
                      boxShadow: '0 0 12px rgba(0, 225, 255, 0.33)',
                      background: 'rgba(0, 225, 255, 0.05)'
                    } : undefined}
                    data-testid={`conversation-item-${conv.id}`}
                  >
                    <button
                      onClick={() => {
                        setMechanicConversationId(conv.id);
                        // Clear booking confirmation glow when clicking conversation
                        if (conv.hasUnreadBookingConfirmation) {
                          apiRequest("POST", `/api/chat/${conv.id}/mark-booking-read`, {})
                            .then(() => {
                              // Update local state to remove glow immediately
                              queryClient.setQueryData(["/messages/mechanics"], (old: any) => {
                                if (!Array.isArray(old)) return old;
                                return old.map((c: any) => 
                                  c.id === conv.id ? { ...c, hasUnreadBookingConfirmation: false } : c
                                );
                              });
                            })
                            .catch(() => {});
                        }
                      }}
                      className="w-full text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative flex-shrink-0">
                          <Avatar className="h-12 w-12 border border-border/30">
                            <AvatarImage src={conv.mechanic?.logoUrl || undefined} />
                            <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                              <Wrench className="h-5 w-5 text-cyan-400" />
                            </AvatarFallback>
                          </Avatar>
                          {conv.hasUnreadBookingConfirmation && (
                            <div 
                              className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full animate-pulse"
                              style={{ backgroundColor: '#00E1FF' }}
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className={`text-sm truncate ${conv.unreadCount > 0 || conv.hasUnreadBookingConfirmation ? "font-semibold" : "font-medium"}`}>
                                {conv.mechanic?.businessName || "Mechanic"}
                              </span>
                              {conv.unreadCount > 0 && (
                                <Badge className="bg-blue-500 text-white text-xs font-semibold flex-shrink-0">
                                  {conv.unreadCount > 9 ? "9+" : conv.unreadCount}
                                </Badge>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground flex-shrink-0">
                              {formatConversationDate(new Date(conv.lastMessageAt))}
                            </span>
                          </div>
                          <p className={`text-xs truncate ${conv.hasUnreadBookingConfirmation ? "text-cyan-400 font-medium" : "text-muted-foreground"}`}>
                            {conv.hasUnreadBookingConfirmation ? "New booking confirmation" : "Last message preview..."}
                          </p>
                        </div>
                      </div>
                    </button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConversationMutation.mutate();
                      }}
                      disabled={deleteConversationMutation.isPending}
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-red-400"
                      data-testid={`button-delete-chat-${conv.id}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Right Panel - Chat Window */}
        <div className="flex-1 flex flex-col" style={{ padding: '16px' }}>
          {!selectedConversation ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <p className="text-lg">{activeTab === "vizo" ? "Vizo Messages" : "Mechanic Messages"}</p>
                <p className="text-sm mt-2">{activeTab === "vizo" ? "Select a friend to start messaging" : "Select a mechanic to start messaging"}</p>
              </div>
            </div>
          ) : activeTab === "vizo" && selectedConversation ? (
            <div style={{ padding: '16px', background: 'linear-gradient(135deg, rgba(15,23,42,0.8), rgba(30,41,59,0.6))', border: '1px solid rgba(100,200,255,0.15)', borderRadius: '24px', boxShadow: '0 0 50px rgba(0,0,0,0.5) inset, 0 0 20px rgba(59,130,246,0.08)', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', minHeight: 0 }}>
              <div className="flex items-center justify-between pb-3 border-b border-blue-500/10 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={selectedFriend?.profileImage || undefined} />
                    <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-xs">
                      {(selectedFriend?.firstName?.[0] || '?')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-xs font-semibold">
                      {selectedFriend?.firstName} {selectedFriend?.lastName}
                    </p>
                    {selectedFriend?.isVerified && (
                      <p className="text-xs text-cyan-400">Verified</p>
                    )}
                  </div>
                  <div className="w-2 h-2 rounded-full bg-green-400 ml-2" />
                </div>
              </div>

              <ScrollArea className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
                <div className="pb-16" style={{ padding: '12px 16px' }}>
                  {loadingMessages ? (
                    <div className="flex items-center justify-center h-32">
                      <div className="animate-spin h-6 w-6 border-2 border-blue-500 border-t-transparent rounded-full" />
                    </div>
                  ) : !Array.isArray(messages) || messages.length === 0 ? (
                    <div className="flex items-center justify-center h-32 text-muted-foreground text-xs">
                      No messages yet. Start the conversation!
                    </div>
                  ) : (
                    <div className="space-y-1 flex flex-col">
                      {messages.map((msg: any, idx: number) => {
                        const isMe = msg.senderId === user?.id;
                        const isSystem = msg.type === "system";
                        const showTimestamp = idx === 0 || (messages[idx-1] && new Date(messages[idx-1].createdAt).getTime() - new Date(msg.createdAt).getTime() > 600000);
                        const msgTime = new Date(msg.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
                        
                        if (isSystem || msg.type === "booking_receipt") {
                          let isBookingReceipt = false;
                          let bookingData: any = null;
                          
                          // Check if this is a booking receipt by type or by parsing
                          try {
                            const parsed = JSON.parse(msg.content || '{}');
                            if (parsed.type === 'booking_receipt') {
                              isBookingReceipt = true;
                              bookingData = parsed;
                            }
                          } catch (e) {
                            // Not JSON, treat as normal system message
                          }
                          
                          return (
                            <div key={msg.id} data-testid={`message-${msg.id}`}>
                              {isBookingReceipt && bookingData ? (
                                <BookingReceiptMessage
                                  shop={bookingData.shop}
                                  address={bookingData.address}
                                  service={bookingData.service}
                                  vehicle={bookingData.vehicle}
                                  date={bookingData.date}
                                  time={bookingData.time}
                                  timestamp={msg.createdAt}
                                />
                              ) : (
                                <div className="flex justify-center py-3 px-2">
                                  <div className="bg-slate-700/30 border border-slate-600/50 rounded-lg px-3 py-2 text-xs text-slate-300 text-center max-w-sm">
                                    {msg.content || ''}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        }
                        
                        return (
                          <div key={msg.id} data-testid={`message-${msg.id}`} className="my-1">
                            {showTimestamp && (
                              <div className="flex justify-center py-2 mb-2">
                                <span className="text-xs text-muted-foreground">{format(new Date(msg.createdAt), "h:mm a")}</span>
                              </div>
                            )}
                            <div className={`flex ${isMe ? "justify-end" : "justify-start"} px-3 py-1 group`}>
                              <div
                                className={`max-w-xs break-words rounded-2xl px-4 py-2 text-sm message-card-gradient text-white`}
                              >
                                {msg.type === "image" && msg.imageUrl ? (
                                  <img src={msg.imageUrl} alt="Message" className="max-w-xs rounded-lg" style={{ maxHeight: '300px', objectFit: 'contain' }} />
                                ) : (
                                  <p className="break-words leading-snug">{msg.content || ''}</p>
                                )}
                              </div>
                              {isMe && (
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-6 w-6 ml-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={() => deleteMessageMutation.mutate(msg.id)}
                                  disabled={deleteMessageMutation.isPending}
                                  data-testid={`button-delete-message-${msg.id}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5 text-red-400" />
                                </Button>
                              )}
                            </div>
                            {isMe && msg.readAt && (
                              <div className="flex justify-end px-3 py-0.5">
                                <span className="text-xs text-muted-foreground">Read at {format(new Date(msg.readAt), 'h:mm a')}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>
              </ScrollArea>

              <div className="flex-shrink-0" style={{ padding: '12px 16px', borderTop: '1px solid rgba(100,200,255,0.1)' }}>
                <div style={{ background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(100,200,255,0.2)', borderRadius: '18px', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '8px', backdropFilter: 'blur(12px)' }}>
                  <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" data-testid="input-image-upload" />
                  <Button size="icon" onClick={() => fileInputRef.current?.click()} variant="ghost" className="h-7 w-7 text-cyan-400 hover:text-cyan-300" data-testid="button-upload-image">
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                  <Textarea
                    ref={textareaRef}
                    placeholder="Message…"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="resize-none border-0 bg-transparent text-xs p-0 focus-visible:ring-0 focus-visible:outline-none min-h-8 max-h-20 flex-1"
                    rows={1}
                    data-testid="input-message-vizo"
                  />
                  <EmojiPicker onEmojiSelect={handleEmojiInsert} />
                  <Button
                    size="icon"
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim() || sendMutation.isPending}
                    className="h-7 w-7 bg-blue-600 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/30"
                    data-testid="button-send-message-vizo"
                  >
                    <Send className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }`}</style>
            </div>
          ) : (
            <div style={{ padding: '16px', background: 'linear-gradient(135deg, rgba(15,23,42,0.8), rgba(30,41,59,0.6))', border: '1px solid rgba(100,200,255,0.15)', borderRadius: '24px', boxShadow: '0 0 50px rgba(0,0,0,0.5) inset, 0 0 20px rgba(59,130,246,0.08)', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', minHeight: 0 }}>
              <div className="flex items-center justify-between pb-3 border-b border-blue-500/10 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={chatData?.conversation?.mechanic?.logoUrl || undefined} />
                      <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                        <Wrench className="h-4 w-4 text-cyan-400" />
                      </AvatarFallback>
                    </Avatar>
                    <div className={`absolute bottom-0 right-0 h-2 w-2 rounded-full border border-background ${mechanicOnline ? 'bg-green-400' : 'bg-slate-500'}`} data-testid="status-indicator" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">
                      {chatData?.conversation?.mechanic?.businessName || "Mechanic"}
                    </p>
                    <p className="text-xs text-muted-foreground/80">
                      {mechanicOnline ? "Active" : "Offline"}
                    </p>
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => deleteConversationMutation.mutate()}
                  disabled={deleteConversationMutation.isPending}
                  className="h-6 w-6 text-red-400 hover:text-red-300"
                  data-testid="button-delete-conversation"
                  title="Delete entire conversation"
                >
                  <TrashIcon className="h-4 w-4" />
                </Button>
              </div>

              <ScrollArea className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
                <div className="pb-16" style={{ padding: '12px 16px' }}>
                  {loadingMessages ? (
                    <div className="flex items-center justify-center h-32">
                      <div className="animate-spin h-6 w-6 border-2 border-blue-500 border-t-transparent rounded-full" />
                    </div>
                  ) : !Array.isArray(messages) || messages.length === 0 ? (
                    <div className="flex items-center justify-center h-32 text-muted-foreground text-xs">
                      No messages yet. Start the conversation!
                    </div>
                  ) : (
                    <div className="space-y-1 flex flex-col">
                      {messages.map((msg: any, idx: number) => {
                        // For mechanic tab: use senderRole for proper bubble alignment
                        // Customer messages show on right, mechanic messages on left
                        const isMe = msg.senderRole === "customer" || msg.senderRole === "client";
                        
                        // Check if message is grouped with previous message (within 2 minutes)
                        const prevMsg = idx > 0 ? messages[idx - 1] : null;
                        const isGrouped = prevMsg &&
                          prevMsg.senderRole === msg.senderRole &&
                          (new Date(msg.createdAt).getTime() - new Date(prevMsg.createdAt).getTime()) < 120000;
                        
                        const showTimestamp = idx === 0 || (messages[idx-1] && new Date(messages[idx-1].createdAt).getTime() - new Date(msg.createdAt).getTime() > 600000);
                        
                        // Check for booking receipt messages - either by type field or by content structure
                        let bookingData: any = null;
                        if (msg.type === "booking_receipt" || msg.content?.startsWith('{"type":"booking_receipt"')) {
                          try {
                            const parsed = JSON.parse(msg.content || '{}');
                            if (parsed.type === 'booking_receipt') {
                              bookingData = parsed;
                            }
                          } catch (e) {
                            // Not JSON, treat as normal message
                          }
                        }
                        
                        if (bookingData) {
                          return (
                            <div key={msg.id} data-testid={`message-${msg.id}`}>
                              <BookingReceiptMessage
                                shop={bookingData.shop}
                                address={bookingData.address}
                                service={bookingData.service}
                                vehicle={bookingData.vehicle}
                                date={bookingData.date}
                                time={bookingData.time}
                                timestamp={msg.createdAt}
                              />
                            </div>
                          );
                        }
                        
                        return (
                          <div key={msg.id} data-testid={`message-${msg.id}`} className="message-bubble">
                            {showTimestamp && (
                              <div className="flex justify-center py-2">
                                <span className="message-timestamp">{format(new Date(msg.createdAt), "h:mm a")}</span>
                              </div>
                            )}
                            <div className={`flex ${isMe ? "justify-end" : "justify-start"} px-2 py-2 group items-end gap-2`} style={{ marginBottom: "0" }}>
                              {!isMe && !isGrouped && (
                                <Avatar className="h-6 w-6 border border-border/30 flex-shrink-0">
                                  <AvatarImage src={msg.sender?.profileImageUrl || undefined} />
                                  <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-xs">
                                    <User className="h-3 w-3 text-cyan-400" />
                                  </AvatarFallback>
                                </Avatar>
                              )}
                              {!isMe && isGrouped && <div className="w-6 flex-shrink-0" />}
                              <div className={`${isMe ? "user-message" : "ai-message"}`}>
                                {msg.type === "image" && msg.imageUrl ? (
                                  <img src={msg.imageUrl} alt="Message" className="max-w-xs rounded-lg" style={{ maxHeight: '300px', objectFit: 'contain' }} />
                                ) : (
                                  <p className="break-words">{msg.content || ''}</p>
                                )}
                                {isMe && (
                                  <div className="flex items-center justify-end gap-1 mt-0.5 text-xs opacity-70">
                                    {msg.readAt ? (
                                      <>
                                        <CheckCheck className="h-2.5 w-2.5" />
                                        <span className="text-xs opacity-50">Seen at {format(new Date(msg.readAt), 'h:mm a')}</span>
                                      </>
                                    ) : msg.deliveredAt ? (
                                      <Check className="h-2.5 w-2.5" />
                                    ) : (
                                      <Clock className="h-2.5 w-2.5" />
                                    )}
                                  </div>
                                )}
                                {!isMe && msg.createdAt && (
                                  <div className="flex items-center justify-end gap-1 mt-0.5 text-xs opacity-70">
                                    {msg.readAt ? (
                                      <CheckCheck className="h-2.5 w-2.5" data-testid={`read-receipt-${msg.id}`} />
                                    ) : msg.deliveredAt ? (
                                      <Check className="h-2.5 w-2.5" data-testid={`delivered-receipt-${msg.id}`} />
                                    ) : (
                                      <Check className="h-2.5 w-2.5" data-testid={`sent-receipt-${msg.id}`} />
                                    )}
                                  </div>
                                )}
                              </div>
                              {isMe && (
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={() => deleteMessageMutation.mutate(msg.id)}
                                  disabled={deleteMessageMutation.isPending}
                                  data-testid={`button-delete-message-${msg.id}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5 text-red-400" />
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>
              </ScrollArea>

              <div className="flex-shrink-0" style={{ padding: '12px 16px', borderTop: '1px solid rgba(100,200,255,0.1)' }}>
                <div style={{ background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(100,200,255,0.2)', borderRadius: '18px', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '8px', backdropFilter: 'blur(12px)' }}>
                  <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" data-testid="input-image-upload" />
                  <Button size="icon" onClick={() => fileInputRef.current?.click()} variant="ghost" className="h-7 w-7 text-cyan-400 hover:text-cyan-300" data-testid="button-upload-image">
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                  <Input
                    ref={inputRef}
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Message…"
                    className="flex-1 h-auto bg-transparent border-0 text-xs p-0 focus-visible:ring-0 focus-visible:outline-none min-h-8"
                    disabled={sendMutation.isPending}
                    data-testid="input-message-mechanic"
                  />
                  <EmojiPicker onEmojiSelect={handleEmojiInsert} />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim() || sendMutation.isPending}
                    size="icon"
                    className="h-7 w-7 bg-blue-600 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/30"
                    data-testid="button-send-message-mechanic"
                  >
                    <Send className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }`}</style>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
