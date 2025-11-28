import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Send, ArrowLeft, Wrench, Clock, Star, Users, Film, Heart, UserCheck, UserX, UserPlus } from "lucide-react";
import { format, isToday, isYesterday } from "date-fns";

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
  const [activeTab, setActiveTab] = useState<MessageTab>("vizo");
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: user } = useQuery<{ id: string }>({
    queryKey: ["/api/auth/user"],
  });

  const { data: conversations, isLoading: loadingConversations } = useQuery<Conversation[]>({
    queryKey: [activeTab === "vizo" ? "/messages/vizo" : "/messages/mechanics"],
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

  // Mock Vizo user count (can be replaced with API call)
  const vizoActiveUsers = 12400;

  // Fetch followers and following for current user (Vizo tab only)
  const { data: followers = [] } = useQuery<any[]>({
    queryKey: ["/api/users", user?.id, "followers"],
    enabled: !!user?.id && activeTab === "vizo",
  });

  const { data: following = [] } = useQuery<any[]>({
    queryKey: ["/api/users", user?.id, "following"],
    enabled: !!user?.id && activeTab === "vizo",
  });

  // Mock friend requests data
  const friendRequests = [
    { id: "1", firstName: "Alex", lastName: "Johnson", profileImage: null },
    { id: "2", firstName: "Sarah", lastName: "Chen", profileImage: null },
  ];

  const { data: chatData, isLoading: loadingMessages } = useQuery<{ conversation: any; messages: Message[] }>({
    queryKey: ["/api/chat/conversations", selectedConversation, "messages"],
    enabled: !!selectedConversation,
    refetchInterval: 5000,
  });

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", `/api/chat/conversations/${selectedConversation}/messages`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/conversations", selectedConversation, "messages"] });
      queryClient.invalidateQueries({ queryKey: [activeTab === "vizo" ? "/messages/vizo" : "/messages/mechanics"] });
      setMessageInput("");
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatData?.messages]);

  useEffect(() => {
    if (selectedConversation && inputRef.current) {
      inputRef.current.focus();
    }
  }, [selectedConversation]);

  const handleSendMessage = () => {
    if (messageInput.trim() && selectedConversation) {
      sendMutation.mutate(messageInput.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const messages = chatData?.messages || [];

  return (
    <div className="min-h-screen" style={{
      background: 'radial-gradient(ellipse at center, #111526 0%, #090a13 100%)'
    }}>
      <div className="max-w-7xl mx-auto h-screen flex flex-col">
        <div className="p-4 border-b border-border/30">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <MessageCircle className="h-7 w-7 text-cyan-400" />
              <h1 className="text-2xl font-bold">Messages</h1>
              <Badge variant="outline" className="ml-2 border-cyan-400/30 text-cyan-400">
                {conversations?.reduce((acc, c) => acc + c.unreadCount, 0) || 0} unread
              </Badge>
            </div>
            {activeTab === "mechanic" && (
              <Button 
                variant="outline" 
                onClick={() => setLocation("/marketplace")}
                className="border-cyan-400/30 hover:bg-cyan-400/10"
                data-testid="button-find-mechanics"
              >
                <Wrench className="h-4 w-4 mr-2" />
                Find Mechanics
              </Button>
            )}
          </div>
          
          {/* Tab Buttons */}
          <div className="flex gap-2">
            <Button
              onClick={() => { setActiveTab("vizo"); setSelectedConversation(null); }}
              className={`rounded-full transition-all flex items-center gap-2 ${
                activeTab === "vizo"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50"
                  : "bg-card/50 hover-elevate border border-border/30"
              }`}
              data-testid="tab-vizo-messages"
            >
              <Users className="h-4 w-4" />
              Vizo Messages
              <span className="text-xs opacity-75">({(vizoActiveUsers / 1000).toFixed(1)}k)</span>
              {vizoUnread > 0 && (
                <Badge className="h-5 px-1.5 bg-white/20 text-white text-xs" data-testid="badge-vizo-unread">
                  {vizoUnread > 9 ? "9+" : vizoUnread}
                </Badge>
              )}
            </Button>
            <Button
              onClick={() => { setActiveTab("mechanic"); setSelectedConversation(null); }}
              className={`rounded-full transition-all flex items-center gap-2 ${
                activeTab === "mechanic"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50"
                  : "bg-card/50 hover-elevate border border-border/30"
              }`}
              data-testid="tab-mechanic-messages"
            >
              <MessageCircle className="h-4 w-4" />
              Mechanic Messages
              {mechanicUnread > 0 && (
                <Badge className="h-5 px-1.5 bg-white/20 text-white text-xs" data-testid="badge-mechanic-unread">
                  {mechanicUnread > 9 ? "9+" : mechanicUnread}
                </Badge>
              )}
            </Button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className="w-96 border-r border-border/30 flex flex-col bg-card/30 overflow-auto">
            {/* Vizo-only sections at top */}
            {activeTab === "vizo" && (
              <>
                {/* Friend Requests Section */}
                {friendRequests.length > 0 && (
                  <div className="p-4 border-b border-border/20 space-y-3">
                    <div className="flex items-center gap-2">
                      <UserPlus className="h-4 w-4 text-cyan-400" />
                      <h3 className="font-semibold text-sm">Friend Requests ({friendRequests.length})</h3>
                    </div>
                    <div className="space-y-2">
                      {friendRequests.map(req => (
                        <div key={req.id} className="flex items-center justify-between p-2 rounded-lg bg-background/30 border border-border/20">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-xs">
                                {req.firstName[0]}{req.lastName[0]}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs font-medium">{req.firstName} {req.lastName}</span>
                          </div>
                          <div className="flex gap-1">
                            <Button size="icon" variant="ghost" className="h-7 w-7 hover-elevate" data-testid={`button-accept-${req.id}`}>
                              <UserCheck className="h-3.5 w-3.5 text-green-400" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-7 w-7 hover-elevate" data-testid={`button-deny-${req.id}`}>
                              <UserX className="h-3.5 w-3.5 text-red-400" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Connections Section */}
                <div className="p-4 border-b border-border/20 space-y-3">
                  <h3 className="font-semibold text-sm flex items-center gap-2">
                    <Heart className="h-4 w-4 text-cyan-400" />
                    Connections
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-400/20">
                      <div className="text-2xl font-bold text-cyan-400">{followers.length}</div>
                      <div className="text-xs text-muted-foreground">Followers</div>
                    </div>
                    <div className="p-3 rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-400/20">
                      <div className="text-2xl font-bold text-blue-400">{following.length}</div>
                      <div className="text-xs text-muted-foreground">Following</div>
                    </div>
                  </div>
                  {(followers.length > 0 || following.length > 0) && (
                    <div className="text-xs text-muted-foreground">
                      {followers.length > 0 && `${followers.length} follower${followers.length !== 1 ? 's' : ''}`}
                      {followers.length > 0 && following.length > 0 && " • "}
                      {following.length > 0 && `${following.length} following`}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Search and Messages List */}
            <div className="p-3 border-b border-border/20">
              <Input 
                placeholder="Search conversations..." 
                className="bg-background/50"
                data-testid="input-search-conversations"
              />
            </div>
            <ScrollArea className="flex-1">
              {loadingConversations ? (
                <div className="p-4 text-center text-muted-foreground">Loading conversations...</div>
              ) : !conversations?.length ? (
                <div className="p-6 text-center">
                  {activeTab === "vizo" ? (
                    <>
                      <Users className="h-10 w-10 mx-auto mb-3 opacity-30 text-cyan-400" />
                      <p className="font-medium">No messages yet</p>
                      <p className="text-sm text-muted-foreground mt-1">Start a conversation with Vizo creators or followers.</p>
                      <div className="flex flex-col gap-2 mt-6">
                        <Button 
                          className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white hover-elevate shadow-lg shadow-blue-500/20"
                          onClick={() => setLocation("/vizo")}
                          data-testid="button-browse-vizo"
                        >
                          <Film className="h-4 w-4 mr-2" />
                          Browse Vizo
                        </Button>
                        <Button 
                          variant="outline"
                          className="w-full border-cyan-400/30 hover-elevate"
                          onClick={() => setLocation("/vizo")}
                          data-testid="button-find-friends"
                        >
                          <Users className="h-4 w-4 mr-2" />
                          Find Friends
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-4">{(vizoActiveUsers / 1000).toFixed(1)}k users active on Vizo</p>
                    </>
                  ) : (
                    <>
                      <MessageCircle className="h-10 w-10 mx-auto mb-3 opacity-30" />
                      <p>No messages yet</p>
                      <p className="text-sm text-muted-foreground mt-1">Start a chat from a mechanic's profile</p>
                      <Button 
                        variant="outline" 
                        className="mt-4 border-cyan-400/30"
                        onClick={() => setLocation("/marketplace")}
                        data-testid="button-browse-mechanics"
                      >
                        Browse Mechanics
                      </Button>
                    </>
                  )}
                </div>
              ) : (
                conversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv.id)}
                    className={`w-full p-4 text-left hover-elevate transition-colors ${
                      selectedConversation === conv.id ? "bg-primary/10 border-l-2 border-primary" : ""
                    }`}
                    data-testid={`conversation-item-${conv.id}`}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="h-10 w-10 border border-border/30">
                        <AvatarImage src={conv.mechanic?.logoUrl || undefined} />
                        <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                          <Wrench className="h-5 w-5 text-cyan-400" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`truncate ${conv.unreadCount > 0 ? "font-semibold text-foreground" : "font-medium"}`}>
                            {conv.mechanic?.businessName || "Mechanic"}
                          </span>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {conv.unreadCount > 0 && (
                              <div className="h-2 w-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-400 shadow-lg shadow-cyan-400/50" data-testid={`unread-dot-${conv.id}`} />
                            )}
                            <span className="text-xs text-muted-foreground">
                              {formatConversationDate(new Date(conv.lastMessageAt))}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <span className={`text-sm ${conv.unreadCount > 0 ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                            {conv.unreadCount > 0 ? `${conv.unreadCount} unread message${conv.unreadCount > 1 ? "s" : ""}` : "No unread messages"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </ScrollArea>
          </div>

          <div className="flex-1 flex flex-col">
            {!selectedConversation ? (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-20" />
                  <p className="text-lg">Select a conversation</p>
                  <p className="text-sm mt-1">Choose a mechanic to view messages</p>
                </div>
              </div>
            ) : (
              <>
                <div className="p-4 border-b border-border/30 bg-card/50 flex items-center gap-3">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="md:hidden"
                    onClick={() => setSelectedConversation(null)}
                    data-testid="button-back-to-list"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                  <Avatar className="h-9 w-9 border border-border/30">
                    <AvatarImage src={chatData?.conversation?.mechanic?.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                      <Wrench className="h-4 w-4 text-cyan-400" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <span className="font-medium">
                      {chatData?.conversation?.mechanic?.shopName || "Mechanic"}
                    </span>
                    <div className="text-xs text-muted-foreground flex items-center gap-2">
                      {chatData?.conversation?.mechanic?.rating && (
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          {chatData.conversation.mechanic.rating.toFixed(1)}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatConversationDate(new Date(chatData?.conversation?.lastMessageAt || Date.now()))}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setLocation(`/mechanic/${chatData?.conversation?.mechanicId}`)}
                    className="border-cyan-400/30"
                    data-testid="button-view-profile"
                  >
                    View Profile
                  </Button>
                </div>

                <ScrollArea className="flex-1 p-4">
                  {loadingMessages ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      <div className="text-center">
                        <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-20" />
                        <p>No messages yet</p>
                        <p className="text-sm">Start the conversation!</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.map((msg) => {
                        const isMe = msg.sender?.id === user?.id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                            data-testid={`message-${msg.id}`}
                          >
                            <div className={`max-w-[70%] ${isMe ? "order-1" : ""}`}>
                              <div
                                className={`rounded-2xl px-4 py-2 ${
                                  isMe
                                    ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
                                    : "bg-card/80 border border-border/30"
                                }`}
                              >
                                <p className="break-words">{msg.content}</p>
                              </div>
                              <div className={`text-xs text-muted-foreground mt-1 ${isMe ? "text-right" : ""}`}>
                                {formatMessageDate(new Date(msg.createdAt))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </ScrollArea>

                <div className="p-4 border-t border-border/30 bg-card/30">
                  <div className="flex gap-3">
                    <Input
                      ref={inputRef}
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Type a message..."
                      className="flex-1 bg-background/50"
                      disabled={sendMutation.isPending}
                      data-testid="input-message"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!messageInput.trim() || sendMutation.isPending}
                      className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
                      data-testid="button-send-message"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
