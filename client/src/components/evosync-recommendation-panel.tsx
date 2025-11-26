import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, AlertTriangle, DollarSign, MapPin, Zap, MessageCircle, Star, AlertCircle, Check } from "lucide-react";
import { useRecommendationContext } from "@/contexts/recommendation-context";
import { useToast } from "@/hooks/use-toast";

interface EvosyncRecommendationPanelProps {
  service: string;
  riskLevel: "low" | "medium" | "high" | "critical";
  costRange: { min: number; max: number };
  nearbyMechanics?: number;
  explanation: string;
}

export function EvosyncRecommendationPanel({
  service,
  riskLevel,
  costRange,
  nearbyMechanics = 3,
  explanation,
}: EvosyncRecommendationPanelProps) {
  const { recommendationPanelOpen, setRecommendationPanelOpen } = useRecommendationContext();
  const { toast } = useToast();

  if (!recommendationPanelOpen) {
    return null;
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "critical":
        return "bg-red-900/20 border-red-500/50 text-red-400";
      case "high":
        return "bg-orange-900/20 border-orange-500/50 text-orange-400";
      case "medium":
        return "bg-yellow-900/20 border-yellow-500/50 text-yellow-400";
      default:
        return "bg-green-900/20 border-green-500/50 text-green-400";
    }
  };

  const getRiskBadgeColor = (risk: string) => {
    switch (risk) {
      case "critical":
        return "bg-red-500/20 text-red-300 border-red-500/50";
      case "high":
        return "bg-orange-500/20 text-orange-300 border-orange-500/50";
      case "medium":
        return "bg-yellow-500/20 text-yellow-300 border-yellow-500/50";
      default:
        return "bg-green-500/20 text-green-300 border-green-500/50";
    }
  };

  const handleBookService = () => {
    setRecommendationPanelOpen(false);
    toast({
      title: "Service Booking",
      description: `Redirecting to book ${service} service...`,
    });
  };

  const handleAskEvoSync = () => {
    setRecommendationPanelOpen(false);
    toast({
      title: "EvoSync Assistant",
      description: "Opening AI assistant with your maintenance question...",
    });
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 w-96 max-h-[85vh] overflow-y-auto">
      <Card className="border border-cyan-500/30 bg-gradient-to-br from-slate-950/95 via-slate-900/95 to-slate-950/95 backdrop-blur-xl shadow-2xl shadow-cyan-500/20">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <CardTitle className="text-cyan-300 flex items-center gap-2 text-lg">
                <Zap className="h-5 w-5 text-cyan-400" />
                EvoSync AI Recommendation
              </CardTitle>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-cyan-400/60 hover:text-cyan-300"
              onClick={() => setRecommendationPanelOpen(false)}
              data-testid="button-close-recommendation"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Service Name */}
          <div>
            <p className="text-xs text-cyan-400/70 font-semibold uppercase tracking-wider">Service</p>
            <p className="text-white font-semibold mt-1">{service}</p>
          </div>

          {/* Risk Level */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-cyan-400/70 font-semibold uppercase tracking-wider">Risk Level</span>
            <Badge className={`${getRiskBadgeColor(riskLevel)} border uppercase text-xs font-bold`}>
              {riskLevel}
            </Badge>
          </div>

          {/* Cost Range */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-cyan-400" />
              <span className="text-sm text-cyan-300">Estimated Cost</span>
            </div>
            <span className="font-semibold text-cyan-200">
              ${costRange.min} - ${costRange.max}
            </span>
          </div>

          {/* Nearby Mechanics */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-cyan-400" />
              <span className="text-sm text-cyan-300">Nearby Mechanics</span>
            </div>
            <span className="font-semibold text-cyan-200">{nearbyMechanics}+</span>
          </div>

          {/* AI Explanation */}
          <div className="p-3 rounded-lg bg-slate-800/50 border border-cyan-500/20">
            <p className="text-xs text-cyan-400/70 font-semibold uppercase tracking-wider mb-2">AI Explanation</p>
            <p className="text-sm text-slate-300 leading-relaxed">{explanation}</p>
          </div>

          {/* Cost Comparison Section */}
          <div className="space-y-3 pt-2 border-t border-cyan-500/20">
            <p className="text-xs text-cyan-400/70 font-semibold uppercase tracking-wider">Cost Comparison</p>
            
            {/* Local Mechanic Cost */}
            <div className="p-3 rounded-lg bg-slate-800/50 border border-green-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Local Mechanic</span>
                <span className="text-sm font-bold text-green-300">$89 - $145</span>
              </div>
              <div className="text-xs text-slate-400 space-y-1">
                <p>• Mike's Auto Service</p>
                <p>• QuickFix Garage</p>
                <p className="flex items-center gap-1 text-green-400"><Star className="h-3 w-3" /> Avg wait: 1–2 days</p>
                <p className="flex items-center gap-1 text-green-400"><Check className="h-3 w-3" /> Saves $120+ vs dealership</p>
              </div>
            </div>

            {/* Dealership Service */}
            <div className="p-3 rounded-lg bg-slate-800/50 border border-orange-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Dealership</span>
                <span className="text-sm font-bold text-orange-300">$220 - $320</span>
              </div>
              <div className="text-xs text-slate-400 space-y-1">
                <p>• Ford Service Center</p>
                <p>• Official Dealership</p>
                <p className="flex items-center gap-1 text-green-400"><Star className="h-3 w-3" /> OEM parts</p>
                <p className="flex items-center gap-1 text-orange-400"><AlertCircle className="h-3 w-3" /> Higher labor rates</p>
              </div>
            </div>

            {/* Mobile Mechanic */}
            <div className="p-3 rounded-lg bg-slate-800/50 border border-blue-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Mobile Mechanic</span>
                <span className="text-sm font-bold text-blue-300">$120 - $180</span>
              </div>
              <div className="text-xs text-slate-400 space-y-1">
                <p>• At-home service available</p>
                <p className="flex items-center gap-1 text-green-400"><Star className="h-3 w-3" /> Convenient</p>
                <p className="flex items-center gap-1 text-orange-400"><AlertCircle className="h-3 w-3" /> Limited availability</p>
              </div>
            </div>

            {/* DIY Parts Cost */}
            <div className="p-3 rounded-lg bg-slate-800/50 border border-yellow-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">DIY Parts Cost</span>
                <span className="text-sm font-bold text-yellow-300">$24 - $38</span>
              </div>
              <div className="text-xs text-slate-400 space-y-1">
                <p>• (Oil + Filter)</p>
                <p className="flex items-center gap-1 text-green-400"><Check className="h-3 w-3" /> Cheapest</p>
                <p className="flex items-center gap-1 text-orange-400"><AlertCircle className="h-3 w-3" /> Requires tools</p>
              </div>
            </div>

            {/* EvoSync Recommendation */}
            <div className="p-3 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/50">
              <p className="text-sm text-cyan-200 font-semibold">
                EvoSync Recommendation: <span className="text-green-300">Local mechanic</span> — best value + certified service
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button
              onClick={handleBookService}
              className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold hover:shadow-[0_0_20px_rgba(0,212,255,0.5)] transition-all"
              data-testid="button-book-service"
            >
              Book Service
            </Button>
            <Button
              onClick={handleAskEvoSync}
              variant="outline"
              className="flex-1 border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/10"
              data-testid="button-ask-evosync"
            >
              <MessageCircle className="h-4 w-4 mr-1" />
              Ask EvoSync
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
