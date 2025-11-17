// AI Assistant Page - EvoSync-powered maintenance insights, chat, and analytics
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { EvoAvatar } from "@/components/evo-avatar";
import { Loader2, Send, Sparkles, TrendingUp, AlertTriangle, DollarSign, Clock, Wrench, Info, Brain, Zap, Activity, Plus, Camera, Mic, X, Image as ImageIcon, Video, Play, Eye, Music, ExternalLink } from "lucide-react";
import { SiTiktok, SiInstagram, SiYoutube } from "react-icons/si";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import evoRobot from "@assets/generated_images/Futuristic_AI_robot_assistant_EVO_cfe5deda.png";
import techBackground from "@assets/generated_images/Tech_diagnostic_background_pattern_ba1ccdd3.png";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "wouter";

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
  file: File;
  preview: string;
}

function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className="text-[15px] leading-relaxed space-y-2">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ node, href, children, ...props }) => {
            if (href?.startsWith('/')) {
              return (
                <Link
                  href={href}
                  className="text-primary hover:text-primary/80 underline font-medium transition-colors"
                  data-testid="link-navigation"
                >
                  {children}
                </Link>
              );
            }
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 underline font-medium transition-colors"
                {...props}
              >
                {children}
              </a>
            );
          },
          p: ({ children }) => <div className="my-1">{children}</div>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default function AIAssistant() {
  const [activeTab, setActiveTab] = useState("chat");
  const [chatMessage, setChatMessage] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [predictions, setPredictions] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [streamingMessage, setStreamingMessage] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const { toast} = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch chat history
  const { data: chatHistory = [], isLoading: loadingHistory } = useQuery<ChatMessage[]>({
    queryKey: ["/api/ai/chat-history"],
  });

  // Auto-scroll to bottom when messages change or streaming updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, streamingMessage]);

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
      
      // Add files to FormData
      files.forEach(uploadedFile => {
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
      let buffer = '';
      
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
                // Update immediately for smooth streaming (no batching)
                setStreamingMessage(fullMessage);
              }
              
              if (data.done) {
                setStreamingMessage(fullMessage);
                setIsStreaming(false);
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
      
      // Final update if there's remaining content
      if (fullMessage) {
        setStreamingMessage(fullMessage);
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
          <TabsList className="grid w-full grid-cols-4 bg-card/50 backdrop-blur-sm border border-primary/10">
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
            <TabsTrigger 
              value="reels" 
              data-testid="tab-reels"
              className="data-[state=active]:bg-destructive/20 data-[state=active]:text-destructive"
            >
              <Video className="h-4 w-4 mr-2" />
              Reels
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
                {/* Chat Messages - Cyberpunk Style */}
                <div className="h-[450px] w-full rounded-lg border border-primary/10 bg-background/30 backdrop-blur-sm overflow-hidden" data-testid="scroll-chat-messages">
                  {loadingHistory ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center space-y-3">
                        <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                        <p className="text-sm text-muted-foreground">Loading messages...</p>
                      </div>
                    </div>
                  ) : chatHistory.length === 0 && !isStreaming ? (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-6 p-4">
                      <div className="relative">
                        <div className="absolute inset-0 bg-accent/20 blur-2xl" />
                        <EvoAvatar size="lg" />
                      </div>
                      <div className="space-y-3">
                        <p className="text-lg font-semibold">EvoSync</p>
                        <p className="text-sm text-muted-foreground max-w-md">
                          I'm your intelligent automotive companion. Try asking:
                        </p>
                        <div className="space-y-2">
                          {[
                            "When was my last oil change?",
                            "Analyze my maintenance costs",
                            "What's my vehicle health status?",
                          ].map((example, i) => (
                            <div key={i} className="px-4 py-2 rounded-lg bg-muted text-sm">
                              "{example}"
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <ScrollArea className="h-full">
                      <div className="p-4 space-y-3">
                        {chatHistory.map((msg) => (
                          <div
                            key={msg.id}
                            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} items-end gap-2`}
                          >
                            {/* AI Avatar on Left */}
                            {msg.role === "assistant" && (
                              <div className="flex-shrink-0">
                                <EvoAvatar size="sm" />
                              </div>
                            )}
                            
                            {/* Message Bubble */}
                            <div
                              className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                                msg.role === "user"
                                  ? "bg-primary/60 text-white rounded-br-sm"
                                  : "bg-accent/10 border border-accent/20 text-foreground rounded-bl-sm"
                              }`}
                              data-testid={`message-${msg.role}-${msg.id}`}
                            >
                              <MarkdownMessage content={msg.content} />
                            </div>
                          </div>
                        ))}
                        
                        {/* Streaming Message */}
                        {isStreaming && streamingMessage && (
                          <div className="flex justify-start items-end gap-2">
                            <div className="flex-shrink-0">
                              <EvoAvatar size="sm" />
                            </div>
                            <div className="max-w-[70%] rounded-2xl px-4 py-2 bg-accent/10 border border-accent/20 text-foreground rounded-bl-sm">
                              <MarkdownMessage content={streamingMessage} />
                              <span className="inline-block w-1 h-4 ml-0.5 bg-accent animate-pulse" />
                            </div>
                          </div>
                        )}
                        
                        {/* Typing Indicator */}
                        {chatMutation.isPending && !streamingMessage && (
                          <div className="flex justify-start items-end gap-2">
                            <div className="flex-shrink-0">
                              <EvoAvatar size="sm" />
                            </div>
                            <div className="rounded-2xl px-4 py-3 bg-accent/10 border border-accent/20 rounded-bl-sm" data-testid="ai-typing-indicator">
                              <div className="flex items-center gap-1.5">
                                <div className="w-2 h-2 rounded-full bg-accent typing-dot" />
                                <div className="w-2 h-2 rounded-full bg-accent typing-dot" />
                                <div className="w-2 h-2 rounded-full bg-accent typing-dot" />
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {/* Scroll anchor */}
                        <div ref={messagesEndRef} />
                      </div>
                    </ScrollArea>
                  )}
                </div>

                {/* iMessage-Style Input Area */}
                <form onSubmit={handleSendMessage} className="space-y-2">
                  {/* File Previews */}
                  {uploadedFiles.length > 0 && (
                    <div className="flex gap-2 flex-wrap p-2 bg-muted/50 rounded-lg">
                      {uploadedFiles.map((file, idx) => (
                        <div key={idx} className="relative group">
                          <img
                            src={file.preview}
                            alt={file.file.name}
                            className="h-16 w-16 object-cover rounded-lg border border-primary/20"
                          />
                          <button
                            type="button"
                            onClick={() => setUploadedFiles(uploadedFiles.filter((_, i) => i !== idx))}
                            className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex items-end gap-2">
                    {/* Plus Button with Popover */}
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-10 w-10 rounded-full hover:bg-muted flex-shrink-0"
                          data-testid="button-add-attachment"
                        >
                          <Plus className="h-5 w-5 text-primary" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-56 p-2" side="top" align="start">
                        <div className="space-y-1">
                          {/* File Upload */}
                          <label className="flex items-center gap-3 p-2 hover-elevate rounded-md cursor-pointer">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <ImageIcon className="h-4 w-4 text-primary" />
                            </div>
                            <span className="text-sm font-medium">Photo & Video</span>
                            <input
                              type="file"
                              multiple
                              accept="image/*,video/*"
                              onChange={async (e) => {
                                const files = Array.from(e.target.files || []);
                                if (files.length === 0) return;
                                
                                const newFiles = await Promise.all(
                                  files.map(async (file) => ({
                                    file,
                                    preview: await new Promise<string>((resolve) => {
                                      const reader = new FileReader();
                                      reader.onloadend = () => resolve(reader.result as string);
                                      reader.readAsDataURL(file);
                                    }),
                                  }))
                                );
                                
                                setUploadedFiles([...uploadedFiles, ...newFiles].slice(0, 5));
                              }}
                              className="hidden"
                              data-testid="input-file-upload"
                            />
                          </label>
                          
                          {/* Camera */}
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                                const video = document.createElement('video');
                                video.srcObject = stream;
                                video.play();
                                
                                const canvas = document.createElement('canvas');
                                const context = canvas.getContext('2d')!;
                                
                                setTimeout(() => {
                                  canvas.width = video.videoWidth;
                                  canvas.height = video.videoHeight;
                                  context.drawImage(video, 0, 0);
                                  
                                  canvas.toBlob((blob) => {
                                    if (blob) {
                                      const file = new File([blob], `camera-${Date.now()}.jpg`, { type: 'image/jpeg' });
                                      const preview = canvas.toDataURL('image/jpeg');
                                      setUploadedFiles(prev => [...prev, { file, preview }].slice(0, 5));
                                    }
                                  }, 'image/jpeg');
                                  
                                  stream.getTracks().forEach(track => track.stop());
                                }, 100);
                              } catch (error) {
                                console.error('Camera access denied:', error);
                                toast({
                                  title: "Camera Access Denied",
                                  description: "Please allow camera access to take photos.",
                                  variant: "destructive",
                                });
                              }
                            }}
                            className="flex items-center gap-3 p-2 hover-elevate rounded-md w-full text-left"
                            data-testid="button-camera"
                          >
                            <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center">
                              <Camera className="h-4 w-4 text-accent" />
                            </div>
                            <span className="text-sm font-medium">Camera</span>
                          </button>
                          
                          {/* Microphone */}
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                                // Immediately stop the stream to prevent privacy issues
                                stream.getTracks().forEach(track => track.stop());
                                toast({
                                  title: "Microphone Ready",
                                  description: "Voice recording feature coming soon!",
                                });
                              } catch (error) {
                                console.error('Microphone access denied:', error);
                                toast({
                                  title: "Microphone Access Denied",
                                  description: "Please allow microphone access for voice features.",
                                  variant: "destructive",
                                });
                              }
                            }}
                            className="flex items-center gap-3 p-2 hover-elevate rounded-md w-full text-left"
                            data-testid="button-microphone"
                          >
                            <div className="h-8 w-8 rounded-full bg-chart-2/10 flex items-center justify-center">
                              <Mic className="h-4 w-4 text-chart-2" />
                            </div>
                            <span className="text-sm font-medium">Microphone</span>
                          </button>
                        </div>
                      </PopoverContent>
                    </Popover>
                    
                    {/* Message Input */}
                    <div className="flex-1 relative">
                      <Input
                        placeholder="iMessage"
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        disabled={chatMutation.isPending}
                        data-testid="input-chat-message"
                        className="h-10 rounded-full bg-muted border-0 px-4 focus-visible:ring-1 focus-visible:ring-primary/20"
                      />
                    </div>
                    
                    {/* Send Button */}
                    <Button
                      type="submit"
                      disabled={chatMutation.isPending || (!chatMessage.trim() && uploadedFiles.length === 0)}
                      data-testid="button-send-chat"
                      size="icon"
                      className="h-10 w-10 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground flex-shrink-0"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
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

          {/* Reels Tab */}
          <TabsContent value="reels" className="space-y-4">
            <Card className="border-destructive/20 bg-card/50 backdrop-blur-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-destructive/5 to-primary/5" />
              <div className="absolute -top-20 right-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse" />
              
              <CardHeader className="relative z-10">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Video className="h-5 w-5 text-accent" />
                      <CardTitle className="text-xl bg-gradient-to-r from-accent via-destructive to-primary bg-clip-text text-transparent">
                        Reels
                      </CardTitle>
                    </div>
                    <CardDescription>
                      Viral car edits and cinematic content from top creators
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="border-accent/30 text-accent">
                    <Music className="h-3 w-3 mr-1" />
                    Phonk Edits
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {[
                    {
                      title: "BMW M4 Phonk Edit",
                      car: "BMW M4 Competition",
                      creator: "@rift.clb",
                      sound: "9mm (Slowed + Reverb)",
                      views: "2.8M",
                      platform: "tiktok" as const,
                      thumbnail: "linear-gradient(135deg, #1e40af 0%, #7c3aed 100%)",
                      duration: "0:24",
                      hashtags: "#bmw #m4 #phonk",
                      url: "https://www.tiktok.com/@rift.clb/video/7480942123282337066"
                    },
                    {
                      title: "GTR + Supra + BMW Mix",
                      car: "JDM Legends Compilation",
                      creator: "@e30princesss",
                      sound: "Tokyo Drift (Phonk Remix)",
                      views: "5.1M",
                      platform: "tiktok" as const,
                      thumbnail: "linear-gradient(135deg, #dc2626 0%, #000000 100%)",
                      duration: "1:02",
                      hashtags: "#gtr #supra #bmw",
                      url: "https://www.tiktok.com/@e30princesss/video/7538054423596043542"
                    },
                    {
                      title: "Supra MK4 4K Cinematic",
                      car: "Toyota Supra MK4",
                      creator: "@swxft.404",
                      sound: "MONTAGEM ALUCINANTE",
                      views: "8.7M",
                      platform: "tiktok" as const,
                      thumbnail: "linear-gradient(135deg, #f97316 0%, #fbbf24 100%)",
                      duration: "0:18",
                      hashtags: "#supra #mk4 #4k",
                      url: "https://www.tiktok.com/@swxft.404/video/7267126919009733921"
                    },
                    {
                      title: "McLaren P1 Compilation",
                      car: "McLaren P1",
                      creator: "@john.clips",
                      sound: "LAZA - RXTVATE",
                      views: "4.2M",
                      platform: "tiktok" as const,
                      thumbnail: "linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)",
                      duration: "0:35",
                      hashtags: "#mclaren #p1 #hypercar",
                      url: "https://www.tiktok.com/@john.clips/video/7433230354716167467"
                    },
                    {
                      title: "BMW M4 Adrenaline",
                      car: "BMW M4 F82",
                      creator: "Instagram Reels",
                      sound: "Phonk Adrenaline Mix",
                      views: "1.2M",
                      platform: "instagram" as const,
                      thumbnail: "linear-gradient(135deg, #1e3a8a 0%, #ec4899 100%)",
                      duration: "0:30",
                      hashtags: "#bmw #m4 #adrenaline",
                      url: "https://www.instagram.com/reel/DHUKEsLSKwu/"
                    },
                    {
                      title: "McLaren P1 Remnant Media",
                      car: "McLaren P1 Supercar",
                      creator: "@db.caredits",
                      sound: "VEM VEM EXTREME SLOWED",
                      views: "3.1M",
                      platform: "tiktok" as const,
                      thumbnail: "linear-gradient(135deg, #22c55e 0%, #0ea5e9 100%)",
                      duration: "0:25",
                      hashtags: "#mclaren #p1 #supercar",
                      url: "https://www.tiktok.com/@db.caredits/video/7422650467118894343"
                    },
                  ].map((reel, index) => (
                    <Card 
                      key={index}
                      className="hover-elevate bg-gradient-to-br from-card to-card/50 relative overflow-hidden group border-accent/20"
                      data-testid={`card-reel-${index}`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-background/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      
                      {/* Video Thumbnail */}
                      <div 
                        className="relative w-full h-48 overflow-hidden"
                        style={{ background: reel.thumbnail }}
                      >
                        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] group-hover:backdrop-blur-[1px] transition-all" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-16 h-16 rounded-full bg-primary/90 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xl shadow-primary/50">
                            <Play className="h-8 w-8 text-background ml-1" fill="currentColor" />
                          </div>
                        </div>
                        
                        {/* Duration Badge */}
                        <div className="absolute bottom-2 right-2">
                          <Badge variant="secondary" className="bg-black/80 backdrop-blur-sm text-white border-0 text-xs font-mono">
                            {reel.duration}
                          </Badge>
                        </div>
                        
                        {/* Platform Badge */}
                        <div className="absolute top-2 left-2">
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${
                              reel.platform === "tiktok" 
                                ? "border-destructive/60 text-destructive bg-destructive/10" 
                                : "border-accent/60 text-accent bg-accent/10"
                            } backdrop-blur-sm`}
                          >
                            {reel.platform === "tiktok" && <SiTiktok className="h-3 w-3 mr-1" />}
                            {reel.platform === "instagram" && <SiInstagram className="h-3 w-3 mr-1" />}
                            {reel.platform}
                          </Badge>
                        </div>
                      </div>
                      
                      <CardHeader className="pb-3 relative z-10">
                        <CardTitle className="text-sm font-bold line-clamp-1">
                          {reel.title}
                        </CardTitle>
                        <CardDescription className="text-xs line-clamp-1">
                          {reel.car}
                        </CardDescription>
                      </CardHeader>
                      
                      <CardContent className="relative z-10 space-y-3">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Music className="h-3 w-3 text-accent" />
                          <span className="truncate">{reel.sound}</span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Eye className="h-3 w-3 text-primary" />
                            <span className="font-mono font-bold text-foreground">{reel.views}</span>
                          </div>
                          <span className="text-[10px] text-muted-foreground">{reel.creator}</span>
                        </div>
                        
                        <div className="text-[10px] text-primary font-mono">
                          {reel.hashtags}
                        </div>
                        
                        <Button 
                          asChild
                          size="sm" 
                          className="w-full mt-2 bg-primary/10 hover:bg-primary/20 border border-primary/30"
                        >
                          <a 
                            href={reel.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-testid={`button-watch-reel-${index}`}
                          >
                            <Play className="h-3 w-3 mr-1" />
                            Watch on {reel.platform === "tiktok" ? "TikTok" : reel.platform === "instagram" ? "Instagram" : "YouTube"}
                            <ExternalLink className="h-3 w-3 ml-1" />
                          </a>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
