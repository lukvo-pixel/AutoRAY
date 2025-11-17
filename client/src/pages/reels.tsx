import { useEffect, useRef, useState } from "react";
import { ChevronUp, ChevronDown, Volume2, VolumeX, Plus, Music, Heart, MessageCircle, Share2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  { id: "edm1", track: "Levels", artist: "Avicii" },
  { id: "edm2", track: "Animals", artist: "Martin Garrix" },
  { id: "bass3", track: "Till I Collapse", artist: "Eminem" },
  { id: "house3", track: "One More Time", artist: "Daft Punk" },
  { id: "trap3", artist: "21 Savage", track: "a lot" },
  { id: "drift4", track: "Deja Vu", artist: "Dave Rodgers" },
  { id: "phonk3", track: "SHADOW", artist: "KSLV Noh" },
  { id: "bass4", track: "Remember The Name", artist: "Fort Minor" },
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
  const [isUploading, setIsUploading] = useState(false);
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
      setIsUploading(false);
      
      toast({
        title: "Upload Complete",
        description: `${isVideo ? "Video" : "Photo"} uploaded successfully. Add details and publish!`,
      });
    }
  };

  const handleGetUploadParameters = async () => {
    setIsUploading(true);
    const response = await fetch("/api/reels/upload", {
      method: "POST",
      credentials: "include",
    });
    if (!response.ok) {
      setIsUploading(false);
      throw new Error("Failed to get upload URL");
    }
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const createReelMutation = useMutation({
    mutationFn: async (reelData: { 
      mediaUrl: string; 
      mediaType: "photo" | "video";
      title: string; 
      description?: string; 
      musicTrack?: string; 
      musicArtist?: string;
      isPublic: number;
    }) => {
      return apiRequest("/api/reels", {
        method: "POST",
        body: JSON.stringify(reelData),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reels"] });
      handleCancelUpload();
      toast({
        title: "Published Successfully!",
        description: "Your content is now live in the reels feed.",
      });
      refetch();
    },
    onError: (error) => {
      toast({
        title: "Publish Failed",
        description: error instanceof Error ? error.message : "Failed to publish content",
        variant: "destructive",
      });
    },
  });

  const handlePublish = () => {
    if (!uploadedMediaUrl) {
      toast({
        title: "No Media Selected",
        description: "Please upload a photo or video first.",
        variant: "destructive",
      });
      return;
    }

    if (!mediaTitle.trim()) {
      toast({
        title: "Title Required",
        description: "Please add a title for your content.",
        variant: "destructive",
      });
      return;
    }

    const selectedTrack = POPULAR_TRACKS.find(t => t.id === selectedMusicTrack);
    
    createReelMutation.mutate({
      mediaUrl: uploadedMediaUrl,
      mediaType,
      title: mediaTitle.trim(),
      description: mediaDescription.trim() || undefined,
      musicTrack: selectedTrack?.track !== "No Music" ? selectedTrack?.track : undefined,
      musicArtist: selectedTrack?.artist || undefined,
      isPublic: 1,
    });
  };

  const handleCancelUpload = () => {
    setUploadDialogOpen(false);
    setUploadedMediaUrl("");
    setMediaTitle("");
    setMediaDescription("");
    setSelectedMusicTrack("none");
    setMediaType("video");
    setIsUploading(false);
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
      <div className="flex items-center justify-center min-h-screen bg-[#0a0a0f]">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" style={{ boxShadow: '0 0 20px rgba(0,212,255,0.5)' }} />
          <p className="text-foreground font-mono">Loading reels...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-full bg-[#0a0a0f] overflow-hidden">
      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogTrigger asChild>
          <Button
            size="icon"
            className="fixed top-4 right-4 z-50 h-14 w-14 rounded-full bg-primary hover:bg-primary/90 shadow-[0_0_20px_rgba(0,212,255,0.5)]"
            data-testid="button-create-reel"
          >
            <Plus className="h-8 w-8" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl bg-[#121218] backdrop-blur-xl border-t-2 border-t-primary/50">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
              Create Reel
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Share your car content with the AutoRAY community
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* File Upload */}
            <Card className="bg-[#1a1a24] border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium text-foreground flex items-center gap-2">
                  <Upload className="h-4 w-4 text-primary" />
                  Media Upload {uploadedMediaUrl && <Badge variant="outline" className="text-xs bg-primary/20 text-primary border-primary/30">Uploaded</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {uploadedMediaUrl ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-[#121218] rounded-lg border border-primary/20">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                          {mediaType.toUpperCase()}
                        </Badge>
                        <span className="text-sm text-muted-foreground font-mono">Media ready</span>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setUploadedMediaUrl("")}
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        data-testid="button-remove-media"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <ObjectUploader
                    onComplete={handleUploadComplete}
                    onGetUploadParameters={handleGetUploadParameters}
                    maxNumberOfFiles={1}
                    maxFileSize={100 * 1024 * 1024} // 100MB
                    allowedFileTypes={['image/*', 'video/*']}
                  >
                    <Button 
                      variant="outline" 
                      className="w-full border-primary/30 hover:border-primary hover:bg-primary/10 h-20" 
                      data-testid="button-choose-media"
                      disabled={isUploading}
                    >
                      <div className="flex flex-col items-center gap-2">
                        <Upload className="h-6 w-6 text-primary" />
                        <span className="text-sm">{isUploading ? "Uploading..." : "Choose Photo or Video"}</span>
                      </div>
                    </Button>
                  </ObjectUploader>
                )}
              </CardContent>
            </Card>

            {/* Title & Description */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="media-title" className="text-foreground font-medium mb-2 block">
                  Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="media-title"
                  value={mediaTitle}
                  onChange={(e) => setMediaTitle(e.target.value)}
                  placeholder="Give your reel a title..."
                  className="bg-[#1a1a24]/60 border-primary/30 focus:border-primary rounded-full"
                  data-testid="input-reel-title"
                />
              </div>

              <div>
                <Label htmlFor="media-description" className="text-foreground font-medium mb-2 block">
                  Description
                </Label>
                <Textarea
                  id="media-description"
                  value={mediaDescription}
                  onChange={(e) => setMediaDescription(e.target.value)}
                  placeholder="Tell us about your content..."
                  className="bg-[#1a1a24]/60 border-primary/30 focus:border-primary rounded-md resize-none"
                  rows={3}
                  data-testid="textarea-reel-description"
                />
              </div>
            </div>

            {/* Music Selection */}
            <Card className="bg-gradient-to-br from-purple-500/10 to-transparent border-purple-500/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium text-foreground flex items-center gap-2">
                  <Music className="h-4 w-4 text-purple-400" />
                  Background Music
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={selectedMusicTrack} onValueChange={setSelectedMusicTrack}>
                  <SelectTrigger className="bg-[#1a1a24]/60 border-purple-400/30 focus:border-purple-400 rounded-full" data-testid="select-music-track">
                    <SelectValue placeholder="Select a track..." />
                  </SelectTrigger>
                  <SelectContent className="bg-[#121218] border-purple-400/30">
                    {POPULAR_TRACKS.map((track) => (
                      <SelectItem key={track.id} value={track.id} className="focus:bg-purple-500/20">
                        <span className="font-medium">{track.track}</span>
                        {track.artist && <span className="text-muted-foreground ml-2">• {track.artist}</span>}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedMusicTrack !== "none" && (
                  <div className="mt-3 p-2 bg-purple-500/10 rounded-lg border border-purple-500/20">
                    <div className="flex items-center gap-2 text-sm">
                      <Music className="h-3 w-3 text-purple-400" />
                      <span className="text-purple-300 font-medium">
                        {POPULAR_TRACKS.find(t => t.id === selectedMusicTrack)?.track}
                      </span>
                      {POPULAR_TRACKS.find(t => t.id === selectedMusicTrack)?.artist && (
                        <span className="text-muted-foreground">
                          by {POPULAR_TRACKS.find(t => t.id === selectedMusicTrack)?.artist}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={handleCancelUpload}
              disabled={createReelMutation.isPending}
              className="rounded-full"
              data-testid="button-cancel-upload"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePublish}
              disabled={!uploadedMediaUrl || !mediaTitle.trim() || createReelMutation.isPending}
              className="rounded-full bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-600 shadow-[0_0_20px_rgba(0,212,255,0.3)]"
              data-testid="button-publish-reel"
            >
              {createReelMutation.isPending ? "Publishing..." : "Publish Reel"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Empty State */}
      {userReels.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-center px-6 space-y-6">
          <Card className="max-w-md bg-gradient-to-br from-[#1a1a24] to-[#121218] border-primary/20">
            <CardContent className="pt-12 pb-8 space-y-6">
              <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-full flex items-center justify-center mx-auto border-2 border-primary/30 shadow-[0_0_30px_rgba(0,212,255,0.3)]">
                <Plus className="h-12 w-12 text-primary" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-foreground">No Reels Yet</h2>
                <p className="text-muted-foreground text-sm">
                  Share your car moments with the community. Upload photos and videos with music to create engaging reels.
                </p>
              </div>
              <Button
                onClick={() => setUploadDialogOpen(true)}
                size="lg"
                className="rounded-full bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-600 px-8 shadow-[0_0_20px_rgba(0,212,255,0.4)]"
              >
                <Plus className="mr-2 h-5 w-5" />
                Create First Reel
              </Button>
            </CardContent>
          </Card>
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
                className="relative h-screen w-full snap-start flex items-center justify-center bg-gradient-to-br from-[#0a0a0f] via-[#121218] to-[#0a0a0f]"
              >
                {/* Media Content */}
                <div className="relative h-full w-full max-w-[600px] mx-auto">
                  {reel.mediaType === 'video' ? (
                    <video
                      src={reel.mediaUrl}
                      className="absolute inset-0 w-full h-full object-cover border-x-2 border-primary/10"
                      autoPlay
                      loop
                      muted={isMuted}
                      playsInline
                    />
                  ) : (
                    <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-[#0a0a0f] border-x-2 border-primary/10">
                      <img
                        src={reel.mediaUrl}
                        alt={reel.title}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                  )}

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/90 pointer-events-none" />
                  
                  {/* Content Information */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 space-y-3 text-white">
                    <h3 className="text-2xl font-semibold drop-shadow-lg" style={{ textShadow: '0 0 10px rgba(0,212,255,0.3)' }}>
                      {reel.title}
                    </h3>
                    {reel.description && (
                      <p className="text-sm text-white/90 drop-shadow-md line-clamp-2">
                        {reel.description}
                      </p>
                    )}
                    {reel.musicTrack && (
                      <div className="flex items-center gap-2 text-sm bg-purple-500/20 backdrop-blur-sm px-3 py-2 rounded-full w-fit border border-purple-400/30">
                        <Music className="h-4 w-4 text-purple-400" />
                        <span className="font-medium text-purple-200">{reel.musicTrack}</span>
                        {reel.musicArtist && (
                          <span className="text-purple-300/70">• {reel.musicArtist}</span>
                        )}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-primary/20 border-primary text-primary backdrop-blur-sm">
                        Community
                      </Badge>
                      <span className="text-xs text-white/60 font-mono">
                        {new Date(reel.createdAt!).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Interaction Buttons */}
                  <div className="absolute right-4 bottom-32 flex flex-col gap-6">
                    <button className="flex flex-col items-center gap-1 text-white hover:text-primary transition-colors group">
                      <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-primary/20 group-hover:border-primary/50 group-hover:shadow-[0_0_15px_rgba(0,212,255,0.3)]">
                        <Heart className="h-6 w-6" />
                      </div>
                      <span className="text-xs font-medium font-mono">{reel.likeCount}</span>
                    </button>
                    <button className="flex flex-col items-center gap-1 text-white hover:text-primary transition-colors group">
                      <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-primary/20 group-hover:border-primary/50 group-hover:shadow-[0_0_15px_rgba(0,212,255,0.3)]">
                        <MessageCircle className="h-6 w-6" />
                      </div>
                      <span className="text-xs font-medium font-mono">0</span>
                    </button>
                    <button className="flex flex-col items-center gap-1 text-white hover:text-primary transition-colors group">
                      <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-primary/20 group-hover:border-primary/50 group-hover:shadow-[0_0_15px_rgba(0,212,255,0.3)]">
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
              className="h-12 w-12 rounded-full bg-black/60 backdrop-blur-sm border-primary/30 hover:bg-black/80 hover:border-primary hover:shadow-[0_0_15px_rgba(0,212,255,0.4)] disabled:opacity-30"
            >
              <ChevronUp className="h-6 w-6" />
            </Button>
            <Button
              size="icon"
              variant="outline"
              onClick={() => navigateReel("down")}
              disabled={currentIndex === userReels.length - 1}
              className="h-12 w-12 rounded-full bg-black/60 backdrop-blur-sm border-primary/30 hover:bg-black/80 hover:border-primary hover:shadow-[0_0_15px_rgba(0,212,255,0.4)] disabled:opacity-30"
            >
              <ChevronDown className="h-6 w-6" />
            </Button>
          </div>

          {/* Mute Toggle */}
          <Button
            size="icon"
            onClick={() => setIsMuted(!isMuted)}
            className="fixed top-4 left-4 h-12 w-12 rounded-full bg-black/60 backdrop-blur-sm border border-primary/30 hover:bg-black/80 hover:border-primary hover:shadow-[0_0_15px_rgba(0,212,255,0.4)] z-40"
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
                    ? "w-8 bg-primary shadow-[0_0_10px_rgba(0,212,255,0.6)]" 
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
