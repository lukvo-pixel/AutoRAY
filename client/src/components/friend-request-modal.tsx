import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FriendRequestCard } from "@/components/friend-request-card";

interface PendingRequest {
  id: string;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  profileImage: string | null;
  isVerified: number;
}

interface FriendRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  requests: PendingRequest[];
  onAccept: (userId: string) => void;
  onDecline: (userId: string) => void;
  isLoading?: boolean;
}

export function FriendRequestModal({
  isOpen,
  onClose,
  requests,
  onAccept,
  onDecline,
  isLoading,
}: FriendRequestModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-background/95 border border-border/50 backdrop-blur-lg">
        <DialogHeader>
          <DialogTitle className="text-cyan-400 flex items-center gap-2">
            Friend Requests
            <span className="text-xs bg-cyan-500/20 text-cyan-400 rounded-full px-2 py-1">
              {requests.length}
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 max-h-96 overflow-y-auto" data-testid="modal-friend-requests">
          {requests.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No pending friend requests
            </div>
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
      </DialogContent>
    </Dialog>
  );
}
