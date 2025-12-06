import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Check, X } from "lucide-react";

interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  profileImage: string | null;
  createdAt: string;
}

interface FollowRequest {
  id: string;
  senderId: string;
  senderName: string;
  senderImage: string | null;
  timestamp: string;
}

export default function VizoFollowRequests() {
  const { user } = useAuth();
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch pending requests for current user
  const { data: rawRequests = [], isLoading, refetch } = useQuery<User[]>({
    queryKey: ["/api/friends/requests"],
    staleTime: 0,
    gcTime: 0,
  });

  // Map API response to request format
  const requests: FollowRequest[] = rawRequests.map((user) => ({
    id: user.id,
    senderId: user.id,
    senderName: `${user.firstName || ""} ${user.lastName || ""}`.trim() || "User",
    senderImage: user.profileImage,
    timestamp: user.createdAt,
  }));

  // Accept request mutation
  const acceptMutation = useMutation({
    mutationFn: async (senderId: string) => {
      const response = await apiRequest("POST", `/api/friends/requests/${senderId}/accept`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests/pending"] });
      refetch();
      toast({
        title: "Request accepted!",
        description: "You are now friends",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to accept request",
        variant: "destructive",
      });
    },
  });

  // Decline request mutation
  const declineMutation = useMutation({
    mutationFn: async (senderId: string) => {
      const response = await apiRequest("POST", `/api/friends/requests/${senderId}/decline`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests/pending"] });
      refetch();
      toast({
        title: "Request declined",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to decline request",
        variant: "destructive",
      });
    },
  });

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "1d ago";
    return `${diffDays}d ago`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading requests...</p>
        </div>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center max-w-md p-8">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Check className="w-12 h-12 text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-2">All Caught Up!</h2>
          <p className="text-muted-foreground">
            You don't have any pending follow requests
          </p>
          <Button
            onClick={() => navigate("/vizo")}
            className="mt-6"
            data-testid="button-back-to-vizo"
          >
            Back to Vizo
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
            Follow Requests
          </h1>
          <p className="text-muted-foreground">
            {requests.length} {requests.length === 1 ? "request" : "requests"}
          </p>
        </div>

        {/* Requests List */}
        <div className="space-y-3">
          {requests.map((request) => (
            <Card
              key={request.id}
              className="glass-elevated p-4 flex items-center justify-between gap-4"
              data-testid={`card-request-${request.senderId}`}
            >
              <div className="flex items-center gap-4 flex-1">
                {/* Avatar */}
                <Avatar className="h-12 w-12 flex-shrink-0">
                  <AvatarImage src={request.senderImage || undefined} />
                  <AvatarFallback>{request.senderName.charAt(0)}</AvatarFallback>
                </Avatar>

                {/* User Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-white truncate">
                    {request.senderName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatTimeAgo(request.timestamp)}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 flex-shrink-0">
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => acceptMutation.mutate(request.senderId)}
                  disabled={acceptMutation.isPending || declineMutation.isPending}
                  className="bg-blue-500/20 text-blue-300 border border-blue-500/40 hover:bg-blue-500/40 hover:text-white"
                  data-testid={`button-accept-${request.senderId}`}
                >
                  {acceptMutation.isPending ? (
                    <span className="flex items-center gap-1">
                      <Check className="w-4 h-4" />
                      Confirming...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Check className="w-4 h-4" />
                      Confirm
                    </span>
                  )}
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => declineMutation.mutate(request.senderId)}
                  disabled={acceptMutation.isPending || declineMutation.isPending}
                  className="text-muted-foreground hover:text-red-400 hover:bg-red-500/10"
                  data-testid={`button-decline-${request.senderId}`}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Back Button */}
        <Button
          onClick={() => navigate("/vizo")}
          variant="outline"
          className="mt-8"
          data-testid="button-back-vizo"
        >
          Back to Vizo
        </Button>
      </div>
    </div>
  );
}
