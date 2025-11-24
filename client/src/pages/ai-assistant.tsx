// AI Assistant Page - EvoSync-powered maintenance insights with three-column layout
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EvoAvatar } from "@/components/evo-avatar";
import { Loader2, Send, Sparkles, TrendingUp, AlertTriangle, DollarSign, Clock, Wrench, Info, Brain, Zap, Activity, Plus, X, Droplet, Calculator, Heart, MessageCircle, AlertCircle, Settings, MapPin, Gauge, Car } from "lucide-react";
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

        {/* Main Content - Three Columns */}
        <div className="flex-1 flex overflow-hidden gap-4 p-4">
          {/* LEFT PANEL - Vehicle Info */}
          <div className="w-80 flex-shrink-0 overflow-y-auto space-y-4 pr-2">
            {/* Vehicle Card */}
            <Card className="border-primary/10 bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm hover-elevate cursor-pointer" onClick={handleVehicleCardClick} data-testid="card-vehicle-status">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-accent" />
                  Vehicle Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {activeVehicle ? (
                  <>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Make / Model / Year</p>
                      <p className="font-semibold text-sm">
                        {activeVehicle.year} {activeVehicle.make} {activeVehicle.model}
                        {activeVehicle.nickname && ` (${activeVehicle.nickname})`}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2 rounded-lg bg-background/40">
                        <p className="text-xs text-muted-foreground">Mileage</p>
                        <p className="font-semibold text-sm">{activeVehicle.currentMileage?.toLocaleString() || '--'} mi</p>
                      </div>
                      <div className="p-2 rounded-lg bg-background/40">
                        <p className="text-xs text-muted-foreground">Health Score</p>
                        <p className="font-semibold text-sm text-chart-2">{predictions.length > 0 ? '✓ Healthy' : '--'}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Type</p>
                      <p className="font-semibold text-sm">{activeVehicle.vehicleType === 'electric' ? 'Electric (EV)' : 'Gasoline'}</p>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-xs text-muted-foreground">No vehicle selected</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">Go to dashboard to select a vehicle</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="border-primary/10 bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {quickActions.map((action, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuickAction(action.prompt)}
                    className="w-full px-3 py-2 rounded-lg border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors text-sm font-medium flex items-center gap-2 text-left"
                    data-testid={`button-quick-action-${i}`}
                  >
                    <action.icon className="h-4 w-4 text-primary" />
                    {action.label}
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Service Timeline */}
            <Card className="border-primary/10 bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Clock className="h-4 w-4 text-accent" />
                  Service Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <button 
                  onClick={() => setLocation("/history")}
                  className="w-full p-2 rounded-lg bg-accent/10 border border-accent/20 hover:bg-accent/20 transition-colors text-left"
                  data-testid="button-last-service"
                >
                  <p className="text-xs text-muted-foreground">Last Service</p>
                  <p className="font-semibold text-sm">2 weeks ago</p>
                </button>
                <button 
                  onClick={() => setLocation("/maintenance")}
                  className="w-full p-2 rounded-lg bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-colors text-left"
                  data-testid="button-next-service"
                >
                  <p className="text-xs text-muted-foreground">Next Service</p>
                  <p className="font-semibold text-sm">2,300 miles</p>
                </button>
              </CardContent>
            </Card>
          </div>

          {/* CENTER PANEL - Chat */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Chat Messages */}
            <ScrollArea className="flex-1 rounded-lg border border-primary/10 bg-gradient-to-br from-background/40 to-background/20 backdrop-blur-sm mb-4 p-4" data-testid="scroll-chat-messages">
              <div className="space-y-4 pr-4">
                {loadingHistory ? (
                  <div className="flex items-center justify-center h-96">
                    <div className="text-center">
                      <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Loading messages...</p>
                    </div>
                  </div>
                ) : chatHistory.length === 0 && !isStreaming ? (
                  <div className="flex flex-col items-center justify-center h-96 text-center">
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

            {/* Smart Prompts (when empty) */}
            {chatHistory.length === 0 && !streamingMessage && (
              <div className="mb-4 space-y-2">
                <p className="text-xs text-muted-foreground px-1 font-medium">Suggested Prompts</p>
                <div className="grid grid-cols-2 gap-2">
                  {smartPrompts.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => setChatMessage(prompt.text)}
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

            {/* Chat Input */}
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

          {/* RIGHT PANEL - Smart Insights */}
          <div className="w-80 flex-shrink-0 overflow-y-auto space-y-4 pl-2">
            <Card className="border-primary/10 bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Brain className="h-4 w-4 text-primary" />
                  AI Insights
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {insights.map((insight, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleInsightClick(insight.label)}
                    className="w-full p-3 rounded-lg bg-background/40 border border-primary/10 hover:bg-background/60 transition-colors text-left"
                    data-testid={`button-insight-${insight.label.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs text-muted-foreground flex items-center gap-2">
                        <insight.icon className={`h-3 w-3 ${insight.color}`} />
                        {insight.label}
                      </p>
                      <p className="font-semibold text-sm">{insight.value}</p>
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Predictive Alerts */}
            <Card className="border-chart-2/20 bg-gradient-to-br from-chart-2/10 to-chart-2/5 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-chart-2" />
                  Maintenance Alerts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <button 
                  onClick={() => setLocation("/maintenance/new")}
                  className="w-full text-left hover:opacity-80 transition-opacity"
                  data-testid="button-alert-battery"
                >
                  <Alert className="border-chart-2/30 bg-chart-2/5 cursor-pointer">
                    <AlertCircle className="h-3 w-3 text-chart-2" />
                    <AlertDescription className="text-xs text-muted-foreground">
                      Battery health declining - Check in 6 weeks
                    </AlertDescription>
                  </Alert>
                </button>
                <button 
                  onClick={() => setLocation("/maintenance/new")}
                  className="w-full text-left hover:opacity-80 transition-opacity"
                  data-testid="button-alert-tire"
                >
                  <Alert className="border-primary/30 bg-primary/5 cursor-pointer">
                    <AlertCircle className="h-3 w-3 text-primary" />
                    <AlertDescription className="text-xs text-muted-foreground">
                      Tire pressure low - Recommend service soon
                    </AlertDescription>
                  </Alert>
                </button>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <Card className="border-primary/10 bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full text-xs" 
                  onClick={() => setLocation("/maintenance/new")}
                  data-testid="button-add-maintenance"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add to Maintenance Log
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full text-xs"
                  onClick={() => setShowReminderModal(true)}
                  data-testid="button-schedule-reminder"
                >
                  <Clock className="h-3 w-3 mr-1" />
                  Schedule Reminder
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full text-xs"
                  onClick={() => setLocation("/find-mechanics")}
                  data-testid="button-find-mechanic"
                >
                  <MapPin className="h-3 w-3 mr-1" />
                  Find Nearby Mechanic
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full text-xs"
                  onClick={() => setLocation("/history")}
                  data-testid="button-view-history"
                >
                  <Activity className="h-3 w-3 mr-1" />
                  View Service History
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
