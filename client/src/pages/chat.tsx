import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNotification } from "@/contexts/notification-context";
import { MessageCircle, Send, ArrowLeft, Wrench, Clock, Star, Users, Film, Check, CheckCheck, Plus } from "lucide-react";
import { format, isToday, isYesterday } from "date-fns";
import { MentionAutocomplete } from "@/components/mention-autocomplete";
import { UserSearchResultCard } from "@/components/user-search-result-card";
import { FriendRequestPanel } from "@/components/friend-request-panel";
import { FriendRequestButton } from "@/components/friend-request-button";
import { FriendRequestModal } from "@/components/friend-request-modal";
import { FollowCircles } from "@/components/follow-circles";
import { EmojiPicker } from "@/components/emoji-picker";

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
  if (isToday(date)) return format(date, "h:mm a");
  if (isYesterday(date)) return "Yesterday " + format(date, "h:mm a");
  return format(date, "MMM d, h:mm a");
}

function formatConversationDate(date: Date) {
  if (isToday(date)) return format(date, "h:mm a");
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMM d");
}

export default function ChatPage() {
  const [, setLocation] = useLocation();
  const { addNotification, setActiveConversation, setActiveTab: setNotificationActiveTab } = useNotification();
  const [activeTab, setActiveTab] = useState<MessageTab>("vizo");
  // CRITICAL SEPARATION: Independent conversation states for each tab
  const [vizoConversationId, setVizoConversationId] = useState<string | null>(null);
  const [mechanicConversationId, setMechanicConversationId] = useState<string | null>(null);
  const selectedConversation = activeTab === "vizo" ? vizoConversationId : mechanicConversationId;
  
  // Update active conversation and tab in notification context
  useEffect(() => {
    setActiveConversation(selectedConversation);
    setNotificationActiveTab(activeTab);
  }, [selectedConversation, activeTab, setActiveConversation, setNotificationActiveTab]);

  // CRITICAL: Clear cached messages and reset counter when tab switches to prevent message mixing
  useEffect(() => {
    setPrevMessagesCount(0); // Reset message counter immediately
    // Invalidate all message caches when tab changes
    queryClient.removeQueries({ queryKey: ["/api/vizo/messages"] });
    queryClient.removeQueries({ queryKey: ["/api/chat/conversations"] });
  }, [activeTab]);
  const [messageInput, setMessageInput] = useState("");
  const [mechanicOnline, setMechanicOnline] = useState(true);
  const [prevMessagesCount, setPrevMessagesCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const { data: user } = useQuery<{ id: string }>({
    queryKey: ["/api/auth/user"],
  });

  const { data: conversations = [], isLoading: loadingConversations } = useQuery<any[]>({
    queryKey: [activeTab === "vizo" ? "/messages/vizo" : "/messages/mechanics"],
    refetchInterval: 5000,
  });

  const { data: followCircles = [], isLoading: loadingCircles } = useQuery<any[]>({
    queryKey: ["/api/follows/following-with-profile"],
    enabled: activeTab === "vizo",
    refetchInterval: 10000,
  });

  // Fetch separate unread counts for tabs
  const { data: vizoUnread = 0 } = useQuery<number>({
    queryKey: ["/api/chat/unread/vizo"],
    refetchInterval: 5000,
  });

  const { data: mechanicUnread = 0 } = useQuery<number>({
    queryKey: ["/api/chat/unread/mechanic"],
    refetchInterval: 5000,
  });


  const { data: chatData = { messages: [] }, isLoading: loadingMessages } = useQuery<any>({
    queryKey: [activeTab === "vizo" ? "/api/vizo/messages" : "/api/chat/conversations", selectedConversation, "messages"],
    queryFn: async () => {
      if (!selectedConversation) return { messages: [] };
      if (activeTab === "vizo") {
        const res = await fetch(`/api/vizo/messages/${selectedConversation}`);
        if (!res.ok) return { messages: [] };
        const messages = await res.json();
        return { messages: Array.isArray(messages) ? messages : [] };
      } else {
        const res = await fetch(`/api/chat/conversations/${selectedConversation}/messages`);
        if (!res.ok) return { messages: [] };
        const data = await res.json();
        return data;
      }
    },
    enabled: !!selectedConversation,
    refetchInterval: 5000,
  });

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      if (activeTab === "vizo") {
        return apiRequest(`/api/vizo/messages/${selectedConversation}`, "POST", { content });
      } else {
        return apiRequest(`/api/chat/conversations/${selectedConversation}/messages`, "POST", { content });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [activeTab === "vizo" ? "/api/vizo/messages" : "/api/chat/conversations", selectedConversation, "messages"] });
      queryClient.invalidateQueries({ queryKey: [activeTab === "vizo" ? "/messages/vizo" : "/messages/mechanics"] });
      setMessageInput("");
    },
  });

  // Toast notifications for new messages + sound + read receipt
  useEffect(() => {
    const messages = Array.isArray(chatData?.messages) ? chatData.messages : [];
    if (messages && messages.length > prevMessagesCount) {
      const newMessages = messages.slice(prevMessagesCount);
      
      newMessages.forEach((msg: any) => {
        if (msg.senderId !== user?.id) {
          // Only notify if NOT already in this conversation AND on the same tab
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

          // Play sound notification
          if (!audioRef.current) {
            audioRef.current = new Audio("data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAAB9AAACABAAZGF0YQIAAAAAAA==");
          }
          audioRef.current.play().catch(() => {});
        }
      });

      setPrevMessagesCount(messages.length);
    }
  }, [chatData?.messages, user?.id, addNotification, prevMessagesCount]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatData]);

  useEffect(() => {
    if (selectedConversation && inputRef.current) {
      inputRef.current.focus();
      // Fetch actual mechanic online status from backend
      fetch(`/api/mechanics/${selectedConversation}/status`)
        .then(res => res.json())
        .then(data => setMechanicOnline(data?.online ?? true))
        .catch(() => setMechanicOnline(true)); // Default to online if fetch fails
      
      // Mark messages as read when conversation opens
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
        await apiRequest(`/api/vizo/messages/${selectedConversation}`, "POST", messagePayload);
      } else {
        await apiRequest(`/api/chat/conversations/${selectedConversation}/messages`, "POST", messagePayload);
      }
      
      queryClient.invalidateQueries({ queryKey: [activeTab === "vizo" ? "/api/vizo/messages" : "/api/chat/conversations", selectedConversation, "messages"] });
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
  
  // Get selected friend data from conversations list
  const selectedFriend = activeTab === "vizo" && selectedConversation 
    ? conversations.find((c: any) => c.conversationId === selectedConversation)
    : null;

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});
  const [messageText, setMessageText] = useState("");
  const [suggestedUsers, setSuggestedUsers] = useState<any[]>([]);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [showFriendRequestModal, setShowFriendRequestModal] = useState(false);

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
    refetchInterval: 10000, // Reduced from 3000ms for better performance
  });

  // Refetch friend requests when switching to Vizo tab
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
      // Refetch conversations to include new follow
      queryClient.invalidateQueries({ queryKey: ["/messages/vizo"] });
      // Refetch friend requests in case they accepted your follow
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
      // Invalidate and immediately refetch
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
    <div className="flex flex-col h-screen overflow-hidden" style={{
      background: 'linear-gradient(135deg, #0f0f1e 0%, #1a1a2e 100%)'
    }}>
      {/* Friend Request Modal */}
      <FriendRequestModal
        isOpen={showFriendRequestModal}
        onClose={() => setShowFriendRequestModal(false)}
        requests={pendingRequests}
        onAccept={(userId) => acceptRequestMutation.mutate(userId)}
        onDecline={(userId) => declineRequestMutation.mutate(userId)}
        isLoading={acceptRequestMutation.isPending || declineRequestMutation.isPending}
      />

      {/* Main Content - Two Column Layout */}
      <div className="flex flex-row h-screen">
        {/* Left Panel - Conversation List / Friend Search */}
        <div style={{ width: '360px', minWidth: '360px', maxWidth: '360px', height: '100vh', position: 'relative', overflow: 'auto', flexShrink: 0 }} className="border-r border-border/20 flex flex-col bg-background/50">
          {/* Follow Circles Bubble Bar - Top Left (Vizo Tab Only) */}
          {activeTab === "vizo" && (
            <FollowCircles
              circles={followCircles}
              selectedId={selectedConversation || undefined}
              onSelectCircle={async (userId) => {
                try {
                  // Get or create conversation with this user
                  const response = await apiRequest("POST", `/api/vizo/conversation/${userId}`, {}) as any;
                  if (response?.conversationId) {
                    setVizoConversationId(response.conversationId);
                    // Refetch conversations to include this user
                    queryClient.invalidateQueries({ queryKey: ["/messages/vizo"] });
                  }
                } catch (error) {
                  addNotification({ title: "Failed to load conversation", description: "", type: "error" });
                }
              }}
              isLoading={loadingCircles}
            />
          )}

          {/* Friend Requests Panel - Highest Visibility Below Bubble Bar */}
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

          {/* Vizo/Mechanic Segmented Control */}
          {activeTab === "vizo" && (
            <div className="px-4 pt-4">
              <div className="vizo-mechanic-switch">
                <button
                  className={`switch-btn ${!searchQuery ? "active" : ""}`}
                  data-view="vizo"
                  data-testid="switch-vizo-view"
                  onClick={() => setSearchQuery("")}
                >
                  Vizo
                </button>
                <button
                  className={`switch-btn ${searchQuery ? "active" : ""}`}
                  data-view="mechanic"
                  data-testid="switch-mechanic-view"
                  onClick={() => setSearchQuery("mechanic")}
                >
                  Mechanic
                </button>
              </div>
            </div>
          )}

          {/* Search Bar - Below Segmented Control */}
          <div className="relative z-10 p-4 border-b border-border/20 bg-background/30">
            <Input 
              placeholder={activeTab === "vizo" ? "Search friends..." : "Search..."} 
              value={activeTab === "vizo" ? searchQuery : ""}
              onChange={(e) => activeTab === "vizo" && setSearchQuery(e.target.value)}
              className="h-10 bg-background/40 border-border/30 rounded-full text-sm"
              data-testid="input-search-conversations"
            />
          </div>

          {/* Scrollable Content Area - Handles Search Results, Suggestions, and Friends List */}
          <ScrollArea className="flex-1 relative z-0">
            {/* Vizo Friend Search Results */}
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
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>

              {activeTab === "vizo" && !searchQuery && Array.isArray(conversations) ? (
                <div className="divide-y divide-border/20">
                  {!Array.isArray(conversations) || (conversations.length === 0 && followCircles.length === 0) ? (
                    <div className="p-6 text-center text-muted-foreground">
                      <p className="text-sm mb-4">No one to message yet</p>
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
                              <span className="text-sm font-medium truncate">
                                {friend.firstName} {friend.lastName}
                              </span>
                              {friend.isVerified && (
                                <Badge className="text-xs">✓</Badge>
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
              ) : activeTab === "vizo" && !searchQuery ? (
                <div className="p-6 text-center text-muted-foreground">
                  <p className="text-sm mb-4">Loading friends...</p>
                </div>
              ) : activeTab === "mechanic" && loadingConversations ? (
                <div className="flex items-center justify-center h-20 text-muted-foreground text-sm">Loading...</div>
              ) : activeTab === "mechanic" && !conversations?.length ? (
                <div className="flex items-center justify-center h-20 text-muted-foreground text-sm">No mechanic messages</div>
              ) : activeTab === "mechanic" && (
                <div className="divide-y divide-border/20">
                  {conversations.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => setMechanicConversationId(conv.id)}
                      className={`w-full px-4 py-3 text-left transition-colors hover:bg-card/40 ${
                        selectedConversation === conv.id ? "bg-card/60" : ""
                      }`}
                      data-testid={`conversation-item-${conv.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative flex-shrink-0">
                          <Avatar className="h-12 w-12 border border-border/30">
                            <AvatarImage src={conv.mechanic?.logoUrl || undefined} />
                            <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                              <Wrench className="h-5 w-5 text-cyan-400" />
                            </AvatarFallback>
                          </Avatar>
                          {conv.unreadCount > 0 && (
                            <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-blue-500 flex items-center justify-center">
                              <span className="text-xs font-semibold text-white">
                                {conv.unreadCount > 9 ? "9+" : conv.unreadCount}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className={`text-sm truncate ${conv.unreadCount > 0 ? "font-semibold" : "font-medium"}`}>
                              {conv.mechanic?.businessName || "Mechanic"}
                            </span>
                            <span className="text-xs text-muted-foreground flex-shrink-0">
                              {formatConversationDate(new Date(conv.lastMessageAt))}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground truncate">Last message preview...</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              </>
            )}
          </ScrollArea>
        </div>

        {/* Right Panel - Chat Window */}
        <div className="flex-1 flex flex-col h-screen" style={{ padding: '16px' }}>
          {activeTab === "vizo" && !selectedConversation ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <p className="text-lg">Vizo Messages</p>
                <p className="text-sm mt-2">Select a friend to start messaging</p>
              </div>
            </div>
          ) : activeTab === "mechanic" && !selectedConversation ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <p className="text-lg">Select a conversation</p>
                <p className="text-sm mt-2">Choose a mechanic to start messaging</p>
              </div>
            </div>
          ) : activeTab === "vizo" && selectedConversation ? (
            <div style={{ padding: '16px', background: 'linear-gradient(135deg, rgba(15,23,42,0.8), rgba(30,41,59,0.6))', border: '1px solid rgba(100,200,255,0.15)', borderRadius: '24px', boxShadow: '0 0 50px rgba(0,0,0,0.5) inset, 0 0 20px rgba(59,130,246,0.08)', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', minHeight: 0 }}>
              {/* Vizo Chat Header */}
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

              {/* Vizo Messages - Scrollable */}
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
                        const showTimestamp = idx === 0 || (messages[idx-1] && new Date(messages[idx-1].createdAt).getTime() - new Date(msg.createdAt).getTime() > 600000);
                        return (
                          <div key={msg.id} data-testid={`message-${msg.id}`}>
                            {showTimestamp && (
                              <div className="flex justify-center py-2">
                                <span className="text-xs text-muted-foreground/60">{format(new Date(msg.createdAt), "h:mm a")}</span>
                              </div>
                            )}
                            <div className={`flex ${isMe ? "justify-end" : "justify-start"} px-2`}>
                              <div style={{ maxWidth: '70%', marginLeft: isMe ? '0' : '8px', marginRight: isMe ? '8px' : '0' }}>
                                <div
                                  style={{ borderRadius: '18px', padding: msg.type === "image" ? '4px' : '8px 12px', animation: 'fadeIn 0.3s ease-in' }}
                                  className={`text-xs ${
                                    isMe
                                      ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/20"
                                      : "bg-slate-700/60 text-slate-100 border border-slate-600/30"
                                  }`}
                                >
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
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Vizo Message Input */}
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
                    className="resize-none border-0 bg-transparent text-xs p-0 focus-visible:ring-0 min-h-8 max-h-20 flex-1"
                    rows={1}
                    data-testid="input-message"
                  />
                  <EmojiPicker onEmojiSelect={handleEmojiInsert} />
                  <Button
                    size="icon"
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim() || sendMutation.isPending}
                    className="h-7 w-7 bg-blue-600 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/30"
                    data-testid="button-send-message"
                  >
                    <Send className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }`}</style>
            </div>
          ) : (
            <div style={{ padding: '16px', background: 'linear-gradient(135deg, rgba(15,23,42,0.8), rgba(30,41,59,0.6))', border: '1px solid rgba(100,200,255,0.15)', borderRadius: '24px', boxShadow: '0 0 50px rgba(0,0,0,0.5) inset, 0 0 20px rgba(59,130,246,0.08)', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', minHeight: 0 }}>
              {/* Mechanic Chat Header */}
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
              </div>

              {/* Messages - Scrollable */}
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
                        const isMe = activeTab === "vizo" ? msg.senderId === user?.id : msg.sender?.id === user?.id;
                        const showTimestamp = idx === 0 || (messages[idx-1] && new Date(messages[idx-1].createdAt).getTime() - new Date(msg.createdAt).getTime() > 600000);
                        return (
                          <div key={msg.id} data-testid={`message-${msg.id}`}>
                            {showTimestamp && (
                              <div className="flex justify-center py-2">
                                <span className="text-xs text-muted-foreground/60">{format(new Date(msg.createdAt), "h:mm a")}</span>
                              </div>
                            )}
                            <div className={`flex ${isMe ? "justify-end" : "justify-start"} px-2`}>
                              <div style={{ maxWidth: '70%', marginLeft: isMe ? '0' : '8px', marginRight: isMe ? '8px' : '0' }}>
                                <div
                                  style={{ borderRadius: '18px', padding: '8px 12px', animation: 'fadeIn 0.3s ease-in' }}
                                  className={`text-xs ${
                                    isMe
                                      ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/20"
                                      : "bg-slate-700/60 text-slate-100 border border-slate-600/30"
                                  }`}
                                >
                                  <p className="break-words">{msg.content || ''}</p>
                                  {isMe && (
                                    <div className="flex items-center justify-end gap-1 mt-0.5 text-xs opacity-70">
                                      {/* Delivery checkmarks */}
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
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Message Input */}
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
                    className="flex-1 h-auto bg-transparent border-0 text-xs p-0 focus-visible:ring-0 min-h-8"
                    disabled={sendMutation.isPending}
                    data-testid="input-message"
                  />
                  <EmojiPicker onEmojiSelect={handleEmojiInsert} />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim() || sendMutation.isPending}
                    size="icon"
                    className="h-7 w-7 bg-blue-600 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/30"
                    data-testid="button-send-message"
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

