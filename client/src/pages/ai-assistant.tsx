// AI Assistant Page - EvoSync-powered maintenance insights with three-column layout
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EvoAvatar } from "@/components/evo-avatar";
import { Loader2, Send, Sparkles, TrendingUp, AlertTriangle, DollarSign, Clock, Wrench, Info, Brain, Zap, Activity, Plus, X, Droplet, Calculator, Heart, MessageCircle, AlertCircle, Settings, MapPin, Gauge, Car } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useLocation } from "wouter";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className="text-sm leading-relaxed space-y-2">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <div className="my-1">{children}</div>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default function AIAssistant() {
  const [, setLocation] = useLocation();
  const [chatMessage, setChatMessage] = useState("");
  const [streamingMessage, setStreamingMessage] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [activeVehicleId] = useState<string | null>(() => {
    return localStorage.getItem("dashboard-activeVehicleId");
  });
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch active vehicle and chat history
  const { data: vehicles = [] } = useQuery<any[]>({
    queryKey: ["/api/vehicles"],
  });

  const activeVehicle = activeVehicleId 
    ? vehicles.find(v => v.id === activeVehicleId) || vehicles[0]
    : vehicles[0];

  // Fetch chat history
  const { data: chatHistory = [], isLoading: loadingHistory } = useQuery<ChatMessage[]>({
    queryKey: ["/api/ai/chat-history"],
  });

  // Fetch predictions for active vehicle
  const { data: predictions = [] } = useQuery<any[]>({
    queryKey: ["/api/predictions", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, streamingMessage]);

  // Clear chat history on unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      fetch('/api/ai/chat-history-clear', {
        method: 'POST',
        credentials: 'include',
        keepalive: true,
      }).catch(() => {});
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  // Chat mutation with streaming
  const chatMutation = useMutation({
    mutationFn: async ({ message, files }: { message: string; files: File[] }) => {
      const formData = new FormData();
      formData.append('message', message);
      
      // Add active vehicle ID for context
      if (activeVehicleId) {
        formData.append('activeVehicleId', activeVehicleId);
      }
      
      files.forEach(file => {
        formData.append('images', file);
      });
      
      setIsStreaming(true);
      setStreamingMessage("");
      
      const response = await fetch('/api/ai/chat-stream', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Failed to send message');
      }
      
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      
      if (!reader) {
        throw new Error('No response stream');
      }
      
      let fullMessage = '';
      let buffer = '';
      
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        
        buffer = lines.pop() || '';
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              
              if (data.content) {
                fullMessage += data.content;
                setStreamingMessage(fullMessage);
              }
              
              if (data.done) {
                setStreamingMessage(fullMessage);
                setIsStreaming(false);
                return { success: true };
              }
              
              if (data.error) {
                throw new Error(data.error);
              }
            } catch (parseError) {
              console.warn('SSE parse error:', parseError);
            }
          }
        }
      }
      
      if (fullMessage) {
        setStreamingMessage(fullMessage);
      }
      
      setIsStreaming(false);
      return { success: true };
    },
    onSuccess: async () => {
      setChatMessage("");
      await queryClient.invalidateQueries({ queryKey: ["/api/ai/chat-history"] });
      await queryClient.refetchQueries({ queryKey: ["/api/ai/chat-history"] });
      queryClient.invalidateQueries({ 
        predicate: (query) => 
          query.queryKey[0] === "/api/ai/predictions-cache" ||
          query.queryKey[0] === "/api/ai/analytics-cache" ||
          query.queryKey[0] === "/api/predictions" ||
          query.queryKey[0] === "/api/system-health" ||
          query.queryKey[0] === "/api/forecasts" ||
          query.queryKey[0] === "/api/analytics"
      });
      
      setStreamingMessage("");
    },
    onError: (error: Error) => {
      setIsStreaming(false);
      setStreamingMessage("");
      toast({
        title: "Chat Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    
    chatMutation.mutate({ 
      message: chatMessage, 
      files: [] 
    });
  };

  const smartPrompts = [
    { text: "How much life is left in my brake pads?", icon: AlertTriangle },
    { text: "Estimate repair cost for a bad O₂ sensor", icon: DollarSign },
    { text: "Analyze my fuel efficiency trends", icon: Gauge },
    { text: "Should I switch to synthetic oil?", icon: Droplet },
  ];

  const quickActions = [
    { label: "Oil Interval", icon: Droplet, prompt: "When is my next oil change due?" },
    { label: "Tire Wear", icon: Activity, prompt: "Estimate my tire wear based on mileage." },
    { label: "Battery Status", icon: Zap, prompt: "Check my battery health status." },
  ];

  // Dynamic insights based on active vehicle and predictions
  const insights = activeVehicle ? [
    { label: "Predictive Alerts", value: `${predictions.filter(p => p.severity === 'high').length} alerts`, icon: AlertCircle, color: "text-chart-2" },
    { label: "Status", value: "Active", icon: Heart, color: "text-chart-2" },
    { label: "Fleet", value: `${vehicles.length} ${vehicles.length === 1 ? 'vehicle' : 'vehicles'}`, icon: Car, color: "text-primary" },
    { label: "Ready", value: "Chat", icon: MessageCircle, color: "text-accent" },
  ] : [
    { label: "Status", value: "--", icon: AlertCircle, color: "text-muted-foreground" },
    { label: "Fleet", value: `${vehicles.length} ${vehicles.length === 1 ? 'vehicle' : 'vehicles'}`, icon: Car, color: "text-primary" },
    { label: "Select", value: "Vehicle", icon: Gauge, color: "text-muted-foreground" },
    { label: "Ready", value: "Chat", icon: MessageCircle, color: "text-accent" },
  ];

  const isAIActive = chatMutation.isPending;

  // Handler for quick action buttons
  const handleQuickAction = (prompt: string) => {
    setChatMessage(prompt);
    setTimeout(() => {
      chatMutation.mutate({ message: prompt, files: [] });
    }, 100);
  };

  // Handler for vehicle card click
  const handleVehicleCardClick = () => {
    setLocation("/vehicles");
  };

  // Handler for insight tile clicks
  const handleInsightClick = (label: string) => {
    switch (label) {
      case "Predictive Alerts":
        setLocation("/maintenance");
        break;
      case "Cost Forecast":
        setLocation("/");
        break;
      case "Next Service":
        setLocation("/maintenance");
        break;
      case "Health Score":
        setLocation("/");
        break;
      default:
        break;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90">
      {/* Animated background effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, rgba(179, 102, 255, 0.08) 0%, transparent 50%),
                           radial-gradient(circle at 80% 50%, rgba(0, 212, 255, 0.08) 0%, transparent 50%)`,
        }} />
      </div>

      {/* Three-Column Layout */}
      <div className="relative z-10 h-screen flex flex-col">
        {/* Header */}
        <div className="flex-shrink-0 border-b border-primary/10 bg-background/50 backdrop-blur-sm px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-accent/20 blur-xl rounded-lg" />
                <EvoAvatar size="sm" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-accent via-primary to-accent bg-clip-text text-transparent">EvoSync</h1>
                <p className="text-xs text-muted-foreground">Intelligence Console</p>
              </div>
            </div>
            <Badge variant="outline" className="border-accent/30 bg-accent/5">
              <div className={`h-2 w-2 rounded-full mr-2 ${isAIActive ? 'bg-chart-2 animate-pulse' : 'bg-accent'}`} />
              {isAIActive ? 'Processing' : 'Online'}
            </Badge>
          </div>
        </div>

        {/* Main Content - Two Columns */}
        <div className="flex-1 flex overflow-hidden gap-4 p-4">
          {/* LEFT PANEL - Vehicle Overview (Combined) */}
          <div className="w-80 flex-shrink-0 flex flex-col pr-2">
            <Card className="border-primary/10 bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm flex flex-col overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-accent" />
                  Vehicle Overview
                </CardTitle>
              </CardHeader>
              
              {/* Scrollable Content */}
              <ScrollArea className="flex-1 px-6">
                <div className="space-y-3 pb-4">
                  {/* Vehicle Status Section */}
                  <div className="space-y-2 cursor-pointer hover:opacity-80 transition-opacity" data-testid="card-vehicle-status" onClick={handleVehicleCardClick}>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Make / Model / Year</p>
                      {activeVehicle ? (
                        <p className="font-semibold text-sm">
                          {activeVehicle.year} {activeVehicle.make} {activeVehicle.model}
                          {activeVehicle.nickname && ` (${activeVehicle.nickname})`}
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground">No vehicle selected</p>
                      )}
                    </div>
                    {activeVehicle && (
                      <>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="p-2 rounded-lg bg-background/40">
                            <p className="text-xs text-muted-foreground">Mileage</p>
                            <p className="font-semibold text-xs">{activeVehicle.currentMileage?.toLocaleString() || '--'} mi</p>
                          </div>
                          <div className="p-2 rounded-lg bg-background/40">
                            <p className="text-xs text-muted-foreground">Health</p>
                            <p className="font-semibold text-xs text-chart-2">{predictions.length > 0 ? '✓' : '--'}</p>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground">Type</p>
                          <p className="font-semibold text-xs">{activeVehicle.vehicleType === 'electric' ? 'EV' : 'Gas'}</p>
                        </div>
                      </>
                    )}
                  </div>

                  <Separator className="my-2" />

                  {/* Quick Actions Section */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                      <Zap className="h-3 w-3 text-primary" />
                      Quick Actions
                    </p>
                    <div className="space-y-1">
                      {quickActions.map((action, i) => (
                        <button
                          key={i}
                          onClick={() => handleQuickAction(action.prompt)}
                          className="w-full px-2 py-1.5 rounded-lg border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors text-xs font-medium flex items-center gap-2 text-left"
                          data-testid={`button-quick-action-${i}`}
                        >
                          <action.icon className="h-3 w-3 text-primary flex-shrink-0" />
                          <span className="truncate">{action.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <Separator className="my-2" />

                  {/* Service Timeline Section */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3 text-accent" />
                      Service Timeline
                    </p>
                    <button 
                      onClick={() => setLocation("/history")}
                      className="w-full p-1.5 rounded-lg bg-accent/10 border border-accent/20 hover:bg-accent/20 transition-colors text-left"
                      data-testid="button-last-service"
                    >
                      <p className="text-xs text-muted-foreground">Last Service</p>
                      <p className="font-semibold text-xs">2 weeks ago</p>
                    </button>
                    <button 
                      onClick={() => setLocation("/maintenance")}
                      className="w-full p-1.5 rounded-lg bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-colors text-left"
                      data-testid="button-next-service"
                    >
                      <p className="text-xs text-muted-foreground">Next Service</p>
                      <p className="font-semibold text-xs">2,300 miles</p>
                    </button>
                  </div>

                  <Separator className="my-2" />

                  {/* Actions Section */}
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground">Actions</p>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full text-xs h-auto py-1.5" 
                      onClick={() => setLocation("/maintenance/new")}
                      data-testid="button-add-maintenance"
                    >
                      <Plus className="h-3 w-3 mr-1 flex-shrink-0" />
                      <span className="truncate">Add to Log</span>
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full text-xs h-auto py-1.5"
                      onClick={() => setShowReminderModal(true)}
                      data-testid="button-schedule-reminder"
                    >
                      <Clock className="h-3 w-3 mr-1 flex-shrink-0" />
                      <span className="truncate">Reminder</span>
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full text-xs h-auto py-1.5"
                      onClick={() => setLocation("/find-mechanics")}
                      data-testid="button-find-mechanic"
                    >
                      <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                      <span className="truncate">Find Mechanic</span>
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full text-xs h-auto py-1.5"
                      onClick={() => setLocation("/history")}
                      data-testid="button-view-history"
                    >
                      <Activity className="h-3 w-3 mr-1 flex-shrink-0" />
                      <span className="truncate">History</span>
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            </Card>
          </div>

          {/* CENTER PANEL - Chat */}
          <div className="flex-1 flex flex-col overflow-hidden rounded-lg border border-primary/10 bg-gradient-to-br from-background/40 to-background/20 backdrop-blur-sm">
            {/* Chat Messages - Scrollable Content */}
            <ScrollArea className="flex-1 p-4" data-testid="scroll-chat-messages">
              <div className="space-y-4 pr-4 pb-4">
                {loadingHistory ? (
                  <div className="flex items-center justify-center min-h-96">
                    <div className="text-center">
                      <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Loading messages...</p>
                    </div>
                  </div>
                ) : chatHistory.length === 0 && !isStreaming && !streamingMessage ? (
                  <div className="flex flex-col items-center justify-center min-h-96 text-center">
                    <div className="mb-4">
                      <EvoAvatar size="lg" />
                    </div>
                    <p className="text-lg font-semibold mb-2">Welcome to EvoSync</p>
                    <p className="text-sm text-muted-foreground max-w-sm">
                      Your intelligent automotive companion. Ask me anything about your vehicle's health and maintenance.
                    </p>
                  </div>
                ) : (
                  <>
                    {chatHistory.map((msg) => (
                      <div key={msg.id} className={`chat-message flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs lg:max-w-md rounded-lg px-4 py-3 ${
                          msg.role === 'user'
                            ? 'bg-gradient-to-br from-primary/30 to-primary/20 border border-primary/30 text-foreground'
                            : 'bg-gradient-to-br from-accent/20 to-accent/10 border border-accent/30 text-foreground'
                        }`}>
                          <MarkdownMessage content={msg.content} />
                          <p className="text-xs text-muted-foreground mt-1 opacity-70">
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    ))}
                    
                    {streamingMessage && (
                      <div className="chat-message flex justify-start">
                        <div className="max-w-xs lg:max-w-md rounded-lg px-4 py-3 bg-gradient-to-br from-accent/20 to-accent/10 border border-accent/30 text-foreground">
                          <MarkdownMessage content={streamingMessage} />
                          {isStreaming && (
                            <div className="flex gap-1 mt-2">
                              <div className="h-2 w-2 bg-accent rounded-full animate-pulse" />
                              <div className="h-2 w-2 bg-accent rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                              <div className="h-2 w-2 bg-accent rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Smart Prompts (when empty) - Above Input Bar */}
            {chatHistory.length === 0 && !streamingMessage && !isStreaming && (
              <div className="flex-shrink-0 px-4 py-2 border-t border-primary/10 space-y-2">
                <p className="text-xs text-muted-foreground font-medium">Suggested Prompts</p>
                <div className="grid grid-cols-2 gap-2">
                  {smartPrompts.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => handleQuickAction(prompt.text)}
                      className="text-left px-3 py-2 rounded-lg border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-all text-xs line-clamp-2 flex items-start gap-2"
                      data-testid={`prompt-suggestion-${i}`}
                    >
                      <prompt.icon className="h-3 w-3 text-primary flex-shrink-0 mt-0.5" />
                      {prompt.text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat Input - Fixed at Bottom with High Z-Index */}
            <div className="flex-shrink-0 relative z-20 border-t border-primary/10 bg-gradient-to-t from-background/90 to-background/50 p-4">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="Ask about maintenance, costs, or vehicle health..."
                  disabled={isAIActive}
                  className="flex-1 bg-gradient-to-r from-background/50 to-background/30 border-primary/20 focus:border-primary/50 rounded-lg"
                  data-testid="input-chat-message"
                />
                <Button
                  type="submit"
                  disabled={isAIActive || !chatMessage.trim()}
                  className="px-4 bg-gradient-to-r from-accent to-primary hover:opacity-90"
                  data-testid="button-send-message"
                >
                  {isAIActive ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
