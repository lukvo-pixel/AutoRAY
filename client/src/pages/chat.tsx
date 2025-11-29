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
import { useToast } from "@/hooks/use-toast";
import { MessageCircle, Send, ArrowLeft, Wrench, Clock, Star, Users, Film, Check, CheckCheck } from "lucide-react";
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
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<MessageTab>("vizo");
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [mechanicOnline, setMechanicOnline] = useState(true);
  const [prevMessagesCount, setPrevMessagesCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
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
    refetchInterval: 3000,
  });

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      if (activeTab === "vizo") {
        return apiRequest("POST", `/api/vizo/messages/${selectedConversation}`, { content });
      } else {
        return apiRequest("POST", `/api/chat/conversations/${selectedConversation}/messages`, { content });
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
        if (msg.sender?.id !== user?.id) {
          // Toast notification for incoming message
          const senderName = msg.sender?.firstName || "Mechanic";
          toast({
            title: `Message from ${senderName}`,
            description: msg.content.substring(0, 50) + (msg.content.length > 50 ? "..." : ""),
            duration: 4000,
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
  }, [chatData?.messages, user?.id, toast, prevMessagesCount]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatData]);

  useEffect(() => {
    if (selectedConversation && inputRef.current) {
      inputRef.current.focus();
      // Simulate mechanic online status
      setMechanicOnline(Math.random() > 0.3);
    }
  }, [selectedConversation]);

  const handleSendMessage = () => {
    if (messageInput.trim() && selectedConversation) {
      sendMutation.mutate(messageInput.trim());
      // Simulate typing response after a delay
      setTimeout(() => {
        setIsTyping(true);
        setTimeout(() => setIsTyping(false), Math.random() * 2000 + 1000);
      }, 500);
    }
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
      console.log("Friend requests fetched:", data);
      return data;
    },
    enabled: activeTab === "vizo",
    refetchInterval: 3000, // Very frequent polling for real-time feel
  });

  // Refetch friend requests when switching to Vizo tab and continuously
  useEffect(() => {
    if (activeTab === "vizo") {
      friendRequestsQuery.refetch();
      // Also refetch every 2 seconds in Vizo tab for real-time feel
      const interval = setInterval(() => {
        friendRequestsQuery.refetch();
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [activeTab, friendRequestsQuery]);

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
      toast({ title: "Following! Chat ready.", duration: 2000 });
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
      console.log("Accepting friend request from:", userId);
      return apiRequest("POST", `/api/friends/requests/${userId}/accept`, {});
    },
    onSuccess: (data) => {
      console.log("Accept success:", data);
      // Invalidate and immediately refetch
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      friendRequestsQuery.refetch();
      toast({ title: "✓ Friend request accepted!", duration: 2000 });
    },
    onError: (error) => {
      console.error("Accept error:", error);
      toast({ title: "Failed to accept request", variant: "destructive", duration: 3000 });
    },
  });

  const declineRequestMutation = useMutation({
    mutationFn: (userId: string) => {
      console.log("Declining friend request from:", userId);
      return apiRequest("POST", `/api/friends/requests/${userId}/decline`, {});
    },
    onSuccess: (data) => {
      console.log("Decline success:", data);
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      friendRequestsQuery.refetch();
      toast({ title: "Request declined", duration: 2000 });
    },
    onError: (error) => {
      console.error("Decline error:", error);
      toast({ title: "Failed to decline request", variant: "destructive", duration: 3000 });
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
      {/* Top Tab Bar */}
      <div className="chat-tabs flex items-center justify-between flex-shrink-0">
        <div className="flex">
          <button
            onClick={() => { setActiveTab("vizo"); setSelectedConversation(null); setSearchQuery(""); }}
            className={`tab ${activeTab === "vizo" ? "active" : ""}`}
            data-testid="tab-vizo-messages"
          >
            Vizo
          </button>
          <button
            onClick={() => { setActiveTab("mechanic"); setSelectedConversation(null); }}
            className={`tab ${activeTab === "mechanic" ? "active" : ""}`}
            data-testid="tab-mechanic-messages"
          >
            Mechanic
          </button>
        </div>

        {/* Friend Request Button - Visible in Vizo Tab */}
        {activeTab === "vizo" && (
          <FriendRequestButton
            pendingCount={pendingRequests.length}
            onClick={() => setShowFriendRequestModal(true)}
          />
        )}
      </div>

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
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Conversation List / Friend Search */}
        <div className="w-80 border-r border-border/20 flex flex-col bg-background/50 h-full overflow-hidden">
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
                    setSelectedConversation(response.conversationId);
                    // Refetch conversations to include this user
                    queryClient.invalidateQueries({ queryKey: ["/messages/vizo"] });
                  }
                } catch (error) {
                  console.error("Failed to load conversation:", error);
                  toast({ title: "Failed to load conversation", variant: "destructive" });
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
                            setSelectedConversation(friend.conversationId);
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
                      onClick={() => setSelectedConversation(conv.id)}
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
        <div className="flex-1 flex flex-col h-full overflow-hidden">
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
            <div style={{ margin: '20px 20px 0 20px', padding: '24px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', boxShadow: '0 0 35px rgba(0,0,0,0.4) inset, 0 0 20px rgba(0,150,255,0.15)', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
              {/* Vizo Chat Header */}
              <div className="flex items-center justify-between pb-4 border-b border-border/20 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={selectedFriend?.profileImage || undefined} />
                    <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                      {(selectedFriend?.firstName?.[0] || '?')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">
                      {selectedFriend?.firstName} {selectedFriend?.lastName}
                    </p>
                    {selectedFriend?.isVerified && (
                      <p className="text-xs text-blue-400">Verified</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Vizo Messages - Scrollable */}
              <ScrollArea className="flex-1 overflow-y-auto">
                <div className="pb-20" style={{ padding: '24px' }}>
                  {loadingMessages ? (
                    <div className="flex items-center justify-center h-32">
                      <div className="animate-spin h-6 w-6 border-2 border-blue-500 border-t-transparent rounded-full" />
                    </div>
                  ) : !Array.isArray(messages) || messages.length === 0 ? (
                    <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
                      No messages yet. Start the conversation!
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {messages.map((msg: any) => {
                        const isMe = msg.senderId === user?.id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                            data-testid={`message-${msg.id}`}
                          >
                            <div className={`${isMe ? "items-end" : "items-start"} flex flex-col`} style={{ maxWidth: '65%' }}>
                              <div
                                style={{ borderRadius: '14px', padding: '10px 14px' }}
                                className={`text-sm ${
                                  isMe
                                    ? "bg-gradient-to-br from-blue-600 to-blue-500 text-white"
                                    : "bg-gray-700 text-gray-100"
                                }`}
                              >
                                <p className="break-words">{msg.content || ''}</p>
                              </div>
                              {msg.createdAt && (
                                <div className={`flex items-center gap-1 text-xs text-muted-foreground mt-1 ${isMe ? "justify-end" : "justify-start"}`}>
                                  <span>{format(new Date(msg.createdAt), "h:mm a")}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      {isTyping && (
                        <div className="flex justify-start">
                          <div style={{ borderRadius: '14px', padding: '10px 14px' }} className="bg-gray-700">
                            <div className="flex gap-1">
                              <div className="h-2 w-2 rounded-full bg-gray-400 animate-bounce" />
                              <div className="h-2 w-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "0.1s" }} />
                              <div className="h-2 w-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "0.2s" }} />
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Vizo Message Input - Fixed at Bottom */}
              <div className="flex-shrink-0" style={{ position: 'relative', padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.2)' }}>
                <div className="flex justify-center">
                  <div style={{ width: '92%', maxWidth: '820px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', padding: '12px 18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Textarea
                      ref={inputRef}
                      placeholder="Message…"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      className="resize-none border-0 bg-transparent text-sm p-0 focus-visible:ring-0 min-h-10 max-h-24 flex-1"
                      rows={1}
                      data-testid="input-message"
                    />
                    <EmojiPicker onEmojiSelect={handleEmojiInsert} />
                    <Button
                      size="icon"
                      variant="default"
                      onClick={handleSendMessage}
                      disabled={!messageInput.trim() || sendMutation.isPending}
                      className="h-9 w-9"
                      data-testid="button-send-message"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ margin: '20px 20px 0 20px', padding: '24px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', boxShadow: '0 0 35px rgba(0,0,0,0.4) inset, 0 0 20px rgba(0,150,255,0.15)', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
              {/* Mechanic Chat Header */}
              <div className="flex items-center justify-between pb-4 border-b border-border/20 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={chatData?.conversation?.mechanic?.logoUrl || undefined} />
                      <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                        <Wrench className="h-5 w-5 text-cyan-400" />
                      </AvatarFallback>
                    </Avatar>
                    <div className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background ${mechanicOnline ? 'bg-green-500' : 'bg-gray-500'}`} data-testid="status-indicator" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">
                      {chatData?.conversation?.mechanic?.businessName || "Mechanic"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {mechanicOnline ? "Active now" : "Inactive"}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setLocation(`/mechanic/${chatData?.conversation?.mechanicId}`)}
                  className="text-xs"
                  data-testid="button-view-profile"
                >
                  View Profile
                </Button>
              </div>

              {/* Messages - Scrollable */}
              <ScrollArea className="flex-1 overflow-y-auto">
                <div className="pb-20" style={{ padding: '24px' }}>
                  {loadingMessages ? (
                    <div className="flex items-center justify-center h-32">
                      <div className="animate-spin h-6 w-6 border-2 border-blue-500 border-t-transparent rounded-full" />
                    </div>
                  ) : !Array.isArray(messages) || messages.length === 0 ? (
                    <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
                      No messages yet. Start the conversation!
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {messages.map((msg: any) => {
                        const isMe = activeTab === "vizo" ? msg.senderId === user?.id : msg.sender?.id === user?.id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                            data-testid={`message-${msg.id}`}
                          >
                            <div className={`${isMe ? "items-end" : "items-start"} flex flex-col`} style={{ maxWidth: '65%' }}>
                              <div
                                style={{ borderRadius: '14px', padding: '10px 14px' }}
                                className={`text-sm ${
                                  isMe
                                    ? "bg-gradient-to-br from-blue-600 to-blue-500 text-white"
                                    : "bg-gray-700 text-gray-100"
                                }`}
                              >
                                <p className="break-words">{msg.content || ''}</p>
                              </div>
                              {msg.createdAt && (
                                <div className={`flex items-center gap-1 text-xs text-muted-foreground mt-1 ${isMe ? "justify-end" : "justify-start"}`}>
                                  <span>{format(new Date(msg.createdAt), "h:mm a")}</span>
                                  {isMe && (
                                    msg.readAt ? (
                                      <CheckCheck className="h-3 w-3 text-blue-400" data-testid={`read-receipt-${msg.id}`} />
                                    ) : msg.deliveredAt ? (
                                      <Check className="h-3 w-3" data-testid={`delivered-receipt-${msg.id}`} />
                                    ) : (
                                      <Check className="h-3 w-3 text-gray-500" data-testid={`sent-receipt-${msg.id}`} />
                                    )
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      {/* Typing Indicator */}
                      {isTyping && (
                        <div className="flex justify-start">
                          <div style={{ borderRadius: '14px', padding: '10px 14px' }} className="bg-gray-700">
                            <div className="flex items-center gap-1.5">
                              <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0s' }} />
                              <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0.2s' }} />
                              <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0.4s' }} />
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Message Input - Fixed at Bottom */}
              <div className="flex-shrink-0" style={{ position: 'relative', padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.2)' }}>
                <div className="flex justify-center">
                  <div style={{ width: '92%', maxWidth: '820px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', padding: '12px 18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Input
                      ref={inputRef}
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Message…"
                      className="flex-1 h-auto bg-transparent border-0 text-sm p-0 focus-visible:ring-0 min-h-10"
                      disabled={sendMutation.isPending}
                      data-testid="input-message"
                    />
                    <EmojiPicker onEmojiSelect={handleEmojiInsert} />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!messageInput.trim() || sendMutation.isPending}
                      size="icon"
                      className="h-9 w-9"
                      data-testid="button-send-message"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

