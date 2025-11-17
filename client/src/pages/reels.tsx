import { useEffect, useRef, useState } from "react";
import { ChevronUp, ChevronDown, Volume2, VolumeX, Plus, Music, Heart, MessageCircle, Share2, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { UploadResult } from "@uppy/core";
import type { UserReel } from "@shared/schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const POPULAR_TRACKS = [
  { id: "none", track: "No Music", artist: "" },
  { id: "phonk1", track: "PHONK", artist: "Kordhell" },
  { id: "phonk2", track: "Murder In My Mind", artist: "Kordhell" },
  { id: "drift1", track: "Tokyo Drift", artist: "Teriyaki Boyz" },
  { id: "drift2", track: "GAS GAS GAS", artist: "Manuel" },
  { id: "drift3", track: "Running in the 90s", artist: "Max Coveri" },
  { id: "trap1", track: "Goosebumps", artist: "Travis Scott" },
  { id: "trap2", track: "SICKO MODE", artist: "Travis Scott" },
  { id: "house1", track: "Kernkraft 400", artist: "Zombie Nation" },
  { id: "house2", track: "Satisfaction", artist: "Benny Benassi" },
  { id: "bass1", track: "X Gon' Give It To Ya", artist: "DMX" },
  { id: "bass2", track: "Lose Yourself", artist: "Eminem" },
];

export default function Reels() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploadedMediaUrl, setUploadedMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState<"photo" | "video">("video");
  const [mediaTitle, setMediaTitle] = useState("");
  const [mediaDescription, setMediaDescription] = useState("");
  const [selectedMusicTrack, setSelectedMusicTrack] = useState("none");
  const reelsContainerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user reels
  const { data: userReels = [], isLoading, refetch } = useQuery<UserReel[]>({
    queryKey: ["/api/reels"],
  });

  const handleUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      const presignedUrl = uploadedFile.uploadURL || "";
      
      // Detect media type from file
      const file = uploadedFile.data as File;
      const isVideo = file.type.startsWith('video/');
      setMediaType(isVideo ? 'video' : 'photo');
      setUploadedMediaUrl(presignedUrl);
      
      toast({
        title: isVideo ? "Video Uploaded" : "Photo Uploaded",
        description: "Add details and select music for your content.",
      });
    }
  };

  const handleGetUploadParameters = async () => {
    const response = await fetch("/api/reels/upload", {
      method: "POST",
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error("Failed to get upload URL");
    }
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const createReelMutation = useMutation({
    mutationFn: async (reelData: { mediaUrl: string; mediaType: string; title: string; description?: string; musicTrack?: string; musicArtist?: string }) => {
      return apiRequest("/api/reels", {
        method: "POST",
        body: JSON.stringify(reelData),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reels"] });
      setUploadDialogOpen(false);
      setUploadedMediaUrl("");
      setMediaTitle("");
      setMediaDescription("");
      setSelectedMusicTrack("none");
      toast({
        title: "Success!",
        description: "Your content has been published.",
      });
      refetch();
    },
    onError: (error) => {
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "Failed to publish content",
        variant: "destructive",
      });
    },
  });

  const handlePublish = () => {
    if (!uploadedMediaUrl || !mediaTitle) {
      toast({
        title: "Missing Information",
        description: "Please add a title for your content.",
        variant: "destructive",
      });
      return;
    }

    const selectedTrack = POPULAR_TRACKS.find(t => t.id === selectedMusicTrack);
    
    createReelMutation.mutate({
      mediaUrl: uploadedMediaUrl,
      mediaType,
      title: mediaTitle,
      description: mediaDescription || undefined,
      musicTrack: selectedTrack?.track !== "No Music" ? selectedTrack?.track : undefined,
      musicArtist: selectedTrack?.artist || undefined,
    });
  };

  const navigateReel = (direction: "up" | "down") => {
    if (direction === "up" && currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else if (direction === "down" && currentIndex < userReels.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") navigateReel("up");
      if (e.key === "ArrowDown") navigateReel("down");
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [currentIndex, userReels.length]);

  useEffect(() => {
    if (reelsContainerRef.current && userReels.length > 0) {
      const container = reelsContainerRef.current;
      const targetScroll = currentIndex * window.innerHeight;
      container.scrollTo({ top: targetScroll, behavior: "smooth" });
    }
  }, [currentIndex]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-foreground">Loading your content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-full bg-black overflow-hidden">
      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogTrigger asChild>
          <Button
            size="icon"
            className="fixed top-4 right-4 z-50 h-14 w-14 rounded-full bg-primary hover:bg-primary/90 shadow-[0_0_20px_rgba(0,229,255,0.5)]"
            data-testid="button-create-reel"
          >
            <Plus className="h-8 w-8" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl bg-background/95 backdrop-blur-xl border-primary/20">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
              Create Your Reel
            </DialogTitle>
            <DialogDescription>
              Upload a photo or video and add music to share with the AutoRAY community.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* File Upload */}
            <div>
              <Label className="text-foreground font-medium mb-2 block">Media File</Label>
              <ObjectUploader
                onComplete={handleUploadComplete}
                onGetUploadParameters={handleGetUploadParameters}
                maxNumberOfFiles={1}
                maxFileSize={100 * 1024 * 1024} // 100MB
                allowedFileTypes={['image/*', 'video/*']}
              >
                <Button variant="outline" className="w-full border-primary/30 hover:border-primary" data-testid="button-choose-media">
                  {uploadedMediaUrl ? "Change Media" : "Choose Photo or Video"}
                </Button>
              </ObjectUploader>
            </div>

            {/* Title */}
            <div>
              <Label htmlFor="media-title" className="text-foreground font-medium mb-2 block">
                Title *
              </Label>
              <Input
                id="media-title"
                value={mediaTitle}
                onChange={(e) => setMediaTitle(e.target.value)}
                placeholder="Give your content a catchy title..."
                className="border-primary/30 focus:border-primary rounded-full"
                data-testid="input-reel-title"
              />
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="media-description" className="text-foreground font-medium mb-2 block">
                Description (Optional)
              </Label>
              <Textarea
                id="media-description"
                value={mediaDescription}
                onChange={(e) => setMediaDescription(e.target.value)}
                placeholder="Tell us more about this content..."
                className="border-primary/30 focus:border-primary rounded-md resize-none"
                rows={3}
                data-testid="textarea-reel-description"
              />
            </div>

            {/* Music Selection */}
            <div>
              <Label className="text-foreground font-medium mb-2 flex items-center gap-2">
                <Music className="h-4 w-4 text-primary" />
                Background Music
              </Label>
              <Select value={selectedMusicTrack} onValueChange={setSelectedMusicTrack}>
                <SelectTrigger className="border-primary/30 focus:border-primary rounded-full" data-testid="select-music-track">
                  <SelectValue placeholder="Select a track..." />
                </SelectTrigger>
                <SelectContent>
                  {POPULAR_TRACKS.map((track) => (
                    <SelectItem key={track.id} value={track.id}>
                      {track.track} {track.artist && `- ${track.artist}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              onClick={handlePublish}
              disabled={!uploadedMediaUrl || !mediaTitle || createReelMutation.isPending}
              className="w-full rounded-full bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-600"
              data-testid="button-publish-reel"
            >
              {createReelMutation.isPending ? "Publishing..." : "Publish to Reels"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Empty State */}
      {userReels.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-center px-6 space-y-6">
          <div className="space-y-4">
            <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-full flex items-center justify-center mx-auto border-2 border-primary/30">
              <Plus className="h-12 w-12 text-primary" />
            </div>
            <h2 className="text-3xl font-bold text-foreground">No Reels Yet</h2>
            <p className="text-muted-foreground max-w-md">
              Be the first to share your car content! Upload photos and videos with music to create amazing reels.
            </p>
          </div>
          <Button
            onClick={() => setUploadDialogOpen(true)}
            size="lg"
            className="rounded-full bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-600 px-8"
          >
            <Plus className="mr-2 h-5 w-5" />
            Create Your First Reel
          </Button>
        </div>
      )}

      {/* Reels Content */}
      {userReels.length > 0 && (
        <>
          <div
            ref={reelsContainerRef}
            className="h-full w-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
            style={{ scrollSnapType: "y mandatory" }}
          >
            {userReels.map((reel, index) => (
              <div
                key={reel.id}
                className="relative h-screen w-full snap-start flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black"
              >
                {/* Media Content */}
                <div className="relative h-full w-full max-w-[600px] mx-auto">
                  {reel.mediaType === 'video' ? (
                    <video
                      src={reel.mediaUrl}
                      className="absolute inset-0 w-full h-full object-cover border-x border-primary/20"
                      autoPlay
                      loop
                      muted={isMuted}
                      playsInline
                    />
                  ) : (
                    <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-black border-x border-primary/20">
                      <img
                        src={reel.mediaUrl}
                        alt={reel.title}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                  )}

                  {/* Overlay Information */}
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80 pointer-events-none" />
                  
                  <div className="absolute bottom-0 left-0 right-0 p-6 space-y-3 text-white">
                    <h3 className="text-2xl font-bold drop-shadow-lg">{reel.title}</h3>
                    {reel.description && (
                      <p className="text-sm text-white/90 drop-shadow-md line-clamp-2">
                        {reel.description}
                      </p>
                    )}
                    {reel.musicTrack && (
                      <div className="flex items-center gap-2 text-sm bg-black/40 backdrop-blur-sm px-3 py-2 rounded-full w-fit">
                        <Music className="h-4 w-4 text-primary" />
                        <span className="font-medium">{reel.musicTrack}</span>
                        {reel.musicArtist && (
                          <span className="text-white/70">• {reel.musicArtist}</span>
                        )}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-primary/20 border-primary text-primary backdrop-blur-sm">
                        Community
                      </Badge>
                      <span className="text-xs text-white/60">
                        {new Date(reel.createdAt!).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Interaction Buttons */}
                  <div className="absolute right-4 bottom-32 flex flex-col gap-6">
                    <button className="flex flex-col items-center gap-1 text-white hover:text-primary transition-colors">
                      <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
                        <Heart className="h-6 w-6" />
                      </div>
                      <span className="text-xs font-medium">{reel.likeCount}</span>
                    </button>
                    <button className="flex flex-col items-center gap-1 text-white hover:text-primary transition-colors">
                      <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
                        <MessageCircle className="h-6 w-6" />
                      </div>
                      <span className="text-xs font-medium">0</span>
                    </button>
                    <button className="flex flex-col items-center gap-1 text-white hover:text-primary transition-colors">
                      <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
                        <Share2 className="h-6 w-6" />
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Controls */}
          <div className="fixed top-1/2 right-8 -translate-y-1/2 flex flex-col gap-4 z-40">
            <Button
              size="icon"
              variant="outline"
              onClick={() => navigateReel("up")}
              disabled={currentIndex === 0}
              className="h-12 w-12 rounded-full bg-black/40 backdrop-blur-sm border-primary/30 hover:bg-black/60 hover:border-primary disabled:opacity-30"
            >
              <ChevronUp className="h-6 w-6" />
            </Button>
            <Button
              size="icon"
              variant="outline"
              onClick={() => navigateReel("down")}
              disabled={currentIndex === userReels.length - 1}
              className="h-12 w-12 rounded-full bg-black/40 backdrop-blur-sm border-primary/30 hover:bg-black/60 hover:border-primary disabled:opacity-30"
            >
              <ChevronDown className="h-6 w-6" />
            </Button>
          </div>

          {/* Mute Toggle */}
          <Button
            size="icon"
            onClick={() => setIsMuted(!isMuted)}
            className="fixed top-4 left-4 h-12 w-12 rounded-full bg-black/40 backdrop-blur-sm border border-primary/30 hover:bg-black/60 hover:border-primary z-40"
            data-testid="button-toggle-mute"
          >
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </Button>

          {/* Scroll Indicator */}
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-40">
            {userReels.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all ${
                  index === currentIndex 
                    ? "w-8 bg-primary" 
                    : "w-2 bg-white/30"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
