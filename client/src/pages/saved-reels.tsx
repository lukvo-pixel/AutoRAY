import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import type { SavedReel } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Bookmark } from "lucide-react";

export default function SavedReels() {
  const { user } = useAuth();

  const { data: savedReels = [], isLoading } = useQuery<SavedReel[]>({
    queryKey: ["/api/reels/saved"],
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white">Loading saved reels...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#050505] to-[#0b0b0b] pt-20 pb-12 px-6">
      {/* Radial Glow Background */}
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <Bookmark className="h-8 w-8 text-cyan-400" />
            <h1 className="text-4xl font-bold text-white">Saved Reels</h1>
          </div>
          <p className="text-white/60">Your collection of favorite Vizo clips</p>
        </div>

        {/* Content */}
        {savedReels.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24">
            <Bookmark className="h-16 w-16 text-white/20 mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">No saved reels yet</h2>
            <p className="text-white/60 mb-8">Start bookmarking your favorite Vizo clips</p>
            <Button
              className="bg-gradient-to-r from-cyan-400 to-purple-500 text-black font-semibold hover:shadow-[0_0_30px_rgba(34,211,238,0.6)]"
              onClick={() => window.location.href = "/vizo"}
            >
              Explore Vizo Feed
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {savedReels.map((saved) => (
              <Card
                key={saved.id}
                className="overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-[0_6px_20px_rgba(0,0,0,0.45)] hover:border-cyan-400/50 hover:shadow-[0_0_30px_rgba(34,211,238,0.3)] transition-all duration-300 cursor-pointer group"
                onClick={() => window.location.href = `/vizo?id=${saved.vizoId}`}
                data-testid={`saved-reel-${saved.vizoId}`}
              >
                <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 via-transparent to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <Play className="h-12 w-12 text-white/60 group-hover:text-white group-hover:scale-110 transition-all duration-300 fill-current" />
                </div>
                <div className="p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Bookmark className="h-4 w-4 text-cyan-400" />
                    <span className="text-xs text-cyan-400 font-semibold">Saved</span>
                  </div>
                  <p className="text-xs text-white/80">
                    {saved.savedAt ? new Date(saved.savedAt).toLocaleDateString() : "Recently saved"}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
