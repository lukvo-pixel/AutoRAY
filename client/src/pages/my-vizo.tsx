import { useState } from "react";
import { Heart, MessageCircle, Trash2, Play, Music2, Eye, Lock, Plus } from "lucide-react";
import { VizoUploadModal } from "@/components/vizo-upload-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import type { UserVizo as BaseUserVizo } from "@shared/schema";

type UserVizo = BaseUserVizo & { 
  commentCount: number;
  userName: string;
  userProfileImage: string | null;
};

export default function MyVizo() {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedVizoId, setSelectedVizoId] = useState<string | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch current user's vizos from backend (filtered server-side)
  const { data: myVizos = [], isLoading } = useQuery<UserVizo[]>({
    queryKey: ["/api/vizos/my-vizos"],
  });

  // Delete vizo mutation
  const deleteVizoMutation = useMutation({
    mutationFn: async (vizoId: string) => {
      const response = await apiRequest("DELETE", `/api/vizos/${vizoId}`, {});
      if (response.status === 204) {
        return null;
      }
      const data = await response.json();
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vizos/my-vizos"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vizos"] });
      toast({
        title: "Vizo Clip deleted!",
        description: "Your vizo clip has been deleted successfully.",
      });
      setDeleteDialogOpen(false);
      setSelectedVizoId(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete vizo clip. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteClick = (vizoId: string) => {
    setSelectedVizoId(vizoId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (selectedVizoId) {
      deleteVizoMutation.mutate(selectedVizoId);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your Vizo Clips...</p>
        </div>
      </div>
    );
  }

  if (myVizos.length === 0) {
    return (
      <>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center max-w-md p-8">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Play className="w-12 h-12 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No Vizo Clips Yet</h2>
            <p className="text-muted-foreground mb-6">
              You haven't posted any Vizo Clips yet. Upload your first one!
            </p>
            <Button
              onClick={() => setUploadModalOpen(true)}
              className="bg-gradient-to-r from-primary to-accent text-white font-semibold"
              data-testid="button-upload-first-vizo"
            >
              <Plus className="w-5 h-5 mr-2" />
              Upload Your First Clip
            </Button>
          </div>
        </div>
        <VizoUploadModal open={uploadModalOpen} onOpenChange={setUploadModalOpen} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
              My Vizo Clips
            </h1>
            <p className="text-muted-foreground">
              {myVizos.length} {myVizos.length === 1 ? 'Vizo Clip' : 'Vizo Clips'}
            </p>
          </div>
          <Button
            onClick={() => setUploadModalOpen(true)}
            className="bg-gradient-to-r from-primary to-accent text-white font-semibold"
            data-testid="button-upload-vizo"
          >
            <Plus className="w-5 h-5 mr-2" />
            Upload
          </Button>
        </div>

        {/* Vizos Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {myVizos.map((vizo) => (
            <Card 
              key={vizo.id} 
              className="glass-elevated group relative overflow-hidden hover-elevate active-elevate-2"
              data-testid={`card-vizo-${vizo.id}`}
            >
              <CardContent className="p-0">
                {/* Media Container */}
                <div className="relative aspect-[9/16] bg-black/20">
                  {vizo.mediaType === "video" ? (
                    <video
                      src={vizo.mediaUrl}
                      className="w-full h-full object-cover"
                      poster={vizo.thumbnailUrl || undefined}
                      data-testid={`video-${vizo.id}`}
                    />
                  ) : (
                    <img
                      src={vizo.mediaUrl}
                      alt={vizo.title}
                      className="w-full h-full object-cover"
                      data-testid={`img-${vizo.id}`}
                    />
                  )}
                  
                  {/* Overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  
                  {/* Content Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-4 space-y-2">
                    {/* Title */}
                    <h3 className="text-white font-semibold line-clamp-2 text-sm">
                      {vizo.title}
                    </h3>
                    
                    {/* Music Info */}
                    {vizo.spotifyTrackName && (
                      <div className="flex items-center gap-1 text-xs text-white/80">
                        <Music2 className="w-3 h-3" />
                        <span className="truncate">
                          {vizo.spotifyTrackName}
                        </span>
                      </div>
                    )}
                    
                    {/* Stats */}
                    <div className="flex items-center gap-4 text-xs text-white/90">
                      <div className="flex items-center gap-1">
                        <Heart className="w-4 h-4" />
                        <span>{vizo.likeCount}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        <span>{vizo.commentCount}</span>
                      </div>
                      <div className="flex items-center gap-1 relative group/views">
                        <Eye className="w-4 h-4" />
                        <span>{vizo.viewCount || 0}</span>
                        <Lock className="w-2.5 h-2.5 text-white/60 ml-0.5" />
                      </div>
                    </div>
                    
                    {/* Private View Counter Label */}
                    <div className="flex items-center gap-1.5 text-[10px] text-white/50 bg-black/30 rounded px-2 py-0.5 w-fit">
                      <Lock className="w-2.5 h-2.5" />
                      <span>Views are private (only you can see this)</span>
                    </div>
                  </div>

                  {/* Delete Button - Bigger for easier tapping */}
                  <Button
                    variant="destructive"
                    className="absolute top-2 right-2 h-12 w-12 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl shadow-lg"
                    onClick={() => handleDeleteClick(vizo.id)}
                    data-testid={`button-delete-${vizo.id}`}
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Vizo Clip?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your vizo clip and all associated likes and comments.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-500 text-white hover:bg-red-600"
              data-testid="button-confirm-delete"
            >
              {deleteVizoMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Upload Modal */}
      <VizoUploadModal open={uploadModalOpen} onOpenChange={setUploadModalOpen} />
    </div>
  );
}
