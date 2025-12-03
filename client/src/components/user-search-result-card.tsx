import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { UserBadge } from "./user-badge";
import { ProfileHoverCard } from "./profile-hover-card";
import { UserPlus, MessageCircle } from "lucide-react";

interface UserSearchResultCardProps {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    profileImage?: string;
    isVerified: boolean;
    bio?: string;
    location?: string;
    mutualCount?: number;
  };
  onFollow?: (userId: string) => void;
  onMessage?: (userId: string) => void;
}

export function UserSearchResultCard({ user, onFollow, onMessage }: UserSearchResultCardProps) {
  const [hoverOpen, setHoverOpen] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);

  return (
    <>
      <div
        className="flex items-center gap-3 p-4 rounded-lg hover:bg-card/50 transition-colors cursor-pointer border border-border/10 hover:border-border/30"
        onMouseEnter={() => setHoverOpen(true)}
        onMouseLeave={() => setHoverOpen(false)}
        data-testid={`user-search-result-${user.id}`}
      >
        <Avatar className="h-12 w-12 flex-shrink-0 border border-border/30">
          <AvatarImage src={user.profileImage} />
          <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-sm">
            {user.firstName?.[0]}{user.lastName?.[0]}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-medium truncate">{user.firstName} {user.lastName}</p>
            <UserBadge isVerified={user.isVerified} size="sm" />
          </div>
          <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
          {user.location && (
            <p className="text-xs text-muted-foreground/70 truncate">{user.location}</p>
          )}
        </div>

        <div className="flex gap-2 flex-shrink-0">
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onMessage?.(user.id);
            }}
            className="text-xs text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10"
            data-testid={`button-message-card-${user.id}`}
          >
            <MessageCircle className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant={isFollowing ? "secondary" : "default"}
            onClick={(e) => {
              e.stopPropagation();
              setIsFollowing(!isFollowing);
              onFollow?.(user.id);
            }}
            className="flex-shrink-0 text-xs"
            data-testid={`button-follow-card-${user.id}`}
          >
            {isFollowing ? "Following" : "Follow"}
          </Button>
        </div>
      </div>

      <ProfileHoverCard
        user={user}
        isOpen={hoverOpen}
        onClose={() => setHoverOpen(false)}
      />
    </>
  );
}
