import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserBadge } from "./user-badge";
import { MessageCircle, UserPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ProfileHoverCardProps {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    profileImage?: string;
    isVerified: boolean;
    bio?: string;
    mutualCount?: number;
  };
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileHoverCard({ user, isOpen, onClose }: ProfileHoverCardProps) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFollow = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/friends/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverId: user.id })
      });

      if (response.ok) {
        setIsFollowing(true);
        toast({
          title: "Follow request sent",
          description: `Follow request sent to ${user.firstName}`,
        });
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to send follow request",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error sending follow request:", error);
      toast({
        title: "Error",
        description: "Failed to send follow request",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Card
      className="absolute z-50 w-72 p-4 border border-border/30 backdrop-blur-md"
      style={{
        background: "linear-gradient(135deg, rgba(15, 15, 30, 0.95) 0%, rgba(26, 26, 46, 0.95) 100%)",
        boxShadow: "0 8px 32px rgba(0, 200, 255, 0.15)",
        animation: "fadeInScale 150ms ease-out",
      }}
      data-testid={`profile-hover-${user.id}`}
      onMouseLeave={onClose}
    >
      <style>{`
        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(4px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>

      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-14 w-14 border border-border/30">
            <AvatarImage src={user.profileImage} />
            <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
              {user.firstName?.[0]}{user.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-1">
              <p className="text-sm font-semibold">{user.firstName} {user.lastName}</p>
              <UserBadge isVerified={user.isVerified} size="sm" />
            </div>
            <p className="text-xs text-muted-foreground">@{user.username}</p>
            {user.mutualCount ? (
              <p className="text-xs text-blue-400 mt-1">{user.mutualCount} mutual friends</p>
            ) : null}
          </div>
        </div>

        {user.bio ? (
          <p className="text-xs text-muted-foreground line-clamp-2">{user.bio}</p>
        ) : null}

        <div className="flex gap-2">
          <Button
            size="sm"
            variant={isFollowing ? "secondary" : "default"}
            onClick={handleFollow}
            disabled={isLoading}
            className="flex-1 text-xs"
            data-testid={`button-follow-profile-${user.id}`}
          >
            <UserPlus className="h-3 w-3 mr-1" />
            {isLoading ? "Sending..." : isFollowing ? "Following" : "Follow"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1 text-xs"
            data-testid={`button-message-profile-${user.id}`}
          >
            <MessageCircle className="h-3 w-3 mr-1" />
            Message
          </Button>
        </div>
      </div>
    </Card>
  );
}
