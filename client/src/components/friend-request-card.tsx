import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { UserBadge } from "@/components/user-badge";

interface FriendRequestCardProps {
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    username: string | null;
    profileImage: string | null;
    isVerified: number;
  };
  onAccept: () => void;
  onDecline: () => void;
  isLoading?: boolean;
}

export function FriendRequestCard({ user, onAccept, onDecline, isLoading }: FriendRequestCardProps) {
  const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "User";
  
  return (
    <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-background/40 border border-border/20 backdrop-blur-sm hover-elevate">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <Avatar className="h-10 w-10 flex-shrink-0">
          <AvatarImage src={user.profileImage || undefined} />
          <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
            {fullName[0]}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold truncate">{fullName}</p>
            {user.isVerified === 1 && <UserBadge isVerified />}
          </div>
          {user.username && (
            <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-2 flex-shrink-0">
        <Button
          size="sm"
          variant="default"
          onClick={onAccept}
          disabled={isLoading}
          className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/50"
          data-testid="button-accept-request"
        >
          Accept
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={onDecline}
          disabled={isLoading}
          className="text-muted-foreground"
          data-testid="button-decline-request"
        >
          Decline
        </Button>
      </div>
    </div>
  );
}
