// AI Assistant Page - EvoSync-powered maintenance insights with context-aware intelligence
import { useState, useEffect, useRef, useMemo } from "react";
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
  imageUrl?: string;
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
    <div className="text-base leading-relaxed space-y-2" style={{ fontSize: '16px', lineHeight: '1.6' }}>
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
  const [displayMessages, setDisplayMessages] = useState<ChatMessage[]>([]);
  const [activeVehicleId] = useState<string | null>(() => {
    return localStorage.getItem("dashboard-activeVehicleId");
  });
  const [isContextCollapsed, setIsContextCollapsed] = useState(() => {
    return localStorage.getItem("evosync-context-collapsed") === "true";
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [pendingAttachments, setPendingAttachments] = useState<Array<{ file: File; preview: string }>>([]);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Save collapse state to localStorage
  const toggleContextCollapse = () => {
    const newState = !isContextCollapsed;
    setIsContextCollapsed(newState);
    localStorage.setItem("evosync-context-collapsed", String(newState));
  };

  // Close drawer when clicking overlay
  const closeDrawer = () => setIsDrawerOpen(false);

  // Handle image upload - just add to pending attachments
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    
    // Create a preview URL
    const preview = URL.createObjectURL(file);
    
    setPendingAttachments(prev => [...prev, { file, preview }]);
    setShowSuggestions(false);

    // Clear the input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Remove attachment before sending
  const removeAttachment = (index: number) => {
    setPendingAttachments(prev => {
      const newAttachments = [...prev];
      URL.revokeObjectURL(newAttachments[index].preview);
      newAttachments.splice(index, 1);
      return newAttachments;
    });
  };

  // Upload pending images and return URLs
  const uploadPendingImages = async (): Promise<string[]> => {
    if (pendingAttachments.length === 0) return [];

    const uploadedUrls: string[] = [];
    setIsUploadingImages(true);

    try {
      for (const attachment of pendingAttachments) {
        const formData = new FormData();
        formData.append('file', attachment.file);

        const response = await fetch('/api/evosync/upload', {
          method: 'POST',
          credentials: 'include',
          body: formData,
        });

        if (!response.ok) {
          const error = await response.text();
          throw new Error(error || 'Upload failed');
        }

        const data = await response.json();
        uploadedUrls.push(data.url);
      }

      return uploadedUrls;
    } catch (error: any) {
      toast({
        title: 'Upload Failed',
        description: error.message || 'Failed to upload images',
        variant: 'destructive',
      });
      throw error;
    } finally {
      setIsUploadingImages(false);
    }
  };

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

  // Fetch active vehicle with full context
  const { data: activeVehicle } = useQuery<any>({
    queryKey: ["/api/vehicles/active", activeVehicleId],
    queryFn: async () => {
      const url = activeVehicleId 
        ? `/api/vehicles/active?activeVehicleId=${activeVehicleId}` 
        : `/api/vehicles/active`;
      const res = await fetch(url, { credentials: 'include' });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const { data: chatHistory = [], isLoading: loadingHistory } = useQuery<ChatMessage[]>({
    queryKey: ["/api/ai/chat-history"],
  });

  // Initialize chat history from backend on mount
  // IMPORTANT: Backend returns messages without id/createdAt, so we normalize them
  useEffect(() => {
    // Only initialize if displayMessages is empty (on first load)
    if (displayMessages.length === 0 && chatHistory.length > 0) {
      // Normalize messages with fallback IDs and timestamps for backend messages
      const timestamp = Date.now();
      const normalizedMessages = chatHistory.map((msg, idx) => ({
        ...msg,
        id: msg.id || `hist-${idx}-${timestamp}`,
        createdAt: msg.createdAt || new Date(timestamp - (chatHistory.length - idx) * 1000).toISOString(),
      }));
      localStorage.setItem("evosync_chat_history", JSON.stringify(normalizedMessages));
      setDisplayMessages(normalizedMessages);
    }
  }, [chatHistory, displayMessages.length]);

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

  // Auto-scroll to bottom with delay to prevent jitter
  useEffect(() => {
    const timer = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 30);
    return () => clearTimeout(timer);
  }, [chatHistory, streamingMessage, isStreaming]);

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
      console.log('[EvoSync Debug] Chat mutation triggered with message:', message);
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

      // Include FULL chat history from displayMessages (includes the new user message)
      if (displayMessages.length > 0) {
        const fullHistory = displayMessages.map(m => ({
          role: m.role,
          content: m.content,
        }));
        formData.append('recentHistory', JSON.stringify(fullHistory));
      }
      
      files.forEach(file => {
        formData.append('images', file);
      });
      
      setIsStreaming(true);
      setStreamingMessage("");
      setStreamingActions([]);
      
      console.log('[EvoSync Debug] Sending fetch to /api/ai/chat-stream');
      const response = await fetch('/api/ai/chat-stream', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      
      console.log('[EvoSync Debug] Response received:', response.status, response.statusText);
      if (!response.ok) {
        const errorText = await response.text();
        console.error('[EvoSync Debug] Response error:', errorText);
        throw new Error(`Failed to send message: ${response.status} ${errorText}`);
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
                return { success: true, actions: suggestedActions, message: fullMessage };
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
      return { success: true, actions: suggestedActions, message: fullMessage };
    },
    onSuccess: async (data: any) => {
      // Get the AI response message from the returned data
      const aiResponse = data?.message || '';
      
      if (aiResponse) {
        const assistantMsg: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: aiResponse,
          createdAt: new Date().toISOString(),
        };
        // Add assistant message to display
        setDisplayMessages(prev => {
          // Prevent duplicates by checking if last message has same content
          const lastMsg = prev[prev.length - 1];
          if (lastMsg?.role === 'assistant' && lastMsg?.content === aiResponse) {
            return prev;
          }
          return [...prev, assistantMsg];
        });
      }
      
      // Clear the streaming state
      setStreamingMessage("");
      setStreamingActions([]);
      
      // Scroll to bottom
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 50);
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

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() && pendingAttachments.length === 0) return;
    
    // Hide suggestions after first message
    setShowSuggestions(false);
    
    try {
      // Upload pending images first
      let imageUrls: string[] = [];
      if (pendingAttachments.length > 0) {
        imageUrls = await uploadPendingImages();
        // Clean up preview URLs
        pendingAttachments.forEach(att => URL.revokeObjectURL(att.preview));
        setPendingAttachments([]);
      }

      // Optimistically add user message to display immediately
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: chatMessage || (imageUrls.length > 0 ? `Shared ${imageUrls.length} image(s)` : ''),
        createdAt: new Date().toISOString(),
        imageUrl: imageUrls.length === 1 ? imageUrls[0] : undefined,
      };
      
      setDisplayMessages(prev => {
        // Type guard: ensure prev is always an array
        if (!Array.isArray(prev)) return [userMsg];
        return [...prev, userMsg];
      });
      
      // Send mutation
      chatMutation.mutate({ 
        message: chatMessage || `I've uploaded ${imageUrls.length} image(s). Please analyze them.`, 
        files: [] 
      });
      
      // Clear input immediately
      setChatMessage("");
    } catch (error) {
      // Error already shown in uploadPendingImages
    }
  };

  const handleSuggestedAction = (action: string) => {
    // Map action IDs to their chat prompts
    const actionPrompts: Record<string, string> = {
      "create_reminder": "Create a reminder for my next maintenance",
      "schedule_service": "Schedule a service appointment",
      "estimate_cost": "What's the estimated cost for this repair?",
      "order_parts": "Help me find the right parts",
      "log_maintenance": "Log a maintenance record",
      "view_history": "Show my maintenance history",
    };

    // Get the prompt text for this action
    const promptText = actionPrompts[action] || action;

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

    // Step 1: Insert user message into chat (ALL action cards do this)
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: promptText,
      createdAt: new Date().toISOString(),
    };
    setDisplayMessages(prev => [...prev, userMsg]);

    // Step 2: Send updated message array to AI backend
    chatMutation.mutate({ message: promptText, files: [] });

    // Step 3: Optional navigation for specific actions (after chat is sent)
    setTimeout(() => {
      switch (action) {
        case "create_reminder":
          setShowReminderModal(true);
          break;
        case "schedule_service":
          setLocation("/maintenance/new");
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
    }, 200);
  };

  const suggestionPool = [
    { text: "How much life is left in my brake pads?", icon: AlertTriangle },
    { text: "Estimate repair cost for a bad O₂ sensor", icon: DollarSign },
    { text: "Analyze my fuel efficiency trends", icon: Gauge },
    { text: "Should I switch to synthetic oil?", icon: Droplet },
    { text: "When is my next scheduled maintenance?", icon: Clock },
    { text: "What's my vehicle's health score?", icon: Heart },
    { text: "Estimate tire wear based on mileage", icon: Activity },
    { text: "Check my battery health status", icon: Zap },
    { text: "Calculate fuel efficiency improvement", icon: TrendingUp },
    { text: "What transmission fluid should I use?", icon: Droplet },
    { text: "Explain my recent diagnostic codes", icon: AlertCircle },
    { text: "Estimate cost for upcoming repairs", icon: DollarSign },
    { text: "Schedule my next oil change", icon: Clock },
    { text: "What's included in my warranty?", icon: BookOpen },
    { text: "Compare repair vs replace options", icon: Calculator },
  ];

  const smartPrompts = useMemo(() => {
    const shuffled = [...suggestionPool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 4);
  }, []);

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

  // Handler for quick action buttons - same flow as handleSendMessage
  const handleQuickAction = (prompt: string) => {
    console.log('[EvoSync Debug] handleQuickAction CALLED with prompt:', prompt);
    if (!prompt.trim()) return;
    
    // Hide suggestions after first message
    setShowSuggestions(false);
    
    console.log('[EvoSync Debug] Creating user message...');
    // Optimistically add user message to display immediately
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: prompt,
      createdAt: new Date().toISOString(),
    };
    setDisplayMessages(prev => {
      // Type guard: ensure prev is always an array
      if (!Array.isArray(prev)) return [userMsg];
      return [...prev, userMsg];
    });
    
    // Send mutation
    console.log('[EvoSync Debug] About to call chatMutation.mutate...');
    chatMutation.mutate({ message: prompt, files: [] });
    console.log('[EvoSync Debug] chatMutation.mutate called!');
    
    // Clear input
    setChatMessage("");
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
    <div className="h-full flex flex-col overflow-hidden bg-background">
      {/* AI Context Drawer - Outside overflow containers */}
      <div className={`ai-drawer ${isDrawerOpen ? 'open' : ''}`}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-semibold">EvoSync Panel</h3>
            <button
              onClick={closeDrawer}
              className="p-1 hover:bg-white/10 rounded transition-colors"
              data-testid="button-close-drawer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* AI Profile Section */}
          <div className="drawer-section mb-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="relative">
                <div className="absolute inset-0 bg-accent/20 blur-lg rounded-lg" />
                <div className="ai-avatar">
                  <EvoAvatar size="sm" />
                </div>
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm">EvoSync AI</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <div className="h-2 w-2 rounded-full bg-chart-2 animate-pulse" />
                  <p className="text-xs text-muted-foreground">Online</p>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Monitoring your vehicle in real-time with predictive analytics and smart diagnostics.
            </p>
          </div>

          <Separator className="my-4" />

          {/* Vehicle Status Section */}
          <div className="drawer-section cursor-pointer hover:bg-white/8 transition-colors" onClick={handleVehicleCardClick}>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
              <Car className="h-3 w-3" />
              Vehicle Info
            </p>
            {activeVehicle ? (
              <>
                <p className="font-semibold text-sm">
                  {activeVehicle.year} {activeVehicle.make} {activeVehicle.model}
                  {activeVehicle.nickname && ` (${activeVehicle.nickname})`}
                </p>
                <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                  <div><p className="text-muted-foreground">Mileage</p><p className="font-semibold">{activeVehicle.currentMileage?.toLocaleString() || '--'} mi</p></div>
                  <div><p className="text-muted-foreground">Type</p><p className="font-semibold">{activeVehicle.vehicleType === 'electric' ? 'EV' : 'Gas'}</p></div>
                </div>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">No vehicle selected</p>
            )}
          </div>

          <Separator className="my-4" />

          {/* Active Context Section */}
          <div className="drawer-section">
            <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1 mb-3">
              <Sparkles className="h-3 w-3 text-accent" />
              Active Context
            </p>
            <div className="space-y-2 text-xs">
              {activeVehicle ? (
                <>
                  <div><p className="text-muted-foreground">Last Service</p><p className="font-semibold">{maintenanceHistory.length > 0 ? maintenanceHistory[maintenanceHistory.length - 1].category : "No records"}</p></div>
                  <div><p className="text-muted-foreground">Next Service</p><p className="font-semibold">{forecasts.length > 0 ? `~${forecasts[0].estimatedMiles} mi` : "Check dashboard"}</p></div>
                  <div><p className="text-muted-foreground">Driving Type</p><p className="font-semibold capitalize">{activeVehicle.drivingEnvironment || "city"}</p></div>
                </>
              ) : (
                <p className="text-muted-foreground">Select vehicle to load context</p>
              )}
            </div>
          </div>

          <Separator className="my-4" />

          {/* Quick Actions Section */}
          <div className="drawer-section">
            <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1 mb-3">
              <Zap className="h-3 w-3 text-primary" />
              Quick Actions
            </p>
            <div className="space-y-2">
              {quickActions.map((action, i) => (
                <button
                  key={i}
                  onClick={() => { handleQuickAction(action.prompt); closeDrawer(); }}
                  className="quick-action w-full px-2 py-1.5 transition-colors text-xs font-medium flex items-center gap-2 text-left"
                  data-testid={`button-quick-action-drawer-${i}`}
                >
                  <action.icon className="h-3 w-3 text-primary flex-shrink-0" />
                  <span className="truncate">{action.label}</span>
                </button>
              ))}
              <button
                onClick={() => { handleQuickAction("Refresh and analyze my vehicle data for any changes."); closeDrawer(); }}
                className="quick-action w-full px-2 py-1.5 transition-colors text-xs font-medium flex items-center gap-2 text-left"
                data-testid="button-refresh-vehicle-data"
              >
                <Activity className="h-3 w-3 text-primary flex-shrink-0" />
                <span className="truncate">Refresh Vehicle Data</span>
              </button>
              <button
                onClick={() => { handleQuickAction("Run a full predictive scan on my vehicle systems."); closeDrawer(); }}
                className="quick-action w-full px-2 py-1.5 transition-colors text-xs font-medium flex items-center gap-2 text-left"
                data-testid="button-run-predictive-scan"
              >
                <Zap className="h-3 w-3 text-primary flex-shrink-0" />
                <span className="truncate">Run Predictive Scan</span>
              </button>
              <button
                onClick={() => { handleQuickAction("Show me the latest alerts and critical issues."); closeDrawer(); }}
                className="quick-action w-full px-2 py-1.5 transition-colors text-xs font-medium flex items-center gap-2 text-left"
                data-testid="button-show-latest-alerts"
              >
                <AlertCircle className="h-3 w-3 text-chart-2 flex-shrink-0" />
                <span className="truncate">Show Latest Alerts</span>
              </button>
            </div>
          </div>

          <Separator className="my-4" />

          {/* Service Links Section */}
          <div className="drawer-section">
            <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1 mb-3">
              <Clock className="h-3 w-3 text-accent" />
              Service & Tools
            </p>
            <div className="space-y-2">
              <Button 
                size="sm" 
                variant="outline" 
                className="quick-link w-full text-xs h-auto py-1.5" 
                onClick={() => { setLocation("/maintenance-plan"); closeDrawer(); }}
                data-testid="button-maintenance-plan-drawer"
              >
                <Wrench className="h-3 w-3 mr-1 flex-shrink-0" />
                <span className="truncate">Maintenance Plan</span>
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                className="quick-link w-full text-xs h-auto py-1.5"
                onClick={() => { setLocation("/maintenance"); closeDrawer(); }}
                data-testid="button-service-history-drawer"
              >
                <CheckSquare className="h-3 w-3 mr-1 flex-shrink-0" />
                <span className="truncate">Service History</span>
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                className="quick-link w-full text-xs h-auto py-1.5"
                onClick={() => { setLocation("/explore-parts-finder"); closeDrawer(); }}
                data-testid="button-parts-finder-drawer"
              >
                <ShoppingCart className="h-3 w-3 mr-1 flex-shrink-0" />
                <span className="truncate">Parts Finder</span>
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                className="quick-link w-full text-xs h-auto py-1.5" 
                onClick={() => { setLocation("/maintenance/new"); closeDrawer(); }}
                data-testid="button-add-maintenance-drawer"
              >
                <Plus className="h-3 w-3 mr-1 flex-shrink-0" />
                <span className="truncate">Log Service</span>
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                className="quick-link w-full text-xs h-auto py-1.5"
                onClick={() => { setShowReminderModal(true); closeDrawer(); }}
                data-testid="button-schedule-reminder-drawer"
              >
                <Bell className="h-3 w-3 mr-1 flex-shrink-0" />
                <span className="truncate">Add Reminder</span>
              </Button>
            </div>
          </div>
      </div>

      {/* Drawer Overlay - Outside overflow containers */}
      <div 
        className={`ai-drawer-overlay ${isDrawerOpen ? 'open' : ''}`}
        onClick={closeDrawer}
      />

      <div className="h-screen flex flex-col overflow-hidden">
        {/* Animated background effects */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden rounded-lg">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, rgba(179, 102, 255, 0.08) 0%, transparent 50%),
                             radial-gradient(circle at 80% 50%, rgba(0, 212, 255, 0.08) 0%, transparent 50%)`,
          }} />
        </div>

        {/* Three-Column Layout */}
        <div className="relative z-10 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex-shrink-0 border-b border-primary/10 bg-background backdrop-blur-sm px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsDrawerOpen(!isDrawerOpen)}
                className="icon-burger hover:opacity-70 transition-opacity"
                data-testid="button-open-drawer"
              >
                <span />
                <span />
                <span />
              </button>
              <div className="relative">
                <div className="absolute inset-0 bg-accent/20 blur-xl rounded-lg" />
                <div className="ai-avatar">
                  <EvoAvatar size="sm" />
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-accent via-primary to-accent bg-clip-text text-transparent">EvoSync</h1>
                <p className="text-xs text-muted-foreground">Chat</p>
              </div>
            </div>
            <Badge variant="outline" className="border-accent/30 bg-accent/5">
              <div className={`h-2 w-2 rounded-full mr-2 ${isAIActive ? 'bg-chart-2 animate-pulse' : 'bg-accent'}`} />
              {isAIActive ? 'Analyzing...' : 'Online'}
            </Badge>
          </div>
        </div>

        {/* Main Content - Fullscreen Chat */}
        <div className="flex-1 flex overflow-hidden gap-0">
          {/* Chat Panel */}
          <div className="flex-1 flex flex-col overflow-hidden bg-background border-l border-primary/10">
            {/* Chat Header */}
            <div className="flex-shrink-0 border-b border-primary/10 bg-background backdrop-blur-sm px-6 py-3">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-accent" />
                <h2 className="text-sm font-semibold">EvoSync AI Assistant</h2>
              </div>
            </div>

            {/* Chat Messages - Scrollable Content */}
            <ScrollArea className="flex-1 px-6 py-2 chat-scroll-area overflow-y-auto" data-testid="scroll-chat-messages">
              <div className="chat-container chat-messages pt-0 flex flex-col min-h-full">
                {loadingHistory ? (
                  <div className="flex items-center justify-center flex-1">
                    <div className="text-center">
                      <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Loading context...</p>
                    </div>
                  </div>
                ) : displayMessages.length === 0 && !isStreaming && !streamingMessage ? (
                  <div className="text-center flex-1 flex items-center justify-center">
                    <p className="text-sm text-muted-foreground">Start a conversation with EvoSync</p>
                  </div>
                ) : (
                  <>
                    {(() => {
                      // Type guard: ensure displayMessages is an array
                      if (!Array.isArray(displayMessages)) {
                        return null;
                      }
                      
                      // Deduplicate messages by ID (with fallback key for safety)
                      const seen = new Set<string>();
                      const deduplicated = displayMessages.filter((msg, idx) => {
                        const key = msg.id || `fallback-${idx}-${msg.role}`;
                        if (seen.has(key)) return false;
                        seen.add(key);
                        return true;
                      });
                      return deduplicated.map((msg, idx) => (
                      <div key={msg.id || `msg-${idx}`} className="chat-message-wrapper">
                        <div className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[70%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-cyan-500/20 border border-cyan-500/40' : 'bg-white/10 border border-white/20'}`}>
                            {msg.imageUrl && (
                              <img src={msg.imageUrl} alt="uploaded" className="max-w-[240px] h-auto rounded-lg mb-2" data-testid={`image-message-${msg.id}`} />
                            )}
                            <MarkdownMessage content={msg.content} />
                            {msg.createdAt && !isNaN(new Date(msg.createdAt).getTime()) && (
                              <p className="text-xs opacity-70 mt-1">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            )}
                          </div>
                        </div>
                        {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                          <div className="flex justify-start pl-0">
                            <div className="flex flex-wrap gap-2 max-w-xs lg:max-w-md">
                              {msg.suggestedActions.map((action) => (
                                <Button
                                  key={action.action}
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
                      ));
                    })()}
                    
                    {streamingMessage && (
                      <div className="chat-message-wrapper">
                        <div className="flex w-full justify-start">
                          <div className="max-w-[70%] p-3 rounded-2xl text-sm bg-white/10 border border-white/20">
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
                              {streamingActions.map((action) => (
                                <Button
                                  key={action.action}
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
            {chatHistory.length === 0 && !streamingMessage && !isStreaming && showSuggestions && (
              <div className="flex-shrink-0 px-6 py-4 border-t border-primary/10 space-y-3 transition-all duration-300" style={{ maxHeight: showSuggestions ? '200px' : '0px', overflow: 'hidden', opacity: showSuggestions ? 1 : 0 }}>
                <p className="text-sm font-semibold text-muted-foreground">Try Asking Me About...</p>
                <div className="flex gap-3 overflow-x-auto pb-2 -mx-2 px-2 scroll-smooth">
                  {smartPrompts.map((prompt: { text: string; icon: any }) => (
                    <button
                      key={prompt.text}
                      onClick={() => handleQuickAction(prompt.text)}
                      className="flex-shrink-0 text-left px-4 py-2.5 rounded-lg border border-accent/40 bg-gradient-to-r from-accent/10 to-primary/10 hover:from-accent/20 hover:to-primary/20 transition-all text-base font-medium line-clamp-2 flex items-center gap-2 whitespace-nowrap backdrop-blur-sm hover:border-accent/70 hover:shadow-lg hover:shadow-accent/30"
                      data-testid={`prompt-suggestion-${prompt.text.substring(0, 8)}`}
                    >
                      <prompt.icon className="h-4 w-4 text-accent flex-shrink-0" />
                      <span className="hidden sm:inline">{prompt.text}</span>
                      <span className="sm:hidden text-xs">{prompt.text.substring(0, 16)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat Input - Fixed at Bottom with High Z-Index */}
            <div className="flex-shrink-0 relative z-20 border-t border-white/8 bg-background px-6 py-4">
              {/* Image Attachments Preview - Compact Glass-Themed */}
              {pendingAttachments.length > 0 && (
                <div className="mb-2 flex gap-2 overflow-x-auto items-center flex-wrap" style={{ scrollBehavior: 'smooth', maxHeight: '100px' }}>
                  {pendingAttachments.map((attachment, idx) => (
                    <div 
                      key={idx} 
                      className="relative flex-shrink-0 group"
                      data-testid={`attachment-preview-${idx}`}
                      style={{
                        animation: 'slideIn 150ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                      }}
                    >
                      <style>{`
                        @keyframes slideIn {
                          from {
                            opacity: 0;
                            transform: scale(0.8);
                          }
                          to {
                            opacity: 1;
                            transform: scale(1);
                          }
                        }
                      `}</style>
                      
                      {/* Compact Glass Thumbnail (60x60px) */}
                      <div 
                        className="relative w-[60px] h-[60px] rounded-[10px] overflow-hidden transition-all duration-200"
                        style={{
                          background: 'rgba(255, 255, 255, 0.04)',
                          backdropFilter: 'blur(10px)',
                          border: '1px solid rgba(0, 200, 255, 0.12)',
                          boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1), inset 0 1px 1px rgba(255, 255, 255, 0.08)',
                        }}
                      >
                        <img 
                          src={attachment.preview} 
                          alt={`attachment-${idx}`}
                          className="h-full w-full object-cover group-hover:brightness-110 transition-all duration-200"
                        />
                        
                        {/* Subtle Overlay on Hover */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" 
                          style={{
                            background: 'linear-gradient(135deg, rgba(0, 255, 255, 0.08) 0%, rgba(0, 200, 255, 0.04) 100%)',
                          }}
                        />
                      </div>
                      
                      {/* Compact Remove Button */}
                      <button
                        type="button"
                        onClick={() => removeAttachment(idx)}
                        className="absolute -top-1.5 -right-1.5 rounded-full h-5 w-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-105 active:scale-95"
                        style={{
                          background: 'rgba(255, 255, 255, 0.12)',
                          backdropFilter: 'blur(6px)',
                          border: '1px solid rgba(0, 200, 255, 0.15)',
                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.15)',
                        }}
                        data-testid={`button-remove-attachment-${idx}`}
                      >
                        <X className="h-3 w-3 text-white" style={{ opacity: 0.7 }} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <button 
                  type="button"
                  className="mr-3 h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition disabled:opacity-50"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isAIActive || isUploadingImages}
                  data-testid="button-upload-image"
                >
                  +
                </button>
                <input 
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  className="hidden"
                  data-testid="input-image-upload"
                  multiple
                />
                <input
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      const form = e.currentTarget.closest('form');
                      if (form) {
                        const submitEvent = new Event('submit', { bubbles: true });
                        form.dispatchEvent(submitEvent);
                      }
                    }
                  }}
                  placeholder="Ask about maintenance, costs, or vehicle health..."
                  disabled={isAIActive || isUploadingImages}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '12px',
                    fontSize: '17px',
                    padding: '16px',
                    color: 'inherit',
                    width: '100%',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(0, 200, 255, 0.7)';
                    e.currentTarget.style.boxShadow = '0 0 12px rgba(0,200,255,0.4)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                  className="flex-1 transition-all duration-200"
                  data-testid="input-chat-message"
                />
                <Button
                  type="submit"
                  disabled={isAIActive || isUploadingImages || (chatMessage.trim().length === 0 && pendingAttachments.length === 0)}
                  className="px-4 bg-gradient-to-r from-accent to-primary hover:opacity-90 transition-all duration-200 hover:scale-105 active:scale-95 rounded-lg shadow-lg hover:shadow-[0_0_20px_rgba(0,200,255,0.5)]"
                  data-testid="button-send-message"
                >
                  {isAIActive || isUploadingImages ? (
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
