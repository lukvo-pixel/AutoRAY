import { useState } from "react";
import { UserMinus, Users, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

type FollowedUser = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  followedAt: Date;
};

export default function Network() {
  const [unfollowDialogOpen, setUnfollowDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserName, setSelectedUserName] = useState<string>("");
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch following list
  const { data: following = [], isLoading } = useQuery<FollowedUser[]>({
    queryKey: ["/api/follows/following"],
    enabled: !!user?.id,
  });

  // Fetch follow counts
  const { data: followCounts } = useQuery<{ followersCount: number; followingCount: number }>({
    queryKey: ["/api/follows/counts", user?.id],
    enabled: !!user?.id,
  });

  // Unfollow mutation
  const unfollowMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest("DELETE", `/api/follows/${userId}`, {});
      // Handle 204 No Content response (no body to parse)
      if (response.status === 204) {
        return null;
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/follows/following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/follows/counts", user?.id] });
      toast({
        title: "Unfollowed!",
        description: `You unfollowed ${selectedUserName}.`,
      });
      setUnfollowDialogOpen(false);
      setSelectedUserId(null);
      setSelectedUserName("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to unfollow. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleUnfollowClick = (userId: string, userName: string) => {
    setSelectedUserId(userId);
    setSelectedUserName(userName);
    setUnfollowDialogOpen(true);
  };

  const handleUnfollowConfirm = () => {
    if (selectedUserId) {
      unfollowMutation.mutate(selectedUserId);
    }
  };

  const getUserDisplayName = (user: FollowedUser) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user.firstName || user.email.split('@')[0];
  };

  const getUserInitials = (user: FollowedUser) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.firstName) {
      return user.firstName[0].toUpperCase();
    }
    return user.email[0].toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your network...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Network
              </h1>
              <p className="text-muted-foreground">Manage your Vizo connections</p>
            </div>
          </div>

          {/* Stats */}
          {followCounts && (
            <div className="flex gap-4 mt-6">
              <Card className="glass-elevated flex-1">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-primary">{followCounts.followersCount}</div>
                  <div className="text-sm text-muted-foreground">Followers</div>
                </CardContent>
              </Card>
              <Card className="glass-elevated flex-1">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-accent">{followCounts.followingCount}</div>
                  <div className="text-sm text-muted-foreground">Following</div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Following List */}
        {following.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <UserPlus className="w-12 h-12 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No Connections Yet</h2>
            <p className="text-muted-foreground mb-6">
              Start following other users on Vizo to build your network!
            </p>
            <Button
              onClick={() => window.location.href = "/vizo"}
              data-testid="button-goto-vizo"
            >
              Explore Vizo
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {following.map((followedUser) => (
              <Card
                key={followedUser.id}
                className="glass-elevated hover-elevate active-elevate-2"
                data-testid={`card-user-${followedUser.id}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {/* Avatar */}
                      <Avatar className="w-12 h-12">
                        <AvatarImage 
                          src={followedUser.profileImageUrl || undefined} 
                          alt={getUserDisplayName(followedUser)}
                        />
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {getUserInitials(followedUser)}
                        </AvatarFallback>
                      </Avatar>

                      {/* User Info */}
                      <div>
                        <h3 className="font-semibold" data-testid={`text-username-${followedUser.id}`}>
                          {getUserDisplayName(followedUser)}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Following since {new Date(followedUser.followedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Unfollow Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUnfollowClick(followedUser.id, getUserDisplayName(followedUser))}
                      data-testid={`button-unfollow-${followedUser.id}`}
                    >
                      <UserMinus className="w-4 h-4 mr-2" />
                      Unfollow
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Unfollow Confirmation Dialog */}
      <AlertDialog open={unfollowDialogOpen} onOpenChange={setUnfollowDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unfollow {selectedUserName}?</AlertDialogTitle>
            <AlertDialogDescription>
              You will no longer see their Vizos in your feed and they won't be notified.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-unfollow">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleUnfollowConfirm}
              data-testid="button-confirm-unfollow"
            >
              {unfollowMutation.isPending ? "Unfollowing..." : "Unfollow"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
