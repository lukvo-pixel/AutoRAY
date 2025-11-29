import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Star, Clock, Shield } from "lucide-react";

interface MechanicTrustBadgesProps {
  isVerified?: boolean;
  rating?: number;
  responseTime?: string;
  topRating?: boolean;
  customerSatisfaction?: number;
}

export function MechanicTrustBadges({
  isVerified = true,
  rating = 4.8,
  responseTime = "24h",
  topRating = true,
  customerSatisfaction = 96,
}: MechanicTrustBadgesProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {isVerified && (
        <Badge className="gap-1 bg-green-500/20 text-green-400 border border-green-500/30">
          <CheckCircle2 className="h-3 w-3" />
          Verified
        </Badge>
      )}

      {rating >= 4.5 && (
        <Badge className="gap-1 bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
          <Star className="h-3 w-3 fill-yellow-400" />
          {rating} Rating
        </Badge>
      )}

      <Badge className="gap-1 bg-blue-500/20 text-blue-400 border border-blue-500/30">
        <Clock className="h-3 w-3" />
        {responseTime} Response
      </Badge>

      {topRating && (
        <Badge className="gap-1 bg-purple-500/20 text-purple-400 border border-purple-500/30">
          <Shield className="h-3 w-3" />
          Top Mechanic
        </Badge>
      )}

      {customerSatisfaction && (
        <Badge className="gap-1 bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
          <CheckCircle2 className="h-3 w-3" />
          {customerSatisfaction}% Satisfaction
        </Badge>
      )}
    </div>
  );
}
