import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";

interface FriendRequestButtonProps {
  pendingCount: number;
  onClick: () => void;
}

export function FriendRequestButton({ pendingCount, onClick }: FriendRequestButtonProps) {
  if (pendingCount === 0) {
    return null;
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      className="relative text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 px-3 py-1"
      data-testid="button-friend-requests"
    >
      <Users className="h-4 w-4 mr-1.5" />
      <span>Friends</span>
      <span className="ml-1.5 inline-flex items-center justify-center h-5 w-5 rounded-full bg-cyan-500/30 border border-cyan-500/50 text-xs font-semibold text-cyan-400">
        {pendingCount}
      </span>
    </Button>
  );
}
