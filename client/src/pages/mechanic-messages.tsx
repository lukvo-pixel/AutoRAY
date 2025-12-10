import { useState, useEffect, useRef, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Send, ArrowLeft, User, Clock, Search, Trash2, Inbox } from "lucide-react";
import { format, isToday, isYesterday } from "date-fns";
import { BookingConfirmationCard } from "@/components/booking-confirmation-card";

interface ConversationUser {
  id: string;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
}

interface Conversation {
  id: string;
  mechanicId: string;
  userId: string;
  bookingId: string | null;
  lastMessageAt: string;
  createdAt: string;
  user: ConversationUser | null;
  unreadCount: number;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  isRead: number;
  createdAt: string;
  sender: ConversationUser | null;
  type?: string;
}

function formatMessageDate(date: Date) {
  return format(date, "MMM dd, yyyy • h:mm a");
}

function formatConversationDate(date: Date) {
  if (isToday(date)) return format(date, "h:mm a");
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMM d");
}

export default function MechanicMessagesPage() {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Get current logged-in mechanic's user ID (NOT mechanic profile ID)
  const { data: currentMechanic } = useQuery<{ id: string }>({
    queryKey: ["/api/auth/user"],
  });

  const { data: conversations, isLoading: loadingConversations } = useQuery<Conversation[]>({
    queryKey: ["/api/chat/mechanic/conversations"],
  });

  const { data: chatData, isLoading: loadingMessages } = useQuery<{ conversation: any; messages: Message[] }>({
    queryKey: ["/api/chat/conversations", selectedConversation, "messages"],
    enabled: !!selectedConversation,
  });

  const selectedConv = conversations?.find(c => c.id === selectedConversation);

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!selectedConversation) throw new Error("No conversation selected");
      return apiRequest("POST", `/api/chat/conversations/${selectedConversation}/messages`, { content });
    },
    onSuccess: () => {
      setMessageInput("");
      queryClient.invalidateQueries({ queryKey: ["/api/chat/conversations", selectedConversation, "messages"] });
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    },
  });

  const deleteConversationMutation = useMutation({
    mutationFn: async () => {
      if (!selectedConversation) return;
      return apiRequest("DELETE", `/api/chat/conversations/${selectedConversation}`, {});
    },
    onSuccess: () => {
      setSelectedConversation(null);
      queryClient.invalidateQueries({ queryKey: ["/api/chat/mechanic/conversations"] });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatData?.messages]);

  useEffect(() => {
    if (inputRef.current && selectedConversation && !loadingMessages) {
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

  const currentUser = chatData?.conversation?.mechanic;
  const messages = chatData?.messages || [];

  // Categorize conversations
  const directMessages = (conversations || []).filter(c => !c.bookingId);
  const bookingUpdates = (conversations || []).filter(c => c.bookingId);

  const filteredConversations = (conversations || []).filter(c =>
    !searchQuery || 
    `${c.user?.firstName} ${c.user?.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', height: '100%', width: '100%', gap: 0 }} className="bg-background text-foreground overflow-hidden">
      {/* LEFT SIDEBAR */}
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }} className="border-r border-border/30 bg-card/30">
        {/* Header */}
        <div style={{ flexShrink: 0, padding: '1rem', borderBottom: '1px solid hsl(var(--border)/0.3)' }}>
          <h2 className="text-sm font-semibold text-white/80 mb-3">Customer Conversations</h2>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-background/50 border-border/30 h-8"
              data-testid="input-search-customers"
            />
          </div>
        </div>

        {/* Conversations List */}
        <ScrollArea style={{ flex: 1, overflow: 'auto' }}>
          {loadingConversations ? (
            <div style={{ padding: '1rem', textAlign: 'center' }} className="text-muted-foreground">Loading conversations...</div>
          ) : filteredConversations.length === 0 ? (
            <div style={{ padding: '1.5rem', textAlign: 'center' }} className="text-muted-foreground">
              <MessageCircle className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>{searchQuery ? "No customers found" : "No messages yet"}</p>
              <p className="text-sm mt-1">{searchQuery ? "Try adjusting your search" : "Customer conversations will appear here"}</p>
            </div>
          ) : (
            <div>
              {directMessages.length > 0 && (
                <>
                  <div style={{ padding: '1rem 1rem 0.5rem' }}>
                    <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wide">Direct Messages</h3>
                  </div>
                  {directMessages.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => setSelectedConversation(conv.id)}
                      className={`w-full p-4 text-left hover-elevate transition-all duration-300 group flex items-start gap-3 ${
                        selectedConversation === conv.id 
                          ? "bg-primary/10 border-l-2 border-primary" 
                          : conv.unreadCount > 0
                          ? "bg-cyan-500/5 border-l-2 border-cyan-500/50"
                          : "border-l-2 border-transparent"
                      }`}
                      data-testid={`button-conversation-${conv.id}`}
                    >
                      <Avatar className="h-9 w-9 flex-shrink-0 border border-border/30">
                        <AvatarImage src={conv.user?.profileImageUrl || undefined} />
                        <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                          <User className="h-4 w-4 text-cyan-400" />
                        </AvatarFallback>
                      </Avatar>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="flex items-center justify-between">
                          <span className="font-medium truncate">
                            {conv.user?.firstName} {conv.user?.lastName}
                          </span>
                          {conv.unreadCount > 0 && (
                            <Badge variant="outline" className="ml-2 border-cyan-400/30 text-cyan-400 flex-shrink-0">
                              {conv.unreadCount}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{formatConversationDate(new Date(conv.lastMessageAt))}</p>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedConversation(conv.id);
                          deleteConversationMutation.mutate();
                        }}
                        disabled={deleteConversationMutation.isPending}
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-red-400 flex-shrink-0"
                        data-testid={`button-delete-chat-${conv.id}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </button>
                  ))}
                </>
              )}
              {bookingUpdates.length > 0 && (
                <>
                  <div style={{ padding: '1rem 1rem 0.5rem' }}>
                    <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wide">Booking Updates</h3>
                  </div>
                  {bookingUpdates.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => setSelectedConversation(conv.id)}
                      className={`w-full p-4 text-left hover-elevate transition-all duration-300 group flex items-start gap-3 ${
                        selectedConversation === conv.id 
                          ? "bg-primary/10 border-l-2 border-primary" 
                          : conv.unreadCount > 0
                          ? "bg-amber-500/5 border-l-2 border-amber-500/50"
                          : "border-l-2 border-transparent"
                      }`}
                      data-testid={`button-conversation-${conv.id}`}
                    >
                      <Avatar className="h-9 w-9 flex-shrink-0 border border-border/30">
                        <AvatarImage src={conv.user?.profileImageUrl || undefined} />
                        <AvatarFallback className="bg-gradient-to-br from-amber-500/20 to-orange-500/20">
                          <User className="h-4 w-4 text-amber-400" />
                        </AvatarFallback>
                      </Avatar>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="flex items-center justify-between">
                          <span className="font-medium truncate">
                            {conv.user?.firstName} {conv.user?.lastName}
                          </span>
                          {conv.unreadCount > 0 && (
                            <Badge variant="outline" className="ml-2 border-amber-400/30 text-amber-400 flex-shrink-0">
                              {conv.unreadCount}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{formatConversationDate(new Date(conv.lastMessageAt))}</p>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedConversation(conv.id);
                          deleteConversationMutation.mutate();
                        }}
                        disabled={deleteConversationMutation.isPending}
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-red-400 flex-shrink-0"
                        data-testid={`button-delete-chat-${conv.id}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* RIGHT MAIN AREA */}
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        {!selectedConversation ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }} className="text-muted-foreground">
            <div className="text-center">
              <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-20" />
              <p className="text-lg">Select a conversation</p>
              <p className="text-sm mt-1">Choose a customer to view messages</p>
            </div>
          </div>
        ) : (
          <>
            {/* HEADER */}
            <div style={{ flexShrink: 0, padding: '1rem', borderBottom: '1px solid hsl(var(--border)/0.3)', display: 'flex', alignItems: 'center', gap: '0.75rem' }} className="bg-card/50">
              <Button 
                variant="ghost" 
                size="icon" 
                className="md:hidden"
                onClick={() => setSelectedConversation(null)}
                data-testid="button-back-to-list"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <Avatar className="h-9 w-9 border border-border/30 flex-shrink-0">
                <AvatarImage src={chatData?.conversation?.user?.profileImageUrl || undefined} />
                <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                  <User className="h-4 w-4 text-cyan-400" />
                </AvatarFallback>
              </Avatar>
              <div>
                <span className="font-medium">
                  {chatData?.conversation?.user?.firstName || "Customer"} {chatData?.conversation?.user?.lastName || ""}
                </span>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Last active {formatConversationDate(new Date(chatData?.conversation?.lastMessageAt || Date.now()))}
                </div>
              </div>
            </div>

            {/* MESSAGES AREA */}
            <ScrollArea style={{ flex: 1, padding: '1rem', overflow: 'auto' }}>
              {loadingMessages ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
                </div>
              ) : messages.length === 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }} className="text-muted-foreground">
                  <div className="text-center">
                    <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p>No messages yet</p>
                    <p className="text-sm">Start the conversation!</p>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {messages.map((msg: any, idx: number) => {
                    const isSentByCurrentUser = msg.senderId === currentMechanic?.id;
                    const isGrouped = idx > 0 && 
                      messages[idx - 1].senderId === msg.senderId &&
                      Math.abs(new Date(msg.createdAt).getTime() - new Date(messages[idx - 1].createdAt).getTime()) < 120000;
                    
                    let bookingData: any = null;
                    
                    if (msg.type === "booking_receipt" || msg.content?.startsWith('{"type":"booking_receipt"')) {
                      try {
                        const parsed = JSON.parse(msg.content);
                        if (parsed.type === "booking_receipt") {
                          bookingData = parsed;
                        }
                      } catch (e) {}
                    }
                    
                    if (bookingData) {
                      return (
                        <div key={msg.id} data-testid={`message-booking-${msg.id}`} style={{ display: 'flex', justifyContent: 'flex-start', margin: '0.75rem 0.5rem' }}>
                          <BookingConfirmationCard
                            shop={bookingData.shop}
                            address={bookingData.address}
                            service={bookingData.service}
                            vehicle={bookingData.vehicle}
                            date={bookingData.date}
                            time={bookingData.time}
                            createdAt={msg.createdAt}
                          />
                        </div>
                      );
                    }
                    
                    return (
                      <div key={msg.id} data-testid={`message-${msg.id}`} style={{ display: 'flex', justifyContent: isSentByCurrentUser ? 'flex-end' : 'flex-start', marginTop: idx === 0 || messages[idx - 1].senderId !== msg.senderId ? '10px' : undefined }}>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end', maxWidth: '70%' }}>
                          <div className={`px-4 py-2 rounded-lg ${isSentByCurrentUser ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
                            {msg.type === "image" && msg.imageUrl ? (
                              <img src={msg.imageUrl} alt="Message" className="max-w-xs rounded-lg" style={{ maxHeight: '300px', objectFit: 'contain' }} />
                            ) : (
                              <p>{msg.content}</p>
                            )}
                          </div>
                          {isSentByCurrentUser && (
                            <div className="text-xs text-muted-foreground" style={{ whiteSpace: 'nowrap' }}>
                              {format(new Date(msg.createdAt), "h:mm a")}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </ScrollArea>

            {/* INPUT AREA */}
            <div style={{ flexShrink: 0, padding: '1rem', borderTop: '1px solid hsl(var(--border)/0.1)', display: 'flex', gap: '0.75rem' }} className="bg-white/5 backdrop-blur-sm">
              <Input
                ref={inputRef}
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                className="flex-1 bg-white/10 border-white/20 rounded-xl text-white placeholder:text-white/50 backdrop-blur-sm"
                disabled={sendMutation.isPending}
                data-testid="input-message"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!messageInput.trim() || sendMutation.isPending}
                className="bg-cyan-500/30 hover:bg-cyan-500/40 border border-cyan-500/50 text-cyan-100 rounded-xl shadow-lg shadow-cyan-500/20 flex-shrink-0"
                data-testid="button-send-message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
