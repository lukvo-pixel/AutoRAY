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
      <div className="px-4 py-4 border-b border-border/10">
        <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Following</p>
        <div className="flex gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="h-16 w-16 rounded-full bg-muted animate-pulse flex-shrink-0" />
              <div className="h-2 w-10 bg-muted animate-pulse rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (circles.length === 0) {
    return null;
  }

  return (
    <div className="px-4 py-4 border-b border-border/10">
      <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Following</p>
      <ScrollArea className="w-full">
        <div className="flex gap-4 pb-3 pr-4">
          {circles.map((circle) => {
            const displayName = circle.firstName ? circle.firstName.substring(0, 12) : "User";
            return (
              <button
                key={circle.id}
                onClick={() => onSelectCircle(circle.id)}
                className="flex flex-col items-center gap-1.5 flex-shrink-0 transition-all hover:opacity-80"
                data-testid={`follow-circle-${circle.id}`}
              >
                <div className={`relative transition-all ${
                  selectedId === circle.id 
                    ? "drop-shadow-[0_0_12px_rgba(0,229,255,0.8)]" 
                    : "hover:drop-shadow-[0_0_8px_rgba(0,229,255,0.4)]"
                }`}>
                  <Avatar 
                    className={`h-16 w-16 border-2 flex-shrink-0 cursor-pointer transition-all ${
                      selectedId === circle.id 
                        ? "border-cyan-400" 
                        : circle.isMutual 
                        ? "border-green-500/60" 
                        : "border-border/30 hover:border-cyan-400/50"
                    }`}
                  >
                    <AvatarImage src={circle.profileImage || undefined} />
                    <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-sm font-semibold">
                      {(circle.firstName?.[0] || "?").toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {circle.isMutual && (
                    <div className="absolute bottom-0 right-0 bg-green-500 rounded-full p-0.5 border border-background">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                </div>
                <span className="text-xs text-muted-foreground truncate max-w-[70px] text-center hover:text-foreground transition-colors">
                  {displayName}
                </span>
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
