import { useState, useEffect, useRef, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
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
  const { toast } = useToast();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: conversations, isLoading: loadingConversations } = useQuery<Conversation[]>({
    queryKey: ["/api/chat/mechanic/conversations"],
    refetchInterval: 2000, // Real-time updates every 2 seconds
  });

  const { data: chatData, isLoading: loadingMessages } = useQuery<{ conversation: any; messages: Message[] }>({
    queryKey: ["/api/chat/conversations", selectedConversation, "messages"],
    enabled: !!selectedConversation,
    refetchInterval: 2000, // Real-time updates every 2 seconds
  });

  const selectedConv = conversations?.find(c => c.id === selectedConversation);

  // Filter conversations based on search query
  const filteredConversations = useMemo(() => {
    if (!conversations) return [];
    if (!searchQuery.trim()) return conversations;
    
    const query = searchQuery.toLowerCase();
    return conversations.filter(conv => 
      (conv.user?.firstName?.toLowerCase() || '').includes(query) ||
      (conv.user?.lastName?.toLowerCase() || '').includes(query)
    );
  }, [conversations, searchQuery]);

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", `/api/mechanic/messages/send`, { 
        conversationId: selectedConversation,
        receiverId: selectedConv?.user?.id,
        content
      });
    },
    onSuccess: () => {
      const preview = messageInput.trim().slice(0, 50);
      toast({
        title: "Message Sent",
        description: preview,
        duration: 3000,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/chat/conversations", selectedConversation, "messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/chat/mechanic/conversations"] });
      setMessageInput("");
    },
  });

  const deleteConversationMutation = useMutation({
    mutationFn: async () => {
      return fetch(`/api/chat/conversations/${selectedConversation}`, { method: "DELETE" }).then(r => r.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/mechanic/conversations"] });
      setSelectedConversation(null);
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatData?.messages]);

  useEffect(() => {
    if (selectedConversation && inputRef.current) {
      inputRef.current.focus();
      // Mark all messages as read when opening conversation
      apiRequest("POST", `/api/chat/conversations/${selectedConversation}/mark-read`, {}).catch(() => {});
      // Immediately invalidate conversations to reset unread count
      queryClient.setQueryData(["/api/chat/mechanic/conversations"], (old: any) => {
        if (!Array.isArray(old)) return old;
        return old.map((conv: any) => 
          conv.id === selectedConversation ? { ...conv, unreadCount: 0 } : conv
        );
      });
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
  const directMessages = filteredConversations.filter(c => !c.bookingId);
  const bookingUpdates = filteredConversations.filter(c => c.bookingId);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto h-screen flex flex-col">
        <div className="p-4 border-b border-border/30">
          <div className="flex items-center gap-3">
            <Inbox className="h-7 w-7 text-cyan-400" />
            <h1 className="text-2xl font-bold">Customer Inbox</h1>
            {(conversations?.reduce((acc, c) => acc + c.unreadCount, 0) || 0) > 0 && (
              <Badge variant="outline" className="ml-2 border-cyan-400/30 text-cyan-400">
                {conversations?.reduce((acc, c) => acc + c.unreadCount, 0)} unread
              </Badge>
            )}
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className="w-80 border-r border-border/30 flex flex-col bg-card/30">
            <div className="p-4 border-b border-border/20">
              <h2 className="text-sm font-semibold text-white/80 mb-3">Customer Conversations</h2>
              <div className="flex gap-2 items-center">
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
            <ScrollArea className="flex-1">
              {loadingConversations ? (
                <div className="p-4 text-center text-muted-foreground">Loading conversations...</div>
              ) : !filteredConversations?.length ? (
                <div className="p-6 text-center text-muted-foreground">
                  <MessageCircle className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p>{searchQuery ? "No customers found" : "No messages yet"}</p>
                  <p className="text-sm mt-1">{searchQuery ? "Try adjusting your search" : "Customer conversations will appear here"}</p>
                </div>
              ) : (
                <div>
                  {directMessages.length > 0 && (
                    <>
                      <div className="px-4 pt-4 pb-2">
                        <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wide">Direct Messages</h3>
                      </div>
                      {directMessages.map((conv) => (
                        <div
                          key={conv.id}
                          className={`w-full p-4 text-left hover-elevate transition-all duration-300 group flex items-start gap-3 ${
                            selectedConversation === conv.id 
                              ? "bg-primary/10 border-l-2 border-primary" 
                              : conv.unreadCount > 0
                              ? "bg-cyan-500/5 border-l-2 border-cyan-500/50"
                              : ""
                          }`}
                          data-testid={`conversation-item-${conv.id}`}
                        >
                          <button
                            onClick={() => setSelectedConversation(conv.id)}
                            className="flex-1 flex items-start gap-3 text-left"
                          >
                            <div className="relative">
                              <Avatar className="h-10 w-10 border border-border/30">
                                <AvatarImage src={conv.user?.profileImageUrl || undefined} />
                                <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                                  <User className="h-5 w-5 text-cyan-400" />
                                </AvatarFallback>
                              </Avatar>
                              {conv.unreadCount > 0 && (
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-cyan-500 rounded-full animate-pulse" data-testid={`unread-dot-${conv.id}`} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className={`truncate transition-all duration-300 ${conv.unreadCount > 0 ? "font-bold text-white" : "font-medium"}`}>
                                  {conv.user?.firstName || "Customer"} {conv.user?.lastName || ""}
                                </span>
                                <span className="text-xs text-muted-foreground flex-shrink-0">
                                  {formatConversationDate(new Date(conv.lastMessageAt))}
                                </span>
                              </div>
                              <div className="flex items-center justify-between mt-1">
                                <span className={`text-sm transition-all duration-300 ${conv.unreadCount > 0 ? "text-cyan-400 font-medium" : "text-muted-foreground"} truncate`}>
                                  {conv.unreadCount > 0 ? `${conv.unreadCount} new message${conv.unreadCount > 1 ? "s" : ""}` : "Click to view messages"}
                                </span>
                                {conv.unreadCount > 0 && (
                                  <Badge className="bg-cyan-500 text-white h-5 min-w-5 flex items-center justify-center text-xs animate-pulse">
                                    {conv.unreadCount}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </button>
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
                        </div>
                      ))}
                    </>
                  )}
                  {bookingUpdates.length > 0 && (
                    <>
                      <div className="px-4 pt-4 pb-2">
                        <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wide">Booking Updates</h3>
                      </div>
                      {bookingUpdates.map((conv) => (
                        <div
                          key={conv.id}
                          className={`w-full p-4 text-left hover-elevate transition-all duration-300 group flex items-start gap-3 ${
                            selectedConversation === conv.id 
                              ? "bg-primary/10 border-l-2 border-primary" 
                              : conv.unreadCount > 0
                              ? "bg-cyan-500/5 border-l-2 border-cyan-500/50"
                              : ""
                          }`}
                          data-testid={`conversation-item-${conv.id}`}
                        >
                          <button
                            onClick={() => setSelectedConversation(conv.id)}
                            className="flex-1 flex items-start gap-3 text-left"
                          >
                            <div className="relative">
                              <Avatar className="h-10 w-10 border border-border/30">
                                <AvatarImage src={conv.user?.profileImageUrl || undefined} />
                                <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                                  <User className="h-5 w-5 text-cyan-400" />
                                </AvatarFallback>
                              </Avatar>
                              {conv.unreadCount > 0 && (
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-cyan-500 rounded-full animate-pulse" data-testid={`unread-dot-${conv.id}`} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className={`truncate transition-all duration-300 ${conv.unreadCount > 0 ? "font-bold text-white" : "font-medium"}`}>
                                  {conv.user?.firstName || "Customer"} {conv.user?.lastName || ""}
                                </span>
                                <span className="text-xs text-muted-foreground flex-shrink-0">
                                  {formatConversationDate(new Date(conv.lastMessageAt))}
                                </span>
                              </div>
                              <div className="flex items-center justify-between mt-1">
                                <span className={`text-sm transition-all duration-300 ${conv.unreadCount > 0 ? "text-cyan-400 font-medium" : "text-muted-foreground"} truncate`}>
                                  {conv.unreadCount > 0 ? `${conv.unreadCount} new message${conv.unreadCount > 1 ? "s" : ""}` : "Click to view messages"}
                                </span>
                                {conv.unreadCount > 0 && (
                                  <Badge className="bg-cyan-500 text-white h-5 min-w-5 flex items-center justify-center text-xs animate-pulse">
                                    {conv.unreadCount}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </button>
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
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </ScrollArea>
          </div>

          <div className="flex-1 flex flex-col">
            {!selectedConversation ? (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-20" />
                  <p className="text-lg">Select a conversation</p>
                  <p className="text-sm mt-1">Choose a customer to view messages</p>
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
                      {messages.map((msg: any, index: number) => {
                        // Check senderRole to determine if this message is from the current mechanic
                        const isMe = msg.senderRole === "mechanic";
                        let bookingData: any = null;
                        
                        // Check if this is a booking receipt message - either by type field or by content structure
                        if (msg.type === "booking_receipt" || msg.content?.startsWith('{"type":"booking_receipt"')) {
                          try {
                            const parsed = JSON.parse(msg.content);
                            if (parsed.type === "booking_receipt") {
                              bookingData = parsed;
                            }
                          } catch (e) {
                            // Not JSON, render as regular message
                          }
                        }
                        
                        if (bookingData) {
                          return (
                            <div key={msg.id} data-testid={`message-booking-${msg.id}`} className="flex justify-start my-3 px-2">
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
                        
                        // Check if message is grouped with previous message
                        const prevMsg = index > 0 ? messages[index - 1] : null;
                        const isGrouped = prevMsg &&
                          prevMsg.senderRole === msg.senderRole &&
                          (new Date(msg.createdAt).getTime() - new Date(prevMsg.createdAt).getTime()) < 120000; // 2 minutes
                        
                        const nextMsg = index < messages.length - 1 ? messages[index + 1] : null;
                        const isGroupedWithNext = nextMsg &&
                          nextMsg.senderRole === msg.senderRole &&
                          (new Date(nextMsg.createdAt).getTime() - new Date(msg.createdAt).getTime()) < 120000;
                        
                        return (
                          <div
                            key={msg.id}
                            className={`flex gap-2 ${isMe ? "justify-end" : "justify-start"}`}
                            style={{ marginBottom: isGroupedWithNext ? "4px" : "16px" }}
                            data-testid={`message-${msg.id}`}
                          >
                            {!isMe && !isGrouped && (
                              <Avatar className="h-8 w-8 border border-border/30 flex-shrink-0 mt-1">
                                <AvatarImage src={msg.sender?.profileImageUrl || undefined} />
                                <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-xs">
                                  <User className="h-4 w-4 text-cyan-400" />
                                </AvatarFallback>
                              </Avatar>
                            )}
                            {!isMe && isGrouped && <div className="w-8 flex-shrink-0" />}
                            
                            <div className={`max-w-[60%] lg:max-w-[70%]`}>
                              <div
                                className={`rounded-2xl px-4 py-2 text-sm break-words backdrop-blur-sm border ${
                                  isMe
                                    ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-100 shadow-lg shadow-cyan-500/20"
                                    : "bg-white/10 border-white/20 text-white/90 shadow-lg shadow-white/10"
                                }`}
                              >
                                <p className="leading-snug">{msg.content}</p>
                              </div>
                              {!isGroupedWithNext && (
                                <div className={`text-xs text-white/50 mt-1 px-2 ${isMe ? "text-right" : ""}`}>
                                  {formatMessageDate(new Date(msg.createdAt))}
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

                <div className="p-4 border-t border-white/10 bg-white/5 backdrop-blur-sm">
                  <div className="flex gap-3">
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
                      className="bg-cyan-500/30 hover:bg-cyan-500/40 border border-cyan-500/50 text-cyan-100 rounded-xl shadow-lg shadow-cyan-500/20"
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
