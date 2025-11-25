import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EvoAvatar } from "@/components/evo-avatar";
import { MarkdownMessage } from "@/components/markdown-message";
import { Wrench, Zap, Clock, Send, MapPin, Activity, Brain, Plus, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import type { Vehicle } from "@shared/schema";

export default function AIAssistant() {
import { AlertTriangle, DollarSign } from "lucide-react";
  const [location, setLocation] = useLocation();
  const [activeVehicleId, setActiveVehicleId] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("dashboard-activeVehicleId");
    }
    return null;
  });

  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{ id: string; role: "user" | "assistant"; content: string; createdAt: string }>>([]);
  const [streamingMessage, setStreamingMessage] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isAIActive, setIsAIActive] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: vehicles } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const activeVehicle = vehicles?.find((v) => v.id === activeVehicleId);

  useEffect(() => {
    setLoadingHistory(false);
  }, []);

  const quickActions = [
    { label: "Service Due?", prompt: "When is my next scheduled service?", icon: Clock },
    { label: "Cost Forecast", prompt: "What's my estimated maintenance cost for the next 6 months?", icon: Zap },
    { label: "Health Check", prompt: "What's the current health status of my vehicle?", icon: Brain },
  ];

  const smartPrompts = [
    { text: "Check maintenance schedule", icon: Clock },
    { text: "Estimate repair costs", icon: Zap },
    { text: "Find nearby mechanics", icon: MapPin },
    { text: "View service history", icon: Activity },
  ];

  const insights = [
    { label: "Predictive Alerts", value: "2 items", color: "text-primary", icon: AlertTriangle },
    { label: "Cost Forecast", value: "$450", color: "text-accent", icon: DollarSign },
    { label: "Next Service", value: "2,300 mi", color: "text-chart-2", icon: Wrench },
    { label: "Health Score", value: "85%", color: "text-primary", icon: Activity },
  ];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    setChatHistory((prev) => [...prev, { id: Date.now().toString(), role: "user", content: chatMessage, createdAt: new Date().toISOString() }]);
    setChatMessage("");
    setIsStreaming(true);
    setIsAIActive(true);

    setTimeout(() => {
      setStreamingMessage("I'm processing your request...");
      setTimeout(() => {
        setChatHistory((prev) => [...prev, { id: (Date.now() + 1).toString(), role: "assistant", content: "This is a placeholder response.", createdAt: new Date().toISOString() }]);
        setStreamingMessage("");
        setIsStreaming(false);
        setIsAIActive(false);
      }, 1000);
    }, 500);
  };

  const handleQuickAction = (prompt: string) => {
    setChatMessage(prompt);
  };

  const handleVehicleCardClick = () => {
    setLocation("/vehicles");
  };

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

      {/* Two-Column Layout */}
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

        {/* Main Content - Two Columns (28% left, 72% center) */}
        <div className="flex-1 flex overflow-hidden gap-4 p-4">
          {/* LEFT SIDEBAR (28%) - Vehicle Info, Quick Actions, Timeline */}
          <div className="w-[28%] flex-shrink-0 overflow-y-auto space-y-4 pr-2 hidden lg:block">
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
                        <p className="font-semibold text-sm text-chart-2">✓ Healthy</p>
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

            {/* Actions Card */}
            <Card className="border-primary/10 bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-primary" />
                  Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full text-xs hover-elevate" 
                  onClick={() => setLocation("/maintenance/new")}
                  data-testid="button-add-maintenance"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add to Log
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full text-xs hover-elevate"
                  onClick={() => setShowReminderModal(true)}
                  data-testid="button-schedule-reminder"
                >
                  <Clock className="h-3 w-3 mr-1" />
                  Schedule
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full text-xs hover-elevate"
                  onClick={() => setLocation("/find-mechanics")}
                  data-testid="button-find-mechanic"
                >
                  <MapPin className="h-3 w-3 mr-1" />
                  Find Mechanic
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full text-xs hover-elevate"
                  onClick={() => setLocation("/history")}
                  data-testid="button-view-history"
                >
                  <Activity className="h-3 w-3 mr-1" />
                  History
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* CENTER COLUMN (72%) - AI Chat */}
          <div className="flex-1 flex flex-col overflow-hidden lg:w-[72%]">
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
        </div>
      </div>
    </div>
  );
}
