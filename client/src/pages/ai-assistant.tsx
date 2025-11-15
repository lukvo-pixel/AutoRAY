// AI Assistant Page - EVO-powered maintenance insights, chat, and analytics
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EvoAvatar } from "@/components/evo-avatar";
import { Loader2, Send, Sparkles, TrendingUp, AlertTriangle, DollarSign, Clock, Wrench, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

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

export default function AIAssistant() {
  const [activeTab, setActiveTab] = useState("chat");
  const [chatMessage, setChatMessage] = useState("");
  const [predictions, setPredictions] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const { toast } = useToast();

  // Fetch chat history
  const { data: chatHistory = [], isLoading: loadingHistory } = useQuery<ChatMessage[]>({
    queryKey: ["/api/ai/chat-history"],
  });

  // Chat mutation
  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/ai/chat", { message });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/chat-history"] });
      setChatMessage("");
    },
    onError: (error: Error) => {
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
      return await apiRequest("POST", "/api/ai/predict", {});
    },
    onSuccess: (data) => {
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
      return await apiRequest("POST", "/api/ai/analyze", {});
    },
    onSuccess: (data) => {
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
    if (!chatMessage.trim()) return;
    chatMutation.mutate(chatMessage);
  };

  const handlePredict = () => {
    setPredictions(null); // Clear stale data
    predictMutation.mutate();
  };

  const handleAnalyze = () => {
    setAnalytics(null); // Clear stale data
    analyzeMutation.mutate();
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500";
      case "medium":
        return "bg-yellow-500";
      case "low":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="container max-width-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <EvoAvatar size="lg" animated={chatMutation.isPending || predictMutation.isPending || analyzeMutation.isPending} />
        <div>
          <h1 className="text-3xl font-bold">EVO AI Assistant</h1>
          <p className="text-muted-foreground">
            Your intelligent automotive maintenance companion
          </p>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="chat" data-testid="tab-chat">
            <Sparkles className="h-4 w-4 mr-2" />
            Chat
          </TabsTrigger>
          <TabsTrigger value="insights" data-testid="tab-insights">
            <TrendingUp className="h-4 w-4 mr-2" />
            Insights
          </TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">
            <AlertTriangle className="h-4 w-4 mr-2" />
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* Chat Tab */}
        <TabsContent value="chat" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Chat with EVO
              </CardTitle>
              <CardDescription>
                Ask questions about your maintenance history, costs, and schedules
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Chat Messages */}
              <ScrollArea className="h-[400px] w-full rounded-md border p-4" data-testid="scroll-chat-messages">
                {loadingHistory ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : chatHistory.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                    <EvoAvatar size="md" />
                    <div className="space-y-2">
                      <p className="font-medium">Hello! I'm EVO</p>
                      <p className="text-sm text-muted-foreground max-w-md">
                        Ask me anything about your vehicle maintenance! For example:
                      </p>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <p>"When was my last oil change?"</p>
                        <p>"How much have I spent this year?"</p>
                        <p>"What maintenance records do I have?"</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {chatHistory.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                        data-testid={`message-${msg.role}-${msg.id}`}
                      >
                        {msg.role === "assistant" && <EvoAvatar size="sm" />}
                        <div
                          className={`rounded-lg px-4 py-2 max-w-[80%] ${
                            msg.role === "user"
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      </div>
                    ))}
                    {chatMutation.isPending && (
                      <div className="flex gap-3 justify-start">
                        <EvoAvatar size="sm" animated />
                        <div className="rounded-lg px-4 py-2 bg-muted">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </ScrollArea>

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input
                  placeholder="Ask EVO about your vehicle maintenance..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  disabled={chatMutation.isPending}
                  data-testid="input-chat-message"
                />
                <Button
                  type="submit"
                  disabled={chatMutation.isPending || !chatMessage.trim()}
                  data-testid="button-send-chat"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Insights Tab - Predictive Maintenance */}
        <TabsContent value="insights" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Predictive Maintenance Insights
              </CardTitle>
              <CardDescription>
                AI-powered predictions for upcoming maintenance needs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={handlePredict}
                disabled={predictMutation.isPending}
                data-testid="button-generate-predictions"
              >
                {predictMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Predictions
                  </>
                )}
              </Button>

              {predictions && predictions.success && (
                <div className="space-y-4" data-testid="container-predictions">
                  {/* Summary */}
                  {predictions.summary && (
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertTitle>Summary</AlertTitle>
                      <AlertDescription>{predictions.summary}</AlertDescription>
                    </Alert>
                  )}

                  {/* Predictions */}
                  <div className="space-y-3">
                    {predictions.predictions?.map((pred: Prediction, idx: number) => (
                      <Card key={idx} className="border-l-4" style={{ borderLeftColor: `var(--${pred.priority === "high" ? "destructive" : pred.priority === "medium" ? "warning" : "success"})` }} data-testid={`card-prediction-${idx}`}>
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <CardTitle className="text-lg">{pred.serviceName}</CardTitle>
                              <CardDescription>{pred.description}</CardDescription>
                            </div>
                            <Badge variant={pred.priority === "high" ? "destructive" : "secondary"}>
                              {pred.priority}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span>{pred.dueIn}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-4 w-4 text-muted-foreground" />
                              <span>{pred.estimatedCost}</span>
                            </div>
                          </div>
                          <Separator />
                          <p className="text-sm text-muted-foreground">{pred.reason}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {predictions && !predictions.success && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>
                    {predictions.message || "Failed to generate predictions"}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab - Anomaly Detection */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-primary" />
                Smart Analytics
              </CardTitle>
              <CardDescription>
                Anomaly detection, cost trends, and optimization recommendations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={handleAnalyze}
                disabled={analyzeMutation.isPending}
                data-testid="button-analyze-data"
              >
                {analyzeMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Wrench className="h-4 w-4 mr-2" />
                    Analyze My Data
                  </>
                )}
              </Button>

              {analytics && analytics.success && (
                <div className="space-y-4" data-testid="container-analytics">
                  {/* Summary */}
                  {analytics.summary && (
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertTitle>Health Assessment</AlertTitle>
                      <AlertDescription>{analytics.summary}</AlertDescription>
                    </Alert>
                  )}

                  {/* Cost Trend */}
                  {analytics.trends && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Cost Trend Analysis</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2">
                          <TrendingUp className={`h-5 w-5 ${analytics.trends.costTrend === "increasing" ? "text-red-500" : "text-green-500"}`} />
                          <div>
                            <p className="font-medium capitalize">{analytics.trends.costTrend}</p>
                            <p className="text-sm text-muted-foreground">{analytics.trends.explanation}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Anomalies */}
                  {analytics.anomalies && analytics.anomalies.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-semibold">Detected Anomalies</h3>
                      {analytics.anomalies.map((anomaly: Anomaly, idx: number) => (
                        <Alert key={idx} variant={anomaly.severity === "high" ? "destructive" : "default"} data-testid={`alert-anomaly-${idx}`}>
                          <AlertTriangle className="h-4 w-4" />
                          <AlertTitle className="capitalize">{anomaly.type.replace(/_/g, " ")}</AlertTitle>
                          <AlertDescription className="space-y-2">
                            <p>{anomaly.description}</p>
                            <p className="text-sm font-medium">Recommendation: {anomaly.recommendation}</p>
                          </AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  )}

                  {/* Recommendations */}
                  {analytics.recommendations && analytics.recommendations.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Recommendations</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {analytics.recommendations.map((rec: string, idx: number) => (
                            <li key={idx} className="flex gap-2" data-testid={`text-recommendation-${idx}`}>
                              <span className="text-primary">•</span>
                              <span className="text-sm">{rec}</span>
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
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>
                    {analytics.message || "Failed to analyze data"}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
