import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Sparkles, FileText, Wrench, MessageCircle, Lightbulb, Zap,
  ImagePlus, Clock, Copy, Download, Save, Loader2, Brain,
  TrendingUp, AlertCircle, CheckCircle2, BarChart3
} from "lucide-react";

interface AIStatistic {
  label: string;
  value: number;
  icon: any;
  color: string;
}

interface AIToolResponse {
  id: string;
  toolType: string;
  input: string;
  response: string;
  createdAt: string;
  savedAs?: string;
}

const AI_TOOLS = [
  { id: "quote", label: "AI Quote Writer", icon: FileText, desc: "Generate professional service quotes" },
  { id: "diagnostics", label: "AI Diagnostics", icon: Wrench, desc: "Analyze diagnostic codes & issues" },
  { id: "messenger", label: "Customer Reply", icon: MessageCircle, desc: "Draft customer messages" },
  { id: "recommendations", label: "Recommendations", icon: Lightbulb, desc: "Service recommendations" },
  { id: "parts", label: "Parts Finder", icon: Zap, desc: "Find optimal parts & pricing" },
  { id: "photo", label: "Photo Analyzer", icon: ImagePlus, desc: "Analyze damage from photos" },
  { id: "estimator", label: "Time Estimator", icon: Clock, desc: "Estimate job duration" },
];

export default function MechanicAIToolsPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("quote");
  const [input, setInput] = useState("");
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch AI tool history
  const { data: toolHistory } = useQuery({
    queryKey: ["/api/mechanic/ai/history"],
    queryFn: async () => {
      const res = await fetch("/api/mechanic/ai/history");
      if (!res.ok) throw new Error("Failed to fetch history");
      return res.json();
    },
  });

  // Mutation for AI tool requests
  const aiToolMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await fetch(`/api/mechanic/ai/${activeTab}`, {
        method: "POST",
        body: data,
      });
      if (!res.ok) throw new Error("AI tool request failed");
      return res.json();
    },
    onSuccess: (data) => {
      setResponse(data.response || data.message || "");
      toast({
        title: "Success",
        description: "AI response generated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate AI response",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!input.trim() && activeTab !== "photo") {
      toast({ title: "Error", description: "Please enter some text", variant: "destructive" });
      return;
    }
    if (activeTab === "photo" && !selectedFile) {
      toast({ title: "Error", description: "Please select a photo", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append("input", input);
    if (selectedFile) formData.append("file", selectedFile);

    try {
      await aiToolMutation.mutateAsync(formData);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(response);
    toast({ title: "Copied to clipboard" });
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(response));
    element.setAttribute("download", `${activeTab}-response.txt`);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleSave = async () => {
    try {
      await apiRequest("POST", `/api/mechanic/ai/save-response`, {
        toolType: activeTab,
        input,
        response,
        savedAs: "estimate",
      });
      toast({ title: "Saved", description: "Response saved successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to save response", variant: "destructive" });
    }
  };

  const statistics: AIStatistic[] = [
    { label: "Quotes Created", value: 24, icon: FileText, color: "text-blue-400" },
    { label: "Messages Drafted", value: 18, icon: MessageCircle, color: "text-purple-400" },
    { label: "Bookings", value: 12, icon: Clock, color: "text-cyan-400" },
    { label: "Leads Processed", value: 42, icon: Brain, color: "text-pink-400" },
    { label: "Avg Rating", value: 4.8, icon: TrendingUp, color: "text-yellow-400" },
  ];

  const activeTool = AI_TOOLS.find(t => t.id === activeTab);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-slate-900 to-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-cyan-500 to-purple-500 rounded-lg">
              <Brain className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                EvoSync AI Mechanic Intelligence Suite
              </h1>
              <p className="text-sm text-slate-400 mt-1">Advanced AI tools designed to enhance shop efficiency</p>
            </div>
          </div>
        </div>

        {/* Statistics Widgets */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {statistics.map((stat) => (
            <Card
              key={stat.label}
              className="p-4 bg-slate-800/50 border-slate-700 hover-elevate transition-all"
              data-testid={`card-stat-${stat.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                </div>
                <stat.icon className={`h-8 w-8 ${stat.color}`} />
              </div>
            </Card>
          ))}
        </div>

        {/* Main AI Tools Interface */}
        <Card className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border-slate-700/50 backdrop-blur">
          <div className="p-6">
            {/* Tools Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid grid-cols-4 md:grid-cols-7 w-full bg-slate-900/50 border border-slate-700">
                {AI_TOOLS.map((tool) => (
                  <TabsTrigger
                    key={tool.id}
                    value={tool.id}
                    className="text-xs md:text-sm flex flex-col gap-1 py-3 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500/20 data-[state=active]:to-purple-500/20"
                    data-testid={`button-ai-tool-${tool.id}`}
                  >
                    <tool.icon className="h-4 w-4" />
                    <span className="hidden md:inline text-xs">{tool.label.split(" ")[0]}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {AI_TOOLS.map((tool) => (
                <TabsContent key={tool.id} value={tool.id} className="space-y-4 mt-6">
                  {/* Tool Description */}
                  <div className="bg-slate-700/30 border border-slate-700 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <tool.icon className="h-5 w-5 text-cyan-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="text-lg font-semibold text-white">{tool.label}</h3>
                        <p className="text-sm text-slate-300 mt-1">{tool.desc}</p>
                      </div>
                    </div>
                  </div>

                  {/* Input Section */}
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-slate-200">
                      {activeTab === "photo" ? "Upload Photo for Analysis" : "Enter Details"}
                    </label>

                    {activeTab === "photo" ? (
                      <div className="space-y-3">
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center hover:border-cyan-400 cursor-pointer transition-colors"
                          data-testid="button-upload-photo"
                        >
                          {preview ? (
                            <img src={preview} alt="Preview" className="h-40 mx-auto rounded" />
                          ) : (
                            <div className="space-y-2">
                              <ImagePlus className="h-8 w-8 mx-auto text-slate-400" />
                              <p className="text-sm text-slate-300">Click to upload photo</p>
                            </div>
                          )}
                        </div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleFileSelect}
                          className="hidden"
                          data-testid="input-photo-file"
                        />
                        {selectedFile && (
                          <p className="text-xs text-slate-400">Selected: {selectedFile.name}</p>
                        )}
                      </div>
                    ) : (
                      <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={`Enter ${tool.label.toLowerCase()} details...`}
                        className="bg-slate-700/50 border-slate-600 text-white placeholder-slate-400 min-h-[200px] focus-visible:ring-cyan-500"
                        data-testid={`input-ai-${activeTab}`}
                      />
                    )}
                  </div>

                  {/* Response Section */}
                  {response && (
                    <div className="space-y-3">
                      <label className="block text-sm font-medium text-slate-200">AI Response</label>
                      <Card className="bg-slate-700/30 border-slate-600 p-4">
                        <p className="text-white whitespace-pre-wrap text-sm leading-relaxed">{response}</p>
                      </Card>

                      {/* Action Buttons */}
                      <div className="flex gap-2 flex-wrap">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCopy}
                          data-testid="button-copy-response"
                          className="border-slate-600 hover:bg-slate-700"
                        >
                          <Copy className="h-4 w-4 mr-2" />
                          Copy
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleDownload}
                          data-testid="button-download-response"
                          className="border-slate-600 hover:bg-slate-700"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                        <Button
                          size="sm"
                          onClick={handleSave}
                          data-testid="button-save-response"
                          className="bg-cyan-600 hover:bg-cyan-700"
                        >
                          <Save className="h-4 w-4 mr-2" />
                          Save as Estimate
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <Button
                    onClick={handleSubmit}
                    disabled={isLoading || (activeTab !== "photo" && !input.trim()) || (activeTab === "photo" && !selectedFile)}
                    className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white font-semibold py-6"
                    data-testid="button-submit-ai-tool"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5 mr-2" />
                        Generate with AI
                      </>
                    )}
                  </Button>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </Card>

        {/* History Section */}
        {toolHistory && toolHistory.length > 0 && (
          <Card className="mt-8 bg-slate-800/50 border-slate-700">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-cyan-400" />
                Recent Responses
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {toolHistory.map((item: AIToolResponse) => (
                  <div
                    key={item.id}
                    className="p-3 bg-slate-700/30 border border-slate-600 rounded-lg hover-elevate"
                    data-testid={`card-history-${item.id}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <Badge className="mb-2 bg-cyan-500/20 text-cyan-300 border-cyan-500/30">
                          {item.toolType}
                        </Badge>
                        <p className="text-sm text-slate-300 truncate">{item.input}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      {item.savedAs && (
                        <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-1" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
