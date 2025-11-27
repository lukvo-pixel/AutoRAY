// AI Assistant Page - EvoSync-powered maintenance insights with context-aware intelligence
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EvoAvatar } from "@/components/evo-avatar";
import { Loader2, Send, Sparkles, TrendingUp, AlertTriangle, DollarSign, Clock, Wrench, Info, Brain, Zap, Activity, Plus, X, Droplet, Calculator, Heart, MessageCircle, AlertCircle, Settings, MapPin, Gauge, Car, BookOpen, ShoppingCart, Bell, CheckSquare } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useDraggable } from "@/hooks/use-draggable";
import { Alert, AlertDescription } from "@/components/ui/alert";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useLocation } from "wouter";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  suggestedActions?: SuggestedAction[];
}

interface SuggestedAction {
  label: string;
  icon: any;
  action: string;
  description?: string;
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
  const [streamingActions, setStreamingActions] = useState<SuggestedAction[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [activeVehicleId] = useState<string | null>(() => {
    return localStorage.getItem("dashboard-activeVehicleId");
  });
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize draggable hook with default bottom-right position
  const { position, containerRef, handleMouseDown, isDragging } = useDraggable({
    defaultX: typeof window !== 'undefined' ? window.innerWidth - 400 : 0,
    defaultY: typeof window !== 'undefined' ? window.innerHeight - 600 : 0,
    storageKey: 'evosync-chat-position',
    enableOnMobile: false,
  });

  // Fetch all context data for AI
  const { data: vehicles = [] } = useQuery<any[]>({
    queryKey: ["/api/vehicles"],
  });

  const activeVehicle = activeVehicleId 
    ? vehicles.find(v => v.id === activeVehicleId) || vehicles[0]
    : vehicles[0];

  const { data: chatHistory = [], isLoading: loadingHistory } = useQuery<ChatMessage[]>({
    queryKey: ["/api/ai/chat-history"],
  });

  const { data: predictions = [] } = useQuery<any[]>({
    queryKey: ["/api/predictions", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  // Fetch maintenance history
  const { data: maintenanceHistory = [] } = useQuery<any[]>({
    queryKey: ["/api/maintenance"],
  });

  // Fetch forecasts for next service prediction
  const { data: forecasts = [] } = useQuery<any[]>({
    queryKey: ["/api/forecasts", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  // Fetch system health
  const { data: systemHealth = null } = useQuery<any>({
    queryKey: ["/api/system-health", activeVehicle?.id],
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

  // Build context from all available data - NORMALIZED FOR BACKEND
  const buildContext = () => {
    if (!activeVehicle) return null;

    const lastMaintenance = maintenanceHistory.length > 0 
      ? maintenanceHistory[maintenanceHistory.length - 1] 
      : null;

    const nextServiceForecast = forecasts.length > 0 ? forecasts[0] : null;
    const criticalCount = predictions.filter(p => p.severity === 'critical').length;
    const mileageSinceLastService = lastMaintenance 
      ? activeVehicle.currentMileage - lastMaintenance.mileage 
      : null;

    return {
      vehicle: {
        make: activeVehicle.make,
        model: activeVehicle.model,
        year: activeVehicle.year,
        mileage: activeVehicle.currentMileage, // NORMALIZED KEY
        vehicleType: activeVehicle.vehicleType,
        nickname: activeVehicle.nickname,
      },
      lastService: lastMaintenance ? {
        date: lastMaintenance.date,
        mileage: lastMaintenance.mileage,
        type: lastMaintenance.category,
      } : null,
      predictedNextService: nextServiceForecast ? 
        `${nextServiceForecast.estimatedMiles || 'unknown'} miles or ${nextServiceForecast.estimatedDays || 'unknown'} days` 
        : null,
      drivingType: activeVehicle.drivingEnvironment || "city",
      systemHealth: systemHealth ? {
        overallScore: systemHealth.overallScore,
        degrading: systemHealth.overallScore < 75,
      } : null,
      criticalIssueCount: criticalCount,
      maintenanceHistoryCount: maintenanceHistory.length,
      mileageSinceLastService: mileageSinceLastService,
      oilType: activeVehicle.oilType,
    };
  };

  // Chat mutation with enhanced context
  const chatMutation = useMutation({
    mutationFn: async ({ message, files }: { message: string; files: File[] }) => {
      const formData = new FormData();
      formData.append('message', message);
      
      if (activeVehicleId) {
        formData.append('activeVehicleId', activeVehicleId);
      }

      // Inject automatic context
      const context = buildContext();
      if (context) {
        formData.append('context', JSON.stringify(context));
      }

      // Include recent chat history for memory
      if (chatHistory.length > 0) {
        const recentMessages = chatHistory.slice(-5).map(m => ({
          role: m.role,
          content: m.content,
        }));
        formData.append('recentHistory', JSON.stringify(recentMessages));
      }
      
      files.forEach(file => {
        formData.append('images', file);
      });
      
      setIsStreaming(true);
      setStreamingMessage("");
      setStreamingActions([]);
      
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
      let suggestedActions: SuggestedAction[] = [];
      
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

              if (data.actions) {
                suggestedActions = data.actions;
                setStreamingActions(suggestedActions);
              }
              
              if (data.done) {
                setStreamingMessage(fullMessage);
                setStreamingActions(suggestedActions);
                setIsStreaming(false);
                return { success: true, actions: suggestedActions };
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
      return { success: true, actions: suggestedActions };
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
      setStreamingActions([]);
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

  const handleSuggestedAction = (action: string) => {
    // LEVEL 5: Post action click to backend for preference learning
    // Fallback userId resolution: auth context → localStorage → send anyway with backend auth
    let userId: string | null = null;
    
    // Try 1: Get from authenticated user context
    try {
      if (typeof window !== "undefined") {
        // Check if we can access user from query cache (useAuth loads this)
        const cachedUser = queryClient.getQueryData(["/api/auth/user"]);
        if (cachedUser && typeof cachedUser === "object" && "id" in cachedUser) {
          userId = (cachedUser as any).id;
        }
      }
    } catch (e) {
      // Silently continue to next fallback
    }
    
    // Try 2: Fall back to localStorage
    if (!userId) {
      userId = localStorage.getItem("userId");
    }
    
    // Try 3: Send request anyway - backend will use session auth via isAuthenticated
    if (!userId) {
      console.warn(
        "[EvoSync Level 5] Missing userId - sending action tracking via session authentication. " +
        "If learning stops, userId may not be persisting. Check /api/auth/user response."
      );
    }
    
    // Always send preference learning request if credentials available
    const trackingPayload: any = { actionName: action };
    if (userId) {
      trackingPayload.userId = userId;
    }
    
    fetch("/api/ai/action-click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(trackingPayload),
    }).catch(err => {
      console.error(
        `[EvoSync Level 5] PREFERENCE LEARNING FAILED for action '${action}': ${err?.message || err}. ` +
        "User behavior will not be recorded. This breaks Level 5 adaptation."
      );
    });

    switch (action) {
      case "create_reminder":
        setShowReminderModal(true);
        break;
      case "schedule_service":
        setLocation("/maintenance/new");
        break;
      case "estimate_cost":
        setChatMessage("What's the estimated cost for this repair?");
        setTimeout(() => chatMutation.mutate({ message: "What's the estimated cost for this repair?", files: [] }), 100);
        break;
      case "order_parts":
        setLocation("/parts-finder");
        break;
      case "log_maintenance":
        setLocation("/maintenance/new");
        break;
      default:
        break;
    }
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
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      className="cursor-grab active:cursor-grabbing"
      style={{
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: 50,
        width: '80vw',
        maxWidth: '1400px',
        height: '80vh',
        maxHeight: '800px',
        transition: isDragging ? 'none' : 'box-shadow 0.2s ease-out',
      }}
    >
      <div className="min-h-full bg-gradient-to-br from-background via-background/95 to-background/90 rounded-lg shadow-lg border border-primary/10 flex flex-col overflow-hidden">
        {/* Animated background effects */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden rounded-lg">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, rgba(179, 102, 255, 0.08) 0%, transparent 50%),
                             radial-gradient(circle at 80% 50%, rgba(0, 212, 255, 0.08) 0%, transparent 50%)`,
          }} />
        </div>

        {/* Three-Column Layout */}
        <div className="relative z-10 h-full flex flex-col">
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
                <p className="text-xs text-muted-foreground">Context-Aware Intelligence</p>
              </div>
            </div>
            <Badge variant="outline" className="border-accent/30 bg-accent/5">
              <div className={`h-2 w-2 rounded-full mr-2 ${isAIActive ? 'bg-chart-2 animate-pulse' : 'bg-accent'}`} />
              {isAIActive ? 'Analyzing...' : 'Online'}
            </Badge>
          </div>
        </div>

        {/* Main Content - Two Columns */}
        <div className="flex-1 flex overflow-hidden gap-0">
          {/* LEFT PANEL - Vehicle Overview (Combined) */}
          <div className="w-80 flex-shrink-0 flex flex-col p-4">
            <Card className="border-primary/10 bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm flex flex-col overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Brain className="h-4 w-4 text-accent" />
                  AI Context
                </CardTitle>
                <CardDescription className="text-xs">Automatic context loaded</CardDescription>
              </CardHeader>
              
              {/* Scrollable Content */}
              <ScrollArea className="flex-1 px-6">
                <div className="space-y-3 pb-4">
                  {/* Vehicle Status Section */}
                  <div className="space-y-2 cursor-pointer hover:opacity-80 transition-opacity" data-testid="card-vehicle-status" onClick={handleVehicleCardClick}>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Car className="h-3 w-3" />
                        Vehicle Info
                      </p>
                      {activeVehicle ? (
                        <>
                          <p className="font-semibold text-sm">
                            {activeVehicle.year} {activeVehicle.make} {activeVehicle.model}
                            {activeVehicle.nickname && ` (${activeVehicle.nickname})`}
                          </p>
                          <div className="grid grid-cols-2 gap-2 mt-2">
                            <div className="p-2 rounded-lg bg-background/40">
                              <p className="text-xs text-muted-foreground">Mileage</p>
                              <p className="font-semibold text-xs">{activeVehicle.currentMileage?.toLocaleString() || '--'} mi</p>
                            </div>
                            <div className="p-2 rounded-lg bg-background/40">
                              <p className="text-xs text-muted-foreground">Type</p>
                              <p className="font-semibold text-xs">{activeVehicle.vehicleType === 'electric' ? 'EV' : 'Gas'}</p>
                            </div>
                          </div>
                        </>
                      ) : (
                        <p className="text-xs text-muted-foreground">No vehicle selected</p>
                      )}
                    </div>
                  </div>

                  <Separator className="my-2" />

                  {/* Context Data Section */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                      <Sparkles className="h-3 w-3 text-accent" />
                      Active Context
                    </p>
                    <div className="space-y-1.5 text-xs">
                      {activeVehicle ? (
                        <>
                          <div className="p-2 rounded-lg bg-accent/10 border border-accent/20">
                            <p className="text-muted-foreground">Last Service</p>
                            <p className="font-semibold">
                              {maintenanceHistory.length > 0
                                ? maintenanceHistory[maintenanceHistory.length - 1].category
                                : "No records"}
                            </p>
                          </div>
                          <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                            <p className="text-muted-foreground">Next Service</p>
                            <p className="font-semibold">
                              {forecasts.length > 0
                                ? `~${forecasts[0].estimatedMiles} mi`
                                : "Check dashboard"}
                            </p>
                          </div>
                          <div className="p-2 rounded-lg bg-chart-2/10 border border-chart-2/20">
                            <p className="text-muted-foreground">Driving Type</p>
                            <p className="font-semibold capitalize">
                              {activeVehicle.drivingEnvironment || "city"}
                            </p>
                          </div>
                        </>
                      ) : (
                        <p className="text-muted-foreground">Select vehicle to load context</p>
                      )}
                    </div>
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
                      Quick Links
                    </p>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full text-xs h-auto py-1.5" 
                      onClick={() => setLocation("/maintenance/new")}
                      data-testid="button-add-maintenance"
                    >
                      <Plus className="h-3 w-3 mr-1 flex-shrink-0" />
                      <span className="truncate">Log Service</span>
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full text-xs h-auto py-1.5"
                      onClick={() => setShowReminderModal(true)}
                      data-testid="button-schedule-reminder"
                    >
                      <Bell className="h-3 w-3 mr-1 flex-shrink-0" />
                      <span className="truncate">Reminder</span>
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full text-xs h-auto py-1.5"
                      onClick={() => setLocation("/history")}
                      data-testid="button-view-history"
                    >
                      <BookOpen className="h-3 w-3 mr-1 flex-shrink-0" />
                      <span className="truncate">History</span>
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            </Card>
          </div>

          {/* CENTER PANEL - Chat */}
          <div className="flex-1 flex flex-col bg-background/40 h-full border-l border-primary/10">
            {/* Chat Header */}
            <div className="flex-shrink-0 border-b border-primary/10 bg-background/50 backdrop-blur-sm px-6 py-3">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-accent" />
                <h2 className="text-sm font-semibold">EvoSync AI Assistant</h2>
              </div>
            </div>

            {/* Active Insights Panel - Always Visible at Top */}
            {!loadingHistory && activeVehicle && (
              <div className="flex-shrink-0 px-6 py-3 border-b border-primary/10">
                <Card className="border-cyan-500/30 bg-gradient-to-br from-slate-950/90 via-slate-900/90 to-slate-950/90 backdrop-blur-md m-0">
                      <CardHeader className="pb-3">
                        <div className="flex items-start gap-2">
                          <Activity className="h-5 w-5 text-cyan-400 flex-shrink-0" />
                          <CardTitle className="text-cyan-300 text-lg">
                            Active Insights
                          </CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {activeVehicle ? (
                          <>
                            {/* Vehicle Status */}
                            <div className="space-y-2">
                              <p className="text-xs font-semibold text-cyan-400/70 uppercase tracking-wide">Vehicle Status</p>
                              <div className="grid grid-cols-3 gap-2">
                                <div className="p-3 rounded-lg bg-slate-800/60 border border-cyan-500/20">
                                  <p className="text-xs text-slate-400 mb-1">Oil Life</p>
                                  <p className="text-sm font-semibold text-cyan-300">{systemHealth?.overallScore ? Math.max(20, 100 - (100 - systemHealth.overallScore)) : '85'}%</p>
                                </div>
                                <div className="p-3 rounded-lg bg-slate-800/60 border border-cyan-500/20">
                                  <p className="text-xs text-slate-400 mb-1">Tire Wear</p>
                                  <p className="text-sm font-semibold text-cyan-300">Good</p>
                                </div>
                                <div className="p-3 rounded-lg bg-slate-800/60 border border-cyan-500/20">
                                  <p className="text-xs text-slate-400 mb-1">Battery</p>
                                  <p className="text-sm font-semibold text-cyan-300">Healthy</p>
                                </div>
                              </div>
                            </div>

                            {/* Next Service */}
                            <div className="space-y-2 pt-2 border-t border-slate-700/50">
                              <p className="text-xs font-semibold text-cyan-400/70 uppercase tracking-wide">Next Service</p>
                              <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
                                <p className="text-xs text-slate-300 mb-1">Predicted Due</p>
                                <p className="text-base font-semibold text-cyan-300">
                                  {forecasts.length > 0 ? `~${forecasts[0].estimatedMiles?.toLocaleString()} miles` : 'Check dashboard'}
                                </p>
                                <p className="text-xs text-slate-400 mt-1">
                                  {forecasts.length > 0 ? `or ${forecasts[0].estimatedDays} days` : ''}
                                </p>
                              </div>
                            </div>

                            {/* Cost Comparison */}
                            <div className="space-y-2 pt-2 border-t border-slate-700/50">
                              <p className="text-xs font-semibold text-cyan-400/70 uppercase tracking-wide">Cost Estimate</p>
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/40 border border-slate-700/50">
                                  <span className="text-xs text-slate-300">Local Mechanic</span>
                                  <span className="text-sm font-semibold text-green-400">$89-145</span>
                                </div>
                                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/40 border border-slate-700/50">
                                  <span className="text-xs text-slate-300">Dealership</span>
                                  <span className="text-sm font-semibold text-orange-400">$220-320</span>
                                </div>
                                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/40 border border-slate-700/50">
                                  <span className="text-xs text-slate-300">DIY Parts Only</span>
                                  <span className="text-sm font-semibold text-blue-400">$24-38</span>
                                </div>
                              </div>
                            </div>

                            {/* AI Recommendation */}
                            <div className="pt-2 border-t border-slate-700/50">
                              <div className="p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/20">
                                <p className="text-xs font-semibold text-cyan-300 mb-1">EvoSync Recommendation</p>
                                <p className="text-xs text-slate-300 leading-relaxed">
                                  Schedule service at a certified local mechanic for optimal pricing and turnaround time. Your vehicle is performing well—preventive maintenance will extend its lifespan.
                                </p>
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="text-center py-8">
                            <Car className="h-12 w-12 text-slate-600 mx-auto mb-3" />
                            <p className="text-sm text-slate-300 font-medium">No vehicle selected</p>
                            <p className="text-xs text-slate-400 mt-1">Select a vehicle from the left panel to view insights</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
              </div>
            )}

            {/* Chat Messages - Scrollable Content */}
            <ScrollArea className="flex-1 px-6 py-4" data-testid="scroll-chat-messages">
              <div className="space-y-4 pr-4 pb-4">
                {loadingHistory ? (
                  <div className="flex items-center justify-center min-h-96">
                    <div className="text-center">
                      <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Loading context...</p>
                    </div>
                  </div>
                ) : chatHistory.length === 0 && !isStreaming && !streamingMessage ? (
                  <div className="text-center py-8">
                    <p className="text-sm text-muted-foreground">Start a conversation with EvoSync</p>
                  </div>
                ) : (
                  <>
                    {chatHistory.map((msg) => (
                      <div key={msg.id} className="space-y-2">
                        <div className={`chat-message flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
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
                        {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                          <div className="flex justify-start pl-0">
                            <div className="flex flex-wrap gap-2 max-w-xs lg:max-w-md">
                              {msg.suggestedActions.map((action, idx) => (
                                <Button
                                  key={idx}
                                  size="sm"
                                  variant="outline"
                                  className="text-xs h-7 px-2"
                                  onClick={() => handleSuggestedAction(action.action)}
                                  data-testid={`button-action-${action.action}`}
                                >
                                  {action.icon ? <action.icon className="h-3 w-3 mr-1" /> : <Wrench className="h-3 w-3 mr-1" />}
                                  {action.label}
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    
                    {streamingMessage && (
                      <div className="space-y-2">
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
                        {streamingActions.length > 0 && !isStreaming && (
                          <div className="flex justify-start pl-0">
                            <div className="flex flex-wrap gap-2 max-w-xs lg:max-w-md">
                              {streamingActions.map((action, idx) => (
                                <Button
                                  key={idx}
                                  size="sm"
                                  variant="outline"
                                  className="text-xs h-7 px-2"
                                  onClick={() => handleSuggestedAction(action.action)}
                                  data-testid={`button-action-${action.action}`}
                                >
                                  {action.icon ? <action.icon className="h-3 w-3 mr-1" /> : <Wrench className="h-3 w-3 mr-1" />}
                                  {action.label}
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Smart Prompts (when empty) - Above Input Bar */}
            {chatHistory.length === 0 && !streamingMessage && !isStreaming && (
              <div className="flex-shrink-0 px-6 py-3 border-t border-primary/10 space-y-2">
                <p className="text-xs text-muted-foreground font-medium">Try Asking Me About...</p>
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
            <div className="flex-shrink-0 relative z-20 border-t border-primary/10 bg-background/50 backdrop-blur-sm px-6 py-4">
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
    </div>
  );
}
