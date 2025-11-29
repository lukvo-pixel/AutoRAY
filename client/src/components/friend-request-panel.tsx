import { FriendRequestCard } from "@/components/friend-request-card";

interface PendingRequest {
  id: string;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  profileImage: string | null;
  isVerified: number;
}

interface FriendRequestPanelProps {
  requests: PendingRequest[];
  onAccept: (userId: string) => void;
  onDecline: (userId: string) => void;
  isLoading?: boolean;
}

export function FriendRequestPanel({ requests, onAccept, onDecline, isLoading }: FriendRequestPanelProps) {
  return (
    <div className="p-4 border-b border-border/20 bg-background/20 backdrop-blur-sm">
      <h3 className="text-sm font-semibold text-cyan-400 mb-3 flex items-center gap-2">
        <span>Friend Requests</span>
        {requests.length > 0 && (
          <span className="text-xs bg-cyan-500/20 text-cyan-400 rounded-full px-2 py-0.5">
            {requests.length}
          </span>
        )}
      </h3>
      
      <div className="space-y-2" data-testid="panel-friend-requests">
        {requests.length === 0 ? (
          <p className="text-xs text-muted-foreground">No pending friend requests</p>
        ) : (
          requests.map((user) => (
            <FriendRequestCard
              key={user.id}
              user={user}
              onAccept={() => onAccept(user.id)}
              onDecline={() => onDecline(user.id)}
              isLoading={isLoading}
            />
          ))
        )}
      </div>
    </div>
  );
}
