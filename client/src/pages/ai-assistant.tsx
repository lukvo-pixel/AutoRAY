// AI Assistant Page - EvoSync-powered maintenance insights, chat, and analytics
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EvoAvatar } from "@/components/evo-avatar";
import { Loader2, Send, Sparkles, TrendingUp, AlertTriangle, DollarSign, Clock, Wrench, Info, Brain, Zap, Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FileUpload } from "@/components/file-upload";
import evoRobot from "@assets/generated_images/Futuristic_AI_robot_assistant_EVO_cfe5deda.png";
import techBackground from "@assets/generated_images/Tech_diagnostic_background_pattern_ba1ccdd3.png";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

interface Prediction {
  serviceName: string;
  description: string;
  dueIn: string;
  estimatedCost: string;
  priority: "high" | "medium" | "low";
  reason: string;
}

interface Anomaly {
  type: string;
  description: string;
  severity: "high" | "medium" | "low";
  recommendation: string;
}

interface UploadedFile {
  id: string;
  file: File;
  preview?: string;
  type: 'image' | 'document' | 'other';
}

export default function AIAssistant() {
  const [activeTab, setActiveTab] = useState("chat");
  const [chatMessage, setChatMessage] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [predictions, setPredictions] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [streamingMessage, setStreamingMessage] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [hasRequestedPermissions, setHasRequestedPermissions] = useState(false);
  const { toast } = useToast();

  // Fetch chat history
  const { data: chatHistory = [], isLoading: loadingHistory } = useQuery<ChatMessage[]>({
    queryKey: ["/api/ai/chat-history"],
  });

  // Clear chat history when user closes/leaves the website
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Use fetch with keepalive for reliable cleanup on actual page unload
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

  // Chat mutation with streaming support
  const chatMutation = useMutation({
    mutationFn: async ({ message, files }: { message: string; files: UploadedFile[] }) => {
      const formData = new FormData();
      formData.append('message', message);
      
      // Add image files to FormData
      files.filter(f => f.type === 'image').forEach(uploadedFile => {
        formData.append('images', uploadedFile.file);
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
      let buffer = ''; // Accumulate incomplete chunks
      
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        
        // Keep the last incomplete line in the buffer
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
                setIsStreaming(false);
                // Keep final message visible, cleared in onSuccess
                return { success: true, finalContent: data.finalContent || fullMessage };
              }
              
              if (data.error) {
                throw new Error(data.error);
              }
            } catch (parseError) {
              console.warn('SSE parse error:', parseError, 'Line:', line);
            }
          }
        }
      }
      
      setIsStreaming(false);
      return { success: true };
    },
    onSuccess: async () => {
      setChatMessage("");
      setUploadedFiles([]);
      // Invalidate and wait for query to complete before clearing streaming message
      await queryClient.invalidateQueries({ queryKey: ["/api/ai/chat-history"] });
      await queryClient.refetchQueries({ queryKey: ["/api/ai/chat-history"] });
      // Now safe to clear - new data is loaded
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

  // Predict maintenance mutation
  const predictMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai/predict", {});
      return await response.json();
    },
    onSuccess: (data: any) => {
      setPredictions(data);
      if (!data.success) {
        toast({
          title: "Prediction Error",
          description: data.message || "Failed to generate predictions",
          variant: "destructive",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Prediction Error",
        description: error.message || "Failed to generate predictions",
        variant: "destructive",
      });
    },
  });

  // Analyze maintenance mutation
  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai/analyze", {});
      return await response.json();
    },
    onSuccess: (data: any) => {
      setAnalytics(data);
      if (!data.success) {
        toast({
          title: "Analytics Error",
          description: data.message || "Failed to analyze data",
          variant: "destructive",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Analytics Error",
        description: error.message || "Failed to analyze data",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() && uploadedFiles.length === 0) return;
    chatMutation.mutate({ 
      message: chatMessage || "Please analyze these images", 
      files: uploadedFiles 
    });
  };

  const handlePredict = () => {
    setPredictions(null);
    predictMutation.mutate();
  };

  const handleAnalyze = () => {
    setAnalytics(null);
    analyzeMutation.mutate();
  };

  // Request camera and microphone permissions
  const requestMediaPermissions = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setHasRequestedPermissions(true);
      toast({
        title: "Permissions Granted",
        description: "Camera and microphone access enabled for EvoSync",
      });
    } catch (error) {
      console.error("Media permission error:", error);
      toast({
        title: "Permissions Denied",
        description: "Camera and microphone access is required for advanced features",
        variant: "destructive",
      });
    }
  };

  const isAIActive = chatMutation.isPending || predictMutation.isPending || analyzeMutation.isPending;

  return (
    <div className="min-h-screen relative">
      {/* Futuristic Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-accent/5" />
        <img 
          src={techBackground} 
          alt="" 
          className="w-full h-full object-cover opacity-5"
        />
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, rgba(179, 102, 255, 0.05) 0%, transparent 50%),
                           radial-gradient(circle at 80% 50%, rgba(0, 212, 255, 0.05) 0%, transparent 50%)`,
        }} />
      </div>

      <div className="relative z-10 container max-w-7xl mx-auto p-6 space-y-6">
        {/* EvoSync Header */}
        <div className="relative rounded-2xl overflow-hidden border border-accent/20 bg-gradient-to-br from-accent/10 via-background/50 to-background/50 backdrop-blur-sm">
          <div className="absolute inset-0 bg-gradient-to-r from-accent/5 via-transparent to-primary/5" />
          
          <div className="relative z-10 grid md:grid-cols-[auto,1fr] gap-6 p-8 items-center">
            {/* EvoSync Animated Avatar */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-accent via-primary to-accent blur-xl opacity-30 group-hover:opacity-50 transition-opacity animate-pulse-glow" />
              <div className="relative flex items-center justify-center w-32 h-32 md:w-40 md:h-40 rounded-2xl bg-gradient-to-br from-accent/20 to-primary/20 border-2 border-accent/30">
                <div className="animate-float-spin">
                  <Sparkles className="w-16 h-16 md:w-20 md:h-20 text-accent" />
                </div>
              </div>
              
              {/* Status Indicator */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full border border-accent/30 bg-background/90 backdrop-blur-sm flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isAIActive ? 'bg-chart-2 animate-pulse' : 'bg-accent'}`} />
                <span className="text-xs font-medium">{isAIActive ? 'Processing' : 'Online'}</span>
              </div>
            </div>

            {/* EvoSync Info */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl md:text-5xl font-bold">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-primary to-accent animate-gradient-x">
                      EvoSync
                    </span>
                  </h1>
                  <Badge className="bg-accent/20 text-accent border-accent/30">
                    <Brain className="h-3 w-3 mr-1" />
                    AI Assistant
                  </Badge>
                </div>
                <p className="text-xl text-muted-foreground">
                  Your Intelligent Automotive Copilot
                </p>
              </div>

              <div className="flex flex-wrap gap-4">
                {[
                  { icon: Brain, label: "Neural Analysis", color: "text-accent" },
                  { icon: Activity, label: "Real-time Insights", color: "text-primary" },
                  { icon: Zap, label: "Predictive AI", color: "text-chart-2" },
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-primary/10 bg-background/50 backdrop-blur-sm">
                    <feature.icon className={`h-4 w-4 ${feature.color}`} />
                    <span className="text-sm">{feature.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Tabs with Futuristic Style */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-card/50 backdrop-blur-sm border border-primary/10">
            <TabsTrigger 
              value="chat" 
              data-testid="tab-chat"
              className="data-[state=active]:bg-accent/20 data-[state=active]:text-accent"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Neural Chat
            </TabsTrigger>
            <TabsTrigger 
              value="insights" 
              data-testid="tab-insights"
              className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Predictions
            </TabsTrigger>
            <TabsTrigger 
              value="analytics" 
              data-testid="tab-analytics"
              className="data-[state=active]:bg-chart-2/20 data-[state=active]:text-chart-2"
            >
              <Activity className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Chat Tab */}
          <TabsContent value="chat" className="space-y-4">
            <Card className="border-accent/20 bg-card/50 backdrop-blur-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent" />
              
              <CardHeader className="relative z-10">
                <CardTitle className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-accent/10">
                    <Sparkles className="h-5 w-5 text-accent" />
                  </div>
                  Neural Interface
                </CardTitle>
                <CardDescription>
                  Communicate with EvoSync using natural language
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4 relative z-10">
                {/* Chat Messages */}
                <ScrollArea className="h-[450px] w-full rounded-lg border border-primary/10 bg-background/30 backdrop-blur-sm p-4" data-testid="scroll-chat-messages">
                  {loadingHistory ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center space-y-3">
                        <Loader2 className="h-8 w-8 animate-spin text-accent mx-auto" />
                        <p className="text-sm text-muted-foreground">Initializing neural link...</p>
                      </div>
                    </div>
                  ) : chatHistory.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
                      <div className="relative">
                        <div className="absolute inset-0 bg-accent/20 blur-2xl" />
                        <EvoAvatar size="lg" />
                      </div>
                      <div className="space-y-3">
                        <p className="text-lg font-semibold">EvoSync Neural Interface Active</p>
                        <p className="text-sm text-muted-foreground max-w-md">
                          I'm your intelligent automotive companion. Try asking:
                        </p>
                        <div className="space-y-2">
                          {[
                            "When was my last oil change?",
                            "Analyze my maintenance costs",
                            "What's my vehicle health status?",
                          ].map((example, i) => (
                            <div key={i} className="px-4 py-2 rounded-lg border border-accent/20 bg-accent/5 text-sm">
                              "{example}"
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {chatHistory.map((msg) => (
                        <div
                          key={msg.id}
                          className={`chat-message flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                          data-testid={`message-${msg.role}-${msg.id}`}
                        >
                          {msg.role === "assistant" && (
                            <div className="relative">
                              <div className="absolute inset-0 bg-accent/20 blur-md" />
                              <EvoAvatar size="sm" />
                            </div>
                          )}
                          <div
                            className={`rounded-xl px-4 py-3 max-w-[80%] ${
                              msg.role === "user"
                                ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-lg"
                                : "bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 backdrop-blur-sm"
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                          </div>
                        </div>
                      ))}
                      {/* Streaming Message with Typewriter Effect */}
                      {isStreaming && streamingMessage && (
                        <div className="flex gap-3 justify-start">
                          <div className="relative">
                            <div className="absolute inset-0 bg-accent/30 blur-md animate-pulse" />
                            <EvoAvatar size="sm" animated />
                          </div>
                          <div className="rounded-xl px-4 py-3 max-w-[80%] bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 backdrop-blur-sm">
                            <p className="text-sm whitespace-pre-wrap leading-relaxed">{streamingMessage}</p>
                            <span className="inline-block w-1 h-4 ml-0.5 bg-accent animate-pulse" />
                          </div>
                        </div>
                      )}
                      
                      {/* Typing Indicator (only when no streaming message yet) */}
                      {chatMutation.isPending && !streamingMessage && (
                        <div className="flex gap-3 justify-start" data-testid="ai-typing-indicator">
                          <div className="relative">
                            <div className="absolute inset-0 bg-accent/30 blur-md animate-pulse" />
                            <EvoAvatar size="sm" animated />
                          </div>
                          <div className="rounded-xl px-6 py-4 bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 backdrop-blur-sm">
                            <div className="flex items-center gap-1.5">
                              <div className="w-2 h-2 rounded-full bg-accent typing-dot" />
                              <div className="w-2 h-2 rounded-full bg-accent typing-dot" />
                              <div className="w-2 h-2 rounded-full bg-accent typing-dot" />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </ScrollArea>

                {/* Permission Request Banner */}
                {!hasRequestedPermissions && (
                  <Alert className="bg-gradient-to-r from-accent/10 to-primary/10 border-accent/30">
                    <Info className="h-4 w-4 text-accent" />
                    <AlertTitle>Enable Advanced Features</AlertTitle>
                    <AlertDescription className="flex items-center justify-between">
                      <span className="text-sm">Allow camera and microphone access for voice commands and visual analysis</span>
                      <Button 
                        size="sm" 
                        onClick={requestMediaPermissions}
                        className="ml-4 bg-accent hover:bg-accent/90"
                        data-testid="button-request-permissions"
                      >
                        Enable Access
                      </Button>
                    </AlertDescription>
                  </Alert>
                )}

                {/* File Upload for Analysis */}
                <FileUpload
                  files={uploadedFiles}
                  maxFiles={5}
                  onFilesChange={(files) => {
                    setUploadedFiles(files);
                  }}
                  className="mt-4"
                />

                {/* Chat Input */}
                <form onSubmit={handleSendMessage} className="flex gap-3">
                  <div className="flex-1 relative">
                    <Input
                      placeholder="Ask EvoSync anything..."
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      disabled={chatMutation.isPending}
                      data-testid="input-chat-message"
                      className="h-12 bg-background/50 border-primary/20 focus:border-accent pr-10"
                    />
                    {chatMessage && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Sparkles className="h-4 w-4 text-accent animate-pulse" />
                      </div>
                    )}
                  </div>
                  <Button
                    type="submit"
                    disabled={chatMutation.isPending || (!chatMessage.trim() && uploadedFiles.length === 0)}
                    data-testid="button-send-chat"
                    size="lg"
                    className="h-12 px-6 glow-accent"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Insights Tab - Predictive Maintenance */}
          <TabsContent value="insights" className="space-y-4">
            <Card className="border-primary/20 bg-card/50 backdrop-blur-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
              
              <CardHeader className="relative z-10">
                <CardTitle className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  Predictive Intelligence
                </CardTitle>
                <CardDescription>
                  AI-powered forecasting for maintenance needs
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4 relative z-10">
                <Button
                  onClick={handlePredict}
                  disabled={predictMutation.isPending}
                  data-testid="button-generate-predictions"
                  size="lg"
                  className="glow-primary"
                >
                  {predictMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Analyzing Neural Patterns...
                    </>
                  ) : (
                    <>
                      <Brain className="h-4 w-4 mr-2" />
                      Generate Predictions
                    </>
                  )}
                </Button>

                {predictions && predictions.success && (
                  <div className="space-y-4" data-testid="container-predictions">
                    {predictions.summary && (
                      <Alert className="border-primary/20 bg-primary/5">
                        <Info className="h-4 w-4 text-primary" />
                        <AlertTitle>Neural Analysis</AlertTitle>
                        <AlertDescription>{predictions.summary}</AlertDescription>
                      </Alert>
                    )}

                    <div className="space-y-3">
                      {predictions.predictions?.map((pred: Prediction, idx: number) => (
                        <Card 
                          key={idx} 
                          className="border-l-4 hover-elevate relative overflow-hidden group" 
                          style={{ 
                            borderLeftColor: pred.priority === "high" 
                              ? "hsl(var(--destructive))" 
                              : pred.priority === "medium" 
                              ? "hsl(var(--chart-4))" 
                              : "hsl(var(--chart-2))" 
                          }} 
                          data-testid={`card-prediction-${idx}`}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                          
                          <CardHeader className="pb-3 relative z-10">
                            <div className="flex items-start justify-between">
                              <div className="space-y-1 flex-1">
                                <CardTitle className="text-lg flex items-center gap-2">
                                  {pred.serviceName}
                                  {pred.priority === "high" && <Zap className="h-4 w-4 text-destructive" />}
                                </CardTitle>
                                <CardDescription>{pred.description}</CardDescription>
                              </div>
                              <Badge 
                                variant={pred.priority === "high" ? "destructive" : "secondary"}
                                className="capitalize"
                              >
                                {pred.priority}
                              </Badge>
                            </div>
                          </CardHeader>
                          
                          <CardContent className="space-y-3 relative z-10">
                            <div className="flex items-center gap-6 text-sm">
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-primary" />
                                <span className="font-medium">{pred.dueIn}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <DollarSign className="h-4 w-4 text-chart-2" />
                                <span className="font-medium">{pred.estimatedCost}</span>
                              </div>
                            </div>
                            <Separator className="bg-primary/10" />
                            <p className="text-sm text-muted-foreground leading-relaxed">{pred.reason}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {predictions && !predictions.success && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Analysis Failed</AlertTitle>
                    <AlertDescription>
                      {predictions.message || "Unable to generate predictions"}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            <Card className="border-chart-2/20 bg-card/50 backdrop-blur-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-chart-2/5 to-transparent" />
              
              <CardHeader className="relative z-10">
                <CardTitle className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-chart-2/10">
                    <Activity className="h-5 w-5 text-chart-2" />
                  </div>
                  Deep Analytics
                </CardTitle>
                <CardDescription>
                  Advanced pattern recognition and anomaly detection
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4 relative z-10">
                <Button
                  onClick={handleAnalyze}
                  disabled={analyzeMutation.isPending}
                  data-testid="button-analyze-data"
                  size="lg"
                  className="bg-chart-2 hover:bg-chart-2/90 text-background"
                  style={{ boxShadow: "0 0 20px rgba(0, 255, 136, 0.3)" }}
                >
                  {analyzeMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Deep Learning Analysis...
                    </>
                  ) : (
                    <>
                      <Wrench className="h-4 w-4 mr-2" />
                      Run Deep Analysis
                    </>
                  )}
                </Button>

                {analytics && analytics.success && (
                  <div className="space-y-4" data-testid="container-analytics">
                    {analytics.summary && (
                      <Alert className="border-chart-2/20 bg-chart-2/5">
                        <Info className="h-4 w-4 text-chart-2" />
                        <AlertTitle>System Health</AlertTitle>
                        <AlertDescription>{analytics.summary}</AlertDescription>
                      </Alert>
                    )}

                    {analytics.trends && (
                      <Card className="hover-elevate">
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            Cost Trend Analysis
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-3">
                            <div className={`p-3 rounded-lg ${
                              analytics.trends.costTrend === "increasing" 
                                ? "bg-destructive/10" 
                                : "bg-chart-2/10"
                            }`}>
                              <TrendingUp className={`h-6 w-6 ${
                                analytics.trends.costTrend === "increasing" 
                                  ? "text-destructive" 
                                  : "text-chart-2"
                              }`} />
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold capitalize text-lg">{analytics.trends.costTrend}</p>
                              <p className="text-sm text-muted-foreground">{analytics.trends.explanation}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {analytics.anomalies && analytics.anomalies.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5 text-destructive" />
                          Detected Anomalies
                        </h3>
                        {analytics.anomalies.map((anomaly: Anomaly, idx: number) => (
                          <Alert 
                            key={idx} 
                            variant={anomaly.severity === "high" ? "destructive" : "default"}
                            className="border-l-4"
                            style={{
                              borderLeftColor: anomaly.severity === "high" 
                                ? "hsl(var(--destructive))" 
                                : "hsl(var(--chart-4))"
                            }}
                            data-testid={`alert-anomaly-${idx}`}
                          >
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle className="capitalize font-semibold">
                              {anomaly.type.replace(/_/g, " ")}
                            </AlertTitle>
                            <AlertDescription className="space-y-2">
                              <p>{anomaly.description}</p>
                              <div className="pt-2 border-t border-primary/10">
                                <p className="text-sm font-medium flex items-center gap-2">
                                  <Wrench className="h-3 w-3" />
                                  {anomaly.recommendation}
                                </p>
                              </div>
                            </AlertDescription>
                          </Alert>
                        ))}
                      </div>
                    )}

                    {analytics.recommendations && analytics.recommendations.length > 0 && (
                      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-primary" />
                            AI Recommendations
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-3">
                            {analytics.recommendations.map((rec: string, idx: number) => (
                              <li 
                                key={idx} 
                                className="flex gap-3 items-start p-3 rounded-lg border border-primary/10 bg-background/50 hover-elevate" 
                                data-testid={`text-recommendation-${idx}`}
                              >
                                <div className="mt-0.5 h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                                  <div className="h-2 w-2 rounded-full bg-primary" />
                                </div>
                                <span className="text-sm leading-relaxed">{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}

                {analytics && !analytics.success && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Analysis Failed</AlertTitle>
                    <AlertDescription>
                      {analytics.message || "Unable to analyze data"}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
