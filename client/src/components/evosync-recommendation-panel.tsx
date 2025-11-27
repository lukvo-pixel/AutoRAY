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
      <CardHeader className="py-3 px-4 border-b border-muted/20">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${riskStyle.bg} border ${riskStyle.border}`}>
            <Brain className={`h-4 w-4 ${riskStyle.text}`} />
          </div>
          <CardTitle className="text-sm font-semibold">
            EvoSync AI Recommendation
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="pt-2 px-3">
        {/* Responsive Grid: 2 columns on desktop, 1 column on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
          
          {/* Left Column - Summary Information */}
          <div className="space-y-1.5">
            {/* Service Name */}
            <div className="p-1.5 rounded-lg bg-muted/50 border border-muted/20">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-0.5">Service</p>
              <p className="text-xs font-semibold text-foreground">{service}</p>
            </div>

            {/* Risk Level Badge */}
            <div className={`p-1.5 rounded-lg border ${riskStyle.bg} ${riskStyle.border}`}>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-0.5">Risk</p>
              <Badge className={`${riskStyle.bg} ${riskStyle.border} ${riskStyle.text} uppercase text-xs font-bold`}>
                {riskLevel}
              </Badge>
            </div>

            {/* Estimated Cost */}
            <div className="p-1.5 rounded-lg bg-muted/50 border border-muted/20">
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1">
                  <DollarSign className="h-2.5 w-2.5 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Cost</span>
                </div>
                <span className="font-semibold text-xs text-foreground">
                  ${costRange.min} - ${costRange.max}
                </span>
              </div>
            </div>

            {/* Nearby Mechanics */}
            <div className="p-1.5 rounded-lg bg-muted/50 border border-muted/20">
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1">
                  <MapPin className="h-2.5 w-2.5 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Mechanics</span>
                </div>
                <span className="font-semibold text-xs text-foreground">{nearbyMechanics}+</span>
              </div>
            </div>

            {/* AI Explanation */}
            <div className="p-1.5 rounded-lg bg-muted/50 border border-muted/20">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-0.5">AI Insight</p>
              <p className="text-xs text-muted-foreground leading-tight">{explanation}</p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-1.5 pt-0.5">
              <Button
                onClick={handleBookService}
                className="flex-1 h-7 text-xs"
                data-testid="button-book-service"
              >
                Book Service
              </Button>
              <Button
                onClick={handleAskEvoSync}
                variant="outline"
                className="flex-1 h-7 text-xs"
                data-testid="button-ask-evosync"
              >
                <MessageCircle className="h-2.5 w-2.5 mr-1" />
                Ask EvoSync
              </Button>
            </div>
          </div>

          {/* Right Column - Cost Comparison */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Cost Comparison</p>
            
            {/* Local Mechanic Cost */}
            <div className="p-1 rounded-lg bg-green-500/5 border border-green-500/30 space-y-0.5">
              <div className="flex items-center justify-between gap-0.5">
                <span className="text-xs font-semibold text-foreground">Local Mechanic</span>
                <span className="text-xs font-bold text-green-500">$89 - $145</span>
              </div>
              <div className="text-xs text-muted-foreground space-y-0.5">
                <p className="truncate">Mike's Auto Service</p>
                <p className="flex items-center gap-0.5"><Star className="h-1.5 w-1.5" /> 1–2 days wait</p>
                <p className="flex items-center gap-0.5 text-green-600"><Check className="h-1.5 w-1.5" /> Saves $120+</p>
              </div>
            </div>

            {/* Dealership Service */}
            <div className="p-1 rounded-lg bg-orange-500/5 border border-orange-500/30 space-y-0.5">
              <div className="flex items-center justify-between gap-0.5">
                <span className="text-xs font-semibold text-foreground">Dealership</span>
                <span className="text-xs font-bold text-orange-500">$220 - $320</span>
              </div>
              <div className="text-xs text-muted-foreground space-y-0.5">
                <p className="truncate">Official Service</p>
                <p className="flex items-center gap-0.5"><Star className="h-1.5 w-1.5" /> OEM parts</p>
                <p className="flex items-center gap-0.5 text-orange-600"><AlertCircle className="h-1.5 w-1.5" /> Higher rates</p>
              </div>
            </div>

            {/* DIY Parts Cost */}
            <div className="p-1 rounded-lg bg-yellow-500/5 border border-yellow-500/30 space-y-0.5">
              <div className="flex items-center justify-between gap-0.5">
                <span className="text-xs font-semibold text-foreground">DIY Parts</span>
                <span className="text-xs font-bold text-yellow-500">$24 - $38</span>
              </div>
              <div className="text-xs text-muted-foreground space-y-0.5">
                <p>(Oil + Filter)</p>
                <p className="flex items-center gap-0.5 text-yellow-600"><Check className="h-1.5 w-1.5" /> Cheapest</p>
                <p className="flex items-center gap-0.5"><AlertCircle className="h-1.5 w-1.5" /> Needs tools</p>
              </div>
            </div>

            {/* EvoSync Recommendation Highlight */}
            <div className={`p-1 rounded-lg ${riskStyle.bg} border ${riskStyle.border}`}>
              <p className="text-xs font-semibold text-foreground">
                <span className="text-primary">✓</span> Local mechanic recommended
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
