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
import { MessageCircle, Send, ArrowLeft, Wrench, Clock, Star, Users, Film } from "lucide-react";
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
  const [isTyping, setIsTyping] = useState(false);
  const [mechanicOnline, setMechanicOnline] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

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

  // Play sound notification on new message
  useEffect(() => {
    if (chatData?.messages && chatData.messages.length > 0) {
      const lastMessage = chatData.messages[chatData.messages.length - 1];
      if (lastMessage.sender?.id !== user?.id) {
        // Play notification sound for incoming message
        if (!audioRef.current) {
          audioRef.current = new Audio("data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAAB9AAACABAAZGF0YQIAAAAAAA==");
        }
        audioRef.current.play().catch(() => {});
      }
    }
  }, [chatData?.messages, user?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatData?.messages]);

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

  const messages = chatData?.messages || [];

  return (
    <div className="min-h-screen" style={{
      background: 'radial-gradient(ellipse at center, #111526 0%, #090a13 100%)'
    }}>
      <div className="max-w-7xl mx-auto h-screen flex flex-col">
        {/* Header */}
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

        {/* Main Chat Layout */}
        <div className="flex flex-1 overflow-hidden">
          <div className="w-96 border-r border-border/30 flex flex-col bg-card/30">
            {/* Search - Show only when conversations exist */}
            {conversations && conversations.length > 0 && (
              <div className="p-3 border-b border-border/20">
                <Input 
                  placeholder="Search conversations..." 
                  className="bg-background/50"
                  data-testid="input-search-conversations"
                />
              </div>
            )}

            {/* Messages List */}
            <ScrollArea className="flex-1">
              {loadingConversations ? (
                <div className="p-4 text-center text-muted-foreground">Loading conversations...</div>
              ) : !conversations?.length ? (
                <div className="p-6 text-center" />  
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

          {/* Chat Window */}
          <div className="flex-1 flex flex-col">
            {activeTab === "vizo" ? (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Users className="h-16 w-16 mx-auto mb-4 opacity-20 text-cyan-400" />
                  <p className="text-lg font-medium">Vizo Messages</p>
                  <p className="text-sm mt-1">Social feed interactions only.</p>
                  {!conversations?.length && (
                    <div className="flex flex-col gap-2 mt-6">
                      <Button 
                        className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white hover-elevate"
                        onClick={() => setLocation("/vizo")}
                        data-testid="button-browse-vizo-featured"
                      >
                        <Film className="h-4 w-4 mr-2" />
                        Browse Vizo Feed
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ) : !selectedConversation ? (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-20" />
                  <p className="text-lg font-medium">Mechanic Messages</p>
                  <p className="text-sm mt-1">Chat with your mechanic about bookings and service updates.</p>
                  <p className="text-sm text-muted-foreground mt-2">No messages yet. Your conversations will appear after booking a service.</p>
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
                  <div className="relative">
                    <Avatar className="h-9 w-9 border border-border/30">
                      <AvatarImage src={chatData?.conversation?.mechanic?.profileImageUrl || undefined} />
                      <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                        <Wrench className="h-4 w-4 text-cyan-400" />
                      </AvatarFallback>
                    </Avatar>
                    {/* Online Status Indicator */}
                    <div className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border border-background ${mechanicOnline ? 'bg-green-500 shadow-lg shadow-green-500/50' : 'bg-gray-500'}`} data-testid="status-indicator" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {chatData?.conversation?.mechanic?.shopName || "Mechanic"}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-400">
                        {mechanicOnline ? "Online" : "Offline"}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-2">
                      {chatData?.conversation?.mechanic?.rating && typeof chatData.conversation.mechanic.rating === "number" && (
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
                                className={`rounded-[18px] px-4 py-2 ${
                                  isMe
                                    ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
                                    : "bg-slate-700/50 border border-border/30"
                                }`}
                              >
                                <p className="break-words text-sm">{msg.content}</p>
                              </div>
                              {isMe && (
                                <div className="text-xs text-cyan-400 mt-1 text-right flex items-center justify-end gap-1">
                                  <span>{formatMessageDate(new Date(msg.createdAt))}</span>
                                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                                  </svg>
                                </div>
                              )}
                              {!isMe && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  {formatMessageDate(new Date(msg.createdAt))}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      {/* Typing Indicator */}
                      {isTyping && (
                        <div className="flex justify-start">
                          <div className="max-w-[70%]">
                            <div className="rounded-[18px] px-4 py-3 bg-slate-700/50 border border-border/30">
                              <div className="flex items-center gap-1.5">
                                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0s' }} />
                                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0.2s' }} />
                                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0.4s' }} />
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">Mechanic is typing...</div>
                          </div>
                        </div>
                      )}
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

