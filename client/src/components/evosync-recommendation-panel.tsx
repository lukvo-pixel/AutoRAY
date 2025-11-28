import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DollarSign, MapPin, Zap, MessageCircle, Star, AlertCircle, Check, Brain } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { BookingModal } from "@/components/booking-modal";
import type { Vehicle } from "@shared/schema";

interface EvosyncRecommendationPanelProps {
  service: string;
  riskLevel: "low" | "medium" | "high" | "critical";
  costRange: { min: number; max: number };
  nearbyMechanics?: number;
  explanation: string;
  vehicle?: Vehicle;
}

export function EvosyncRecommendationPanel({
  service,
  riskLevel,
  costRange,
  nearbyMechanics = 3,
  explanation,
  vehicle,
}: EvosyncRecommendationPanelProps) {
  const { toast } = useToast();
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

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
    setBookingModalOpen(true);
  };

  const handleAskEvoSync = () => {
    toast({
      title: "EvoSync Assistant",
      description: "Opening AI assistant with your maintenance question...",
    });
  };

  return (
    <Card className={`border-muted/20 bg-card shadow-none rounded-lg overflow-hidden`}>
      <CardHeader className="py-1.5 px-2 border-b border-muted/15">
        <div className="flex items-center gap-1">
          <div className={`p-0.5 rounded-md ${riskStyle.bg} border border-muted/10`}>
            <Brain className={`h-3 w-3 ${riskStyle.text}`} />
          </div>
          <CardTitle className="text-xs font-semibold">
            EvoSync AI Recommendation
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="pt-1 px-2">
        {/* Responsive Grid: 2 columns on desktop, 1 column on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-1">
          
          {/* Left Column - Summary Information */}
          <div className="space-y-0.5">
            {/* Service Name */}
            <div className="p-0.75 rounded-md bg-muted/30 border border-muted/10">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-0.5">Service</p>
              <p className="text-xs font-semibold text-foreground truncate">{service}</p>
            </div>

            {/* Risk Level Badge */}
            <div className={`p-0.75 rounded-md border border-muted/10 ${riskStyle.bg}`}>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-0.5">Risk</p>
              <Badge className={`${riskStyle.bg} ${riskStyle.text} uppercase text-xs font-bold border-0 h-4`}>
                {riskLevel}
              </Badge>
            </div>

            {/* Estimated Cost */}
            <div className="p-0.75 rounded-md bg-muted/30 border border-muted/10">
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-0.5">
                  <DollarSign className="h-1.5 w-1.5 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Cost</span>
                </div>
                <span className="font-semibold text-xs text-foreground">
                  ${costRange.min} - ${costRange.max}
                </span>
              </div>
            </div>

            {/* Nearby Mechanics */}
            <div className="p-0.75 rounded-md bg-muted/30 border border-muted/10">
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-0.5">
                  <MapPin className="h-1.5 w-1.5 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Mechanics</span>
                </div>
                <span className="font-semibold text-xs text-foreground">{nearbyMechanics}+</span>
              </div>
            </div>

            {/* AI Explanation */}
            <div className="p-0.75 rounded-md bg-muted/30 border border-muted/10">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-0.5">AI Insight</p>
              <p className="text-xs text-muted-foreground leading-tight line-clamp-2">{explanation}</p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-0.5 pt-0.5">
              <Button
                onClick={handleBookService}
                className="flex-1 h-5 text-xs"
                data-testid="button-book-service"
              >
                Book
              </Button>
              <Button
                onClick={handleAskEvoSync}
                variant="outline"
                className="flex-1 h-5 text-xs"
                data-testid="button-ask-evosync"
              >
                <MessageCircle className="h-1.5 w-1.5 mr-0.5" />
                Ask
              </Button>
            </div>
          </div>

          {/* Right Column - Cost Comparison */}
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-0.5">Cost Comparison</p>
            
            {/* Local Mechanic Cost */}
            <div className="p-0.5 rounded-md bg-green-500/5 border border-green-500/20 space-y-0.5">
              <div className="flex items-center justify-between gap-0.5">
                <span className="text-xs font-semibold text-foreground">Local</span>
                <span className="text-xs font-bold text-green-500">$89-$145</span>
              </div>
              <div className="text-xs text-muted-foreground space-y-0.5">
                <p className="truncate text-xs">Mike's Auto</p>
                <p className="flex items-center gap-0.5"><Star className="h-0.75 w-0.75" /> Wait: 1-2d</p>
                <p className="flex items-center gap-0.5 text-green-600"><Check className="h-0.75 w-0.75" /> Save $120+</p>
              </div>
            </div>

            {/* Dealership Service */}
            <div className="p-0.5 rounded-md bg-orange-500/5 border border-orange-500/20 space-y-0.5">
              <div className="flex items-center justify-between gap-0.5">
                <span className="text-xs font-semibold text-foreground">Dealer</span>
                <span className="text-xs font-bold text-orange-500">$220-$320</span>
              </div>
              <div className="text-xs text-muted-foreground space-y-0.5">
                <p className="truncate text-xs">Official Service</p>
                <p className="flex items-center gap-0.5"><Star className="h-0.75 w-0.75" /> OEM parts</p>
                <p className="flex items-center gap-0.5 text-orange-600"><AlertCircle className="h-0.75 w-0.75" /> Higher</p>
              </div>
            </div>

            {/* DIY Parts Cost */}
            <div className="p-0.5 rounded-md bg-yellow-500/5 border border-yellow-500/20 space-y-0.5">
              <div className="flex items-center justify-between gap-0.5">
                <span className="text-xs font-semibold text-foreground">DIY</span>
                <span className="text-xs font-bold text-yellow-500">$24-$38</span>
              </div>
              <div className="text-xs text-muted-foreground space-y-0.5">
                <p className="text-xs">Oil+Filter</p>
                <p className="flex items-center gap-0.5 text-yellow-600"><Check className="h-0.75 w-0.75" /> Cheap</p>
                <p className="flex items-center gap-0.5"><AlertCircle className="h-0.75 w-0.75" /> DIY needed</p>
              </div>
            </div>

            {/* EvoSync Recommendation Highlight */}
            <div className={`p-0.5 rounded-md ${riskStyle.bg} border border-muted/10`}>
              <p className="text-xs font-semibold text-foreground line-clamp-1">
                <span className="text-primary">✓</span> Local best value
              </p>
            </div>
          </div>
        </div>
      </CardContent>
      
      <BookingModal
        open={bookingModalOpen}
        onOpenChange={setBookingModalOpen}
        prefilledService={service}
        prefilledVehicle={vehicle}
      />
    </Card>
  );
}
