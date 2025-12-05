import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface VizoSaveButtonProps {
  vizoId: string;
}

export function VizoSaveButton({ vizoId }: VizoSaveButtonProps) {
  const { toast } = useToast();

  // Check if reel is saved
  const { data: isSaved = false, refetch } = useQuery({
    queryKey: ["/api/reels/save", vizoId],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/reels/save/${vizoId}`);
      const data = await response.json();
      return data.saved;
    },
  });

  // Save reel mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/reels/save", { vizoId });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Saved",
        description: "Reel saved to your collection",
        duration: 2000,
      });
      refetch();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save reel",
        variant: "destructive",
        duration: 2000,
      });
    },
  });

  // Unsave reel mutation
  const unsaveMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", `/api/reels/save/${vizoId}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Removed",
        description: "Reel removed from your collection",
        duration: 2000,
      });
      refetch();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove reel",
        variant: "destructive",
        duration: 2000,
      });
    },
  });

  const handleClick = () => {
    if (isSaved) {
      unsaveMutation.mutate();
    } else {
      saveMutation.mutate();
    }
  };

  return (
    <Button
      size="icon"
      variant="ghost"
      onClick={handleClick}
      disabled={saveMutation.isPending || unsaveMutation.isPending}
      className="h-10 w-10 rounded-full hover:bg-white/10 transition-all duration-200 active:scale-90"
      data-testid="button-save-reel"
      title={isSaved ? "Unsave reel" : "Save reel"}
    >
      <Bookmark
        className={`h-6 w-6 transition-all duration-300 ${
          isSaved ? "fill-white text-white" : "text-white"
        }`}
      />
    </Button>
  );
}
