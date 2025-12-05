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
    <div className="flex flex-col items-center gap-1.5">
      <Button
        size="icon"
        variant="ghost"
        onClick={handleClick}
        disabled={saveMutation.isPending || unsaveMutation.isPending}
        className={`rounded-full backdrop-blur-xl border transition-all duration-300 ease-out ${
          isSaved
            ? "bg-cyan-500/25 border-cyan-400/50 ring-4 ring-cyan-400/30 shadow-[0_0_35px_rgba(34,211,238,0.5)]"
            : "bg-white/8 border-white/15 hover:bg-white/15 hover:ring-2 hover:ring-white/20"
        }`}
        data-testid="button-save-reel"
      >
        <Bookmark
          className={`h-6 w-6 transition-all duration-300 ${
            isSaved
              ? "fill-cyan-400 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"
              : "text-white"
          }`}
        />
      </Button>
      <span className="text-white text-xs font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
        {isSaved ? "Saved" : "Save"}
      </span>
    </div>
  );
}
