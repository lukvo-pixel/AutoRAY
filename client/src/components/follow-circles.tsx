import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Check } from "lucide-react";

interface FollowCircle {
  id: string;
  firstName: string | null;
  lastName: string | null;
  profileImage: string | null;
  isMutual: boolean;
}

interface FollowCirclesProps {
  circles: FollowCircle[];
  selectedId?: string;
  onSelectCircle: (userId: string) => void;
  isLoading?: boolean;
}

export function FollowCircles({ circles, selectedId, onSelectCircle, isLoading }: FollowCirclesProps) {
  if (isLoading) {
    return (
      <div className="px-4 py-3 border-b border-border/20">
        <div className="flex gap-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 w-12 rounded-full bg-muted animate-pulse flex-shrink-0" />
          ))}
        </div>
      </div>
    );
  }

  if (circles.length === 0) {
    return null;
  }

  return (
    <div className="px-4 py-3 border-b border-border/20">
      <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Following</p>
      <ScrollArea className="w-full">
        <div className="flex gap-3 pb-2">
          {circles.map((circle) => (
            <button
              key={circle.id}
              onClick={() => onSelectCircle(circle.id)}
              className={`relative flex-shrink-0 transition-all ${
                selectedId === circle.id ? "ring-2 ring-primary" : ""
              }`}
              data-testid={`follow-circle-${circle.id}`}
            >
              <Avatar 
                className={`h-12 w-12 border-2 ${
                  selectedId === circle.id 
                    ? "border-primary" 
                    : circle.isMutual 
                    ? "border-green-500" 
                    : "border-border/40"
                } cursor-pointer`}
              >
                <AvatarImage src={circle.profileImage || undefined} />
                <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                  {(circle.firstName?.[0] || "?").toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {circle.isMutual && (
                <div className="absolute bottom-0 right-0 bg-green-500 rounded-full p-0.5">
                  <Check className="h-2.5 w-2.5 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
