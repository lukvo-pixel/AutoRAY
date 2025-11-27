import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DollarSign, MapPin, Zap, MessageCircle, Star, AlertCircle, Check, Brain } from "lucide-react";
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
  const { toast } = useToast();

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "critical":
        return "text-red-500";
      case "high":
        return "text-orange-500";
      case "medium":
        return "text-yellow-500";
      default:
        return "text-green-500";
    }
  };

  const getRiskBadgeStyle = (risk: string) => {
    switch (risk) {
      case "critical":
        return { bg: "bg-red-500/10", border: "border-red-500/50", text: "text-red-500" };
      case "high":
        return { bg: "bg-orange-500/10", border: "border-orange-500/50", text: "text-orange-500" };
      case "medium":
        return { bg: "bg-yellow-500/10", border: "border-yellow-500/50", text: "text-yellow-500" };
      default:
        return { bg: "bg-green-500/10", border: "border-green-500/50", text: "text-green-500" };
    }
  };

  const riskStyle = getRiskBadgeStyle(riskLevel);

  const handleBookService = () => {
    toast({
      title: "Service Booking",
      description: `Redirecting to book ${service} service...`,
    });
  };

  const handleAskEvoSync = () => {
    toast({
      title: "EvoSync Assistant",
      description: "Opening AI assistant with your maintenance question...",
    });
  };

  return (
    <Card className={`border-muted/30 bg-card shadow-sm rounded-lg overflow-hidden`}>
      <CardHeader className="pb-4 border-b border-muted/20">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${riskStyle.bg} border ${riskStyle.border}`}>
            <Brain className={`h-5 w-5 ${riskStyle.text}`} />
          </div>
          <CardTitle className="text-lg font-semibold">
            EvoSync AI Recommendation
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        {/* Responsive Grid: 2 columns on desktop, 1 column on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Left Column - Summary Information */}
          <div className="space-y-4">
            {/* Service Name */}
            <div className="p-3 rounded-lg bg-muted/50 border border-muted/20">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Service</p>
              <p className="text-sm font-semibold text-foreground">{service}</p>
            </div>

            {/* Risk Level Badge */}
            <div className={`p-3 rounded-lg border ${riskStyle.bg} ${riskStyle.border}`}>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Risk Level</p>
              <Badge className={`${riskStyle.bg} ${riskStyle.border} ${riskStyle.text} uppercase text-xs font-bold`}>
                {riskLevel}
              </Badge>
            </div>

            {/* Estimated Cost */}
            <div className="p-3 rounded-lg bg-muted/50 border border-muted/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Estimated Cost</span>
                </div>
                <span className="font-semibold text-foreground">
                  ${costRange.min} - ${costRange.max}
                </span>
              </div>
            </div>

            {/* Nearby Mechanics */}
            <div className="p-3 rounded-lg bg-muted/50 border border-muted/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Nearby Mechanics</span>
                </div>
                <span className="font-semibold text-foreground">{nearbyMechanics}+</span>
              </div>
            </div>

            {/* AI Explanation */}
            <div className="p-3 rounded-lg bg-muted/50 border border-muted/20">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">AI Insight</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{explanation}</p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2">
              <Button
                onClick={handleBookService}
                className="flex-1 h-9"
                data-testid="button-book-service"
              >
                Book Service
              </Button>
              <Button
                onClick={handleAskEvoSync}
                variant="outline"
                className="flex-1 h-9"
                data-testid="button-ask-evosync"
              >
                <MessageCircle className="h-4 w-4 mr-1" />
                Ask EvoSync
              </Button>
            </div>
          </div>

          {/* Right Column - Cost Comparison */}
          <div className="space-y-3">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Cost Comparison</p>
            
            {/* Local Mechanic Cost */}
            <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">Local Mechanic</span>
                <span className="text-sm font-bold text-green-500">$89 - $145</span>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>Mike's Auto Service</p>
                <p className="flex items-center gap-1"><Star className="h-3 w-3" /> Avg wait: 1–2 days</p>
                <p className="flex items-center gap-1 text-green-600"><Check className="h-3 w-3" /> Saves $120+ vs dealership</p>
              </div>
            </div>

            {/* Dealership Service */}
            <div className="p-3 rounded-lg bg-orange-500/5 border border-orange-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">Dealership</span>
                <span className="text-sm font-bold text-orange-500">$220 - $320</span>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>Official Service Center</p>
                <p className="flex items-center gap-1"><Star className="h-3 w-3" /> OEM parts</p>
                <p className="flex items-center gap-1 text-orange-600"><AlertCircle className="h-3 w-3" /> Higher labor rates</p>
              </div>
            </div>

            {/* DIY Parts Cost */}
            <div className="p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">DIY Parts Only</span>
                <span className="text-sm font-bold text-yellow-500">$24 - $38</span>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>(Oil + Filter)</p>
                <p className="flex items-center gap-1 text-yellow-600"><Check className="h-3 w-3" /> Cheapest option</p>
                <p className="flex items-center gap-1"><AlertCircle className="h-3 w-3" /> Requires tools & knowledge</p>
              </div>
            </div>

            {/* EvoSync Recommendation Highlight */}
            <div className={`p-3 rounded-lg ${riskStyle.bg} border ${riskStyle.border} mt-2`}>
              <p className="text-sm font-semibold text-foreground">
                <span className="text-primary">✓ Recommended:</span> Local mechanic — best value with certified service
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
