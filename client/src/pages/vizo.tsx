import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { ChevronUp, ChevronDown, Volume2, VolumeX, Plus, Music, Heart, MessageCircle, Share2, Upload, X, Search, Play, Pause, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { UserVizo } from "@shared/schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";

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

interface SpotifyTrack {
  spotifyTrackId: string;
  spotifyTrackName: string;
  spotifyArtistNames: string[];
  spotifyPreviewUrl: string | null;
  spotifyExternalUrl: string;
  spotifyAlbumArt: string | null;
}

export default function Vizo() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploadedMediaUrl, setUploadedMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState<"photo" | "video">("video");
  const [mediaTitle, setMediaTitle] = useState("");
  const [mediaDescription, setMediaDescription] = useState("");
  const [selectedMusicTrack, setSelectedMusicTrack] = useState("none");
  const [isUploading, setIsUploading] = useState(false);
  const [musicSource, setMusicSource] = useState<"popular" | "spotify">("popular");
  const [spotifyQuery, setSpotifyQuery] = useState("");
  const [selectedSpotifyTrack, setSelectedSpotifyTrack] = useState<SpotifyTrack | null>(null);
  const [playingPreview, setPlayingPreview] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [mobileCommentsOpen, setMobileCommentsOpen] = useState(false);
  const [userLikes, setUserLikes] = useState<Set<string>>(new Set());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const vizoAudioRef = useRef<HTMLAudioElement | null>(null);
  const vizosContainerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user vizos
  const { data: userVizos = [], isLoading, refetch } = useQuery<UserVizo[]>({
    queryKey: ["/api/vizos"],
  });

  // Fetch user likes
  const { data: likedVizoIds = [] } = useQuery<string[]>({
    queryKey: ["/api/vizos/likes"],
    staleTime: 30000,
  });

  // Update userLikes when likedVizoIds changes
  useEffect(() => {
    setUserLikes(new Set(likedVizoIds));
  }, [likedVizoIds]);

  // Derive current vizo from index - updates when scrolling
  const currentVizo = useMemo(() => {
    return userVizos[currentIndex];
  }, [userVizos, currentIndex]);

  // Fetch comments for current vizo
  const { data: comments = [] } = useQuery<Array<{
    id: string;
    vizoId: string;
    userId: string;
    text: string;
    createdAt: Date | null;
    userName: string;
    userAvatar: string | null;
  }>>({
    queryKey: ["/api/vizos", currentVizo?.id, "comments"],
    enabled: !!currentVizo,
  });

  // Like mutation
  const likeMutation = useMutation({
    mutationFn: async (vizoId: string) => {
      const response = await apiRequest(`/api/vizos/${vizoId}/like`, {
        method: "POST",
      });
      return response;
    },
    onMutate: async (vizoId) => {
      // Cancel any outgoing refetches to prevent them from overwriting our optimistic update
      await queryClient.cancelQueries({ queryKey: ["/api/vizos"] });

      // Snapshot the previous values for rollback
      const previousVizos = queryClient.getQueryData<UserVizo[]>(["/api/vizos"]);
      const previousLikes = new Set(userLikes);
      
      // Optimistic update
      const isLiked = userLikes.has(vizoId);
      const newLikes = new Set(userLikes);
      if (isLiked) {
        newLikes.delete(vizoId);
      } else {
        newLikes.add(vizoId);
      }
      setUserLikes(newLikes);

      // Update the vizo likeCount optimistically
      queryClient.setQueryData<UserVizo[]>(["/api/vizos"], (old) => {
        if (!old) return old;
        return old.map(v => v.id === vizoId ? {
          ...v,
          likeCount: isLiked ? v.likeCount - 1 : v.likeCount + 1
        } : v);
      });

      // Return the previous state for rollback
      return { previousVizos, previousLikes };
    },
    onSuccess: (data, vizoId) => {
      // Update with actual server data
      queryClient.setQueryData<UserVizo[]>(["/api/vizos"], (old) => {
        if (!old) return old;
        return old.map(v => v.id === vizoId ? {
          ...v,
          likeCount: data.likeCount
        } : v);
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vizos/likes"] });
    },
    onError: (error, vizoId, context) => {
      // Restore previous state on error
      if (context?.previousVizos) {
        queryClient.setQueryData(["/api/vizos"], context.previousVizos);
      }
      if (context?.previousLikes) {
        setUserLikes(context.previousLikes);
      }
      toast({
        title: "Error",
        description: "Failed to update like. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Comment mutation
  const commentMutation = useMutation({
    mutationFn: async ({ vizoId, text }: { vizoId: string; text: string }) => {
      const response = await apiRequest(`/api/vizos/${vizoId}/comments`, {
        method: "POST",
        body: JSON.stringify({ text }),
        headers: { "Content-Type": "application/json" },
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vizos", currentVizo?.id, "comments"] });
      setCommentText("");
      toast({
        title: "Comment added!",
        description: "Your comment has been posted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to post comment. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handle audio playback - start/stop audio when unmuted or index changes
  const playCurrentAudio = useCallback(() => {
    // Stop any existing audio
    if (vizoAudioRef.current) {
      vizoAudioRef.current.pause();
      vizoAudioRef.current = null;
    }

    // Play audio if Spotify preview URL exists and not muted
    if (currentVizo?.spotifyPreviewUrl && !isMuted) {
      const audio = new Audio(currentVizo.spotifyPreviewUrl);
      audio.volume = 0.5;
      audio.loop = true;
      audio.play().catch((error) => {
        console.error("Audio playback failed:", error);
        toast({
          title: "Audio playback failed",
          description: "Unable to play audio. Try clicking the unmute button.",
          variant: "destructive",
        });
      });
      vizoAudioRef.current = audio;
    }
  }, [currentVizo, isMuted, toast]);

  // Update audio when index changes (while unmuted)
  useEffect(() => {
    if (!isMuted) {
      playCurrentAudio();
    }

    // Cleanup on unmount or index change
    return () => {
      if (vizoAudioRef.current) {
        vizoAudioRef.current.pause();
        vizoAudioRef.current = null;
      }
    };
  }, [currentIndex, isMuted, playCurrentAudio]);

  // Handle mute toggle - this is a user gesture
  const toggleMute = useCallback(() => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    
    if (!newMutedState) {
      // User is unmuting - start audio in this click handler (user gesture)
      if (vizoAudioRef.current) {
        vizoAudioRef.current.pause();
        vizoAudioRef.current = null;
      }

      if (currentVizo?.spotifyPreviewUrl) {
        const audio = new Audio(currentVizo.spotifyPreviewUrl);
        audio.volume = 0.5;
        audio.loop = true;
        audio.play().catch((error) => {
          console.error("Audio playback failed:", error);
          toast({
            title: "Audio playback failed",
            description: "Unable to play audio. The preview URL may be unavailable.",
            variant: "destructive",
          });
        });
        vizoAudioRef.current = audio;
      } else {
        toast({
          title: "No audio available",
          description: "This video doesn't have music attached.",
        });
      }
    } else {
      // User is muting - stop audio
      if (vizoAudioRef.current) {
        vizoAudioRef.current.pause();
        vizoAudioRef.current = null;
      }
    }
  }, [isMuted, currentVizo, toast]);

  // Debounced Spotify search
  const { data: spotifySearchResults = [], isLoading: isSearchingSpotify } = useQuery<SpotifyTrack[]>({
    queryKey: ['/api/spotify/search', spotifyQuery],
    queryFn: async () => {
      if (!spotifyQuery || spotifyQuery.length < 2) return [];
      const response = await fetch(`/api/spotify/search?q=${encodeURIComponent(spotifyQuery)}&limit=10`);
      if (!response.ok) throw new Error('Spotify search failed');
      const data = await response.json();
      return data.tracks || [];
    },
    enabled: musicSource === 'spotify' && spotifyQuery.length >= 2,
    staleTime: 30000,
  });

  // Play/pause Spotify preview
  const togglePreview = useCallback((previewUrl: string | null) => {
    if (!previewUrl) return;
    
    if (playingPreview === previewUrl) {
      audioRef.current?.pause();
      audioRef.current = null;
      setPlayingPreview(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      const audio = new Audio(previewUrl);
      audio.volume = 0.5;
      audio.play();
      audio.onended = () => {
        setPlayingPreview(null);
        audioRef.current = null;
      };
      audioRef.current = audio;
      setPlayingPreview(previewUrl);
    }
  }, [playingPreview]);

  // Stop preview when switching tabs
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setPlayingPreview(null);
    }
  }, [musicSource]);

  // Clean up audio on unmount and dialog close
  useEffect(() => {
    if (!uploadDialogOpen && audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setPlayingPreview(null);
    }
  }, [uploadDialogOpen]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.failed && result.failed.length > 0) {
      const error = result.failed[0].error;
      toast({
        title: "Upload Failed",
        description: error || "Failed to upload media. Please try again.",
        variant: "destructive",
      });
      setIsUploading(false);
      return;
    }
    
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
    } else {
      toast({
        title: "Upload Issue",
        description: "No file was uploaded. Please try again.",
        variant: "destructive",
      });
      setIsUploading(false);
    }
  };

  const handleGetUploadParameters = async () => {
    try {
      setIsUploading(true);
      
      const response = await fetch("/api/vizos/upload", {
        method: "POST",
        credentials: "include",
      });
      
      if (!response.ok) {
        setIsUploading(false);
        toast({
          title: "Upload Error",
          description: "Failed to initialize upload. Please try again.",
          variant: "destructive",
        });
        throw new Error(`Failed to get upload URL: ${response.status}`);
      }
      
      const data = await response.json();
      
      return {
        method: "PUT" as const,
        url: data.uploadURL,
      };
    } catch (error) {
      setIsUploading(false);
      toast({
        title: "Upload Error",
        description: "Failed to initialize upload. Please check your connection.",
        variant: "destructive",
      });
      throw error;
    }
  };

  const createVizoMutation = useMutation({
    mutationFn: async (vizoData: { 
      mediaUrl: string; 
      mediaType: "photo" | "video";
      title: string; 
      description?: string; 
      musicTrack?: string; 
      musicArtist?: string;
      spotifyTrackId?: string;
      spotifyTrackName?: string;
      spotifyArtistNames?: string[];
      spotifyPreviewUrl?: string;
      spotifyExternalUrl?: string;
      spotifyAlbumArt?: string;
      isPublic: number;
    }) => {
      const response = await fetch("/api/vizos", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(vizoData),
      });
      if (!response.ok) throw new Error("Failed to create vizo");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vizos"] });
      handleCancelUpload();
      toast({
        title: "Published Successfully!",
        description: "Your content is now live in the Vizo feed.",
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

    let vizoData: any = {
      mediaUrl: uploadedMediaUrl,
      mediaType,
      title: mediaTitle.trim(),
      description: mediaDescription.trim() || undefined,
      isPublic: 1,
    };

    if (musicSource === 'spotify' && selectedSpotifyTrack) {
      // Use Spotify track data
      vizoData = {
        ...vizoData,
        spotifyTrackId: selectedSpotifyTrack.spotifyTrackId,
        spotifyTrackName: selectedSpotifyTrack.spotifyTrackName,
        spotifyArtistNames: selectedSpotifyTrack.spotifyArtistNames,
        spotifyPreviewUrl: selectedSpotifyTrack.spotifyPreviewUrl || undefined,
        spotifyExternalUrl: selectedSpotifyTrack.spotifyExternalUrl,
        spotifyAlbumArt: selectedSpotifyTrack.spotifyAlbumArt || undefined,
        // Also set fallback fields for backwards compatibility
        musicTrack: selectedSpotifyTrack.spotifyTrackName,
        musicArtist: selectedSpotifyTrack.spotifyArtistNames.join(", "),
      };
    } else if (musicSource === 'popular') {
      // Use popular track data
      const selectedTrack = POPULAR_TRACKS.find(t => t.id === selectedMusicTrack);
      if (selectedTrack && selectedTrack.track !== "No Music") {
        vizoData.musicTrack = selectedTrack.track;
        vizoData.musicArtist = selectedTrack.artist;
      }
    }
    
    createVizoMutation.mutate(vizoData);
  };

  const handleCancelUpload = () => {
    setUploadDialogOpen(false);
    setUploadedMediaUrl("");
    setMediaTitle("");
    setMediaDescription("");
    setSelectedMusicTrack("none");
    setMediaType("video");
    setIsUploading(false);
    setMusicSource("popular");
    setSpotifyQuery("");
    setSelectedSpotifyTrack(null);
    setPlayingPreview(null);
    audioRef.current?.pause();
  };

  const navigateVizo = (direction: "up" | "down") => {
    if (direction === "up" && currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else if (direction === "down" && currentIndex < userVizos.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") navigateVizo("up");
      if (e.key === "ArrowDown") navigateVizo("down");
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [currentIndex, userVizos.length]);

  useEffect(() => {
    if (vizosContainerRef.current && userVizos.length > 0) {
      const container = vizosContainerRef.current;
      const targetScroll = currentIndex * window.innerHeight;
      container.scrollTo({ top: targetScroll, behavior: "smooth" });
    }
  }, [currentIndex]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0a0f]">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" style={{ boxShadow: '0 0 20px rgba(0,212,255,0.5)' }} />
          <p className="text-foreground font-mono">Loading vizos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-full bg-black overflow-hidden flex">
      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogTrigger asChild>
          <Button
            size="icon"
            className="fixed top-4 right-4 z-50 h-14 w-14 glow-primary"
            data-testid="button-create-vizo"
          >
            <Plus className="h-8 w-8" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
              Create Vizo
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Share your car content with the AutoRAY community
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* File Upload */}
            <Card className="vibrancy-cyan">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium text-foreground flex items-center gap-2">
                  <Upload className="h-4 w-4 text-primary" />
                  Media Upload {uploadedMediaUrl && <Badge variant="outline" className="text-xs">Uploaded</Badge>}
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
                  <div className="space-y-3">
                    <input
                      type="file"
                      id="media-file-input"
                      accept="image/*,video/*"
                      data-testid="input-vizo-media"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        
                        // Check file size (100MB max)
                        if (file.size > 100 * 1024 * 1024) {
                          toast({
                            title: "File Too Large",
                            description: "Please select a file smaller than 100MB.",
                            variant: "destructive",
                          });
                          return;
                        }
                        
                        try {
                          setIsUploading(true);
                          
                          // Get upload URL
                          const response = await fetch("/api/vizos/upload", {
                            method: "POST",
                            credentials: "include",
                          });
                          
                          if (!response.ok) {
                            throw new Error("Failed to get upload URL");
                          }
                          
                          const { uploadURL, fileURL } = await response.json();
                          
                          // Upload file to presigned URL
                          const uploadResponse = await fetch(uploadURL, {
                            method: "PUT",
                            body: file,
                            headers: {
                              "Content-Type": file.type,
                            },
                          });
                          
                          if (!uploadResponse.ok) {
                            throw new Error("Failed to upload file");
                          }
                          
                          // Success - save the permanent file URL
                          const isVideo = file.type.startsWith('video/');
                          setMediaType(isVideo ? 'video' : 'photo');
                          setUploadedMediaUrl(fileURL);
                          setIsUploading(false);
                          
                          toast({
                            title: "Upload Complete",
                            description: `${isVideo ? "Video" : "Photo"} uploaded successfully. Add details and publish!`,
                          });
                          
                          // Reset input
                          e.target.value = '';
                        } catch (error) {
                          console.error("Upload error:", error);
                          setIsUploading(false);
                          toast({
                            title: "Upload Failed",
                            description: "Failed to upload media. Please try again.",
                            variant: "destructive",
                          });
                        }
                      }}
                      className="hidden"
                      disabled={isUploading}
                    />
                    <label htmlFor="media-file-input">
                      <Button
                        variant="outline"
                        className="w-full border-primary/30 hover:border-primary hover:bg-primary/10 h-20 cursor-pointer"
                        data-testid="button-choose-media"
                        disabled={isUploading}
                        type="button"
                        asChild
                      >
                        <span>
                          <div className="flex flex-col items-center gap-2">
                            <Upload className="h-6 w-6 text-primary" />
                            <span className="text-sm">{isUploading ? "Uploading..." : "Choose Photo or Video"}</span>
                          </div>
                        </span>
                      </Button>
                    </label>
                  </div>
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
                  placeholder="Give your vizo a title..."
                  className="bg-[#1a1a24]/60 border-primary/30 focus:border-primary rounded-full"
                  data-testid="input-vizo-title"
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
                  data-testid="textarea-vizo-description"
                />
              </div>
            </div>

            {/* Music Selection */}
            <Card className="vibrancy-purple">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium text-foreground flex items-center gap-2">
                  <Music className="h-4 w-4 text-purple-400" />
                  Background Music
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs value={musicSource} onValueChange={(v) => {
                  setMusicSource(v as "popular" | "spotify");
                  // Clear opposite selection when switching tabs
                  if (v === "popular") {
                    setSelectedSpotifyTrack(null);
                    setSpotifyQuery("");
                  } else {
                    setSelectedMusicTrack("none");
                  }
                }}>
                  <TabsList className="grid w-full grid-cols-2 bg-purple-500/10 border border-purple-500/20">
                    <TabsTrigger value="popular" className="data-[state=active]:bg-purple-500/30">Popular Tracks</TabsTrigger>
                    <TabsTrigger value="spotify" className="data-[state=active]:bg-purple-500/30">Search Spotify</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="popular" className="space-y-3">
                    <Select value={selectedMusicTrack} onValueChange={setSelectedMusicTrack}>
                      <SelectTrigger className="glass-input border-purple-400/30 focus:border-purple-400" data-testid="select-music-track">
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
                      <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20">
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
                  </TabsContent>
                  
                  <TabsContent value="spotify" className="space-y-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        value={spotifyQuery}
                        onChange={(e) => setSpotifyQuery(e.target.value)}
                        placeholder="Search for tracks on Spotify..."
                        className="glass-input border-purple-400/30 focus:border-purple-400 pl-10"
                        data-testid="input-spotify-search"
                      />
                    </div>
                    
                    {isSearchingSpotify && (
                      <div className="text-center py-4 text-sm text-muted-foreground">
                        Searching Spotify...
                      </div>
                    )}
                    
                    {spotifySearchResults.length > 0 && (
                      <ScrollArea className="h-64 rounded-md border border-purple-500/20">
                        <div className="space-y-2 p-2">
                          {spotifySearchResults.map((track) => (
                            <div
                              key={track.spotifyTrackId}
                              className={`p-3 rounded-lg border cursor-pointer transition-all hover-elevate ${
                                selectedSpotifyTrack?.spotifyTrackId === track.spotifyTrackId
                                  ? 'bg-purple-500/30 border-purple-400'
                                  : 'bg-purple-500/5 border-purple-500/20'
                              }`}
                              onClick={() => {
                                setSelectedSpotifyTrack(track);
                                setSelectedMusicTrack("none"); // Clear popular track selection
                              }}
                              data-testid={`spotify-track-${track.spotifyTrackId}`}
                            >
                              <div className="flex items-center gap-3">
                                {track.spotifyAlbumArt && (
                                  <img
                                    src={track.spotifyAlbumArt}
                                    alt={track.spotifyTrackName}
                                    className="w-12 h-12 rounded object-cover"
                                  />
                                )}
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-sm text-foreground truncate">
                                    {track.spotifyTrackName}
                                  </p>
                                  <p className="text-xs text-muted-foreground truncate">
                                    {track.spotifyArtistNames.join(", ")}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  {track.spotifyPreviewUrl && (
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        togglePreview(track.spotifyPreviewUrl);
                                      }}
                                      className="h-8 w-8"
                                    >
                                      {playingPreview === track.spotifyPreviewUrl ? (
                                        <Pause className="h-4 w-4 text-purple-400" />
                                      ) : (
                                        <Play className="h-4 w-4 text-purple-400" />
                                      )}
                                    </Button>
                                  )}
                                  <a
                                    href={track.spotifyExternalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <Button size="icon" variant="ghost" className="h-8 w-8">
                                      <ExternalLink className="h-4 w-4 text-purple-400" />
                                    </Button>
                                  </a>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                    
                    {spotifyQuery.length >= 2 && !isSearchingSpotify && spotifySearchResults.length === 0 && (
                      <div className="text-center py-8 text-sm text-muted-foreground">
                        No tracks found. Try a different search.
                      </div>
                    )}
                    
                    {selectedSpotifyTrack && (
                      <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/20 flex items-center gap-3">
                        {selectedSpotifyTrack.spotifyAlbumArt && (
                          <img
                            src={selectedSpotifyTrack.spotifyAlbumArt}
                            alt={selectedSpotifyTrack.spotifyTrackName}
                            className="w-10 h-10 rounded object-cover"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-purple-300 truncate">
                            {selectedSpotifyTrack.spotifyTrackName}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            by {selectedSpotifyTrack.spotifyArtistNames.join(", ")}
                          </p>
                        </div>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={handleCancelUpload}
              disabled={createVizoMutation.isPending}
              className="rounded-full"
              data-testid="button-cancel-upload"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePublish}
              disabled={
                !uploadedMediaUrl || 
                !mediaTitle.trim() || 
                (musicSource === 'spotify' && !selectedSpotifyTrack) ||
                createVizoMutation.isPending
              }
              className="rounded-full bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-600 shadow-[0_0_20px_rgba(0,212,255,0.3)]"
              data-testid="button-publish-vizo"
            >
              {createVizoMutation.isPending ? "Publishing..." : "Publish Vizo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Empty State */}
      {userVizos.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-center px-6 space-y-6">
          <Card className="max-w-md bg-gradient-to-br from-[#1a1a24] to-[#121218] border-primary/20">
            <CardContent className="pt-12 pb-8 space-y-6">
              <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-full flex items-center justify-center mx-auto border-2 border-primary/30 shadow-[0_0_30px_rgba(0,212,255,0.3)]">
                <Plus className="h-12 w-12 text-primary" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-foreground">No Vizos Yet</h2>
                <p className="text-muted-foreground text-sm">
                  Share your car moments with the community. Upload photos and videos with music to create engaging vizos.
                </p>
              </div>
              <Button
                onClick={() => setUploadDialogOpen(true)}
                size="lg"
                className="rounded-full bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-600 px-8 shadow-[0_0_20px_rgba(0,212,255,0.4)]"
              >
                <Plus className="mr-2 h-5 w-5" />
                Create First Vizo
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Vizos Content */}
      {userVizos.length > 0 && (
        <>
          {/* Video Section - Left Side */}
          <div
            ref={vizosContainerRef}
            className="h-full w-full lg:w-0 lg:flex-[0_0_65%] overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
            style={{ scrollSnapType: "y mandatory" }}
          >
            {userVizos.map((vizo, index) => (
              <div
                key={vizo.id}
                className="relative h-screen w-full snap-start flex items-center justify-center bg-gradient-to-br from-[#0a0a0f] via-[#121218] to-[#0a0a0f]"
              >
                {/* Media Content */}
                <div className="relative h-full w-full max-w-[600px] mx-auto">
                  {vizo.mediaType === 'video' ? (
                    <video
                      src={vizo.mediaUrl}
                      className="absolute inset-0 w-full h-full object-cover border-x-2 border-primary/10"
                      autoPlay
                      loop
                      muted={isMuted}
                      playsInline
                    />
                  ) : (
                    <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-[#0a0a0f] border-x-2 border-primary/10">
                      <img
                        src={vizo.mediaUrl}
                        alt={vizo.title}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                  )}

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/90 pointer-events-none" />
                  
                  {/* Content Information */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 space-y-3 text-white">
                    <h3 className="text-2xl font-semibold drop-shadow-lg" style={{ textShadow: '0 0 10px rgba(0,212,255,0.3)' }}>
                      {vizo.title}
                    </h3>
                    {vizo.description && (
                      <p className="text-sm text-white/90 drop-shadow-md line-clamp-2">
                        {vizo.description}
                      </p>
                    )}
                    {(vizo.musicTrack || vizo.spotifyTrackName) && (
                      <div className="flex items-center gap-2 text-sm bg-purple-500/20 backdrop-blur-sm px-3 py-2 rounded-full w-fit border border-purple-400/30">
                        {vizo.spotifyAlbumArt && (
                          <img
                            src={vizo.spotifyAlbumArt}
                            alt={vizo.spotifyTrackName || vizo.musicTrack || "Track"}
                            className="w-6 h-6 rounded object-cover"
                          />
                        )}
                        <Music className="h-4 w-4 text-purple-400" />
                        <span className="font-medium text-purple-200">
                          {vizo.spotifyTrackName || vizo.musicTrack}
                        </span>
                        {(vizo.spotifyArtistNames?.length ? vizo.spotifyArtistNames.join(", ") : vizo.musicArtist) && (
                          <span className="text-purple-300/70">
                            • {vizo.spotifyArtistNames?.length ? vizo.spotifyArtistNames.join(", ") : vizo.musicArtist}
                          </span>
                        )}
                        {vizo.spotifyExternalUrl && (
                          <a
                            href={vizo.spotifyExternalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-purple-400 hover:text-purple-300 transition-colors" />
                          </a>
                        )}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-primary/20 border-primary text-primary backdrop-blur-sm">
                        Community
                      </Badge>
                      <span className="text-xs text-white/60 font-mono">
                        {new Date(vizo.createdAt!).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Interaction Buttons */}
                  <div className="absolute right-4 bottom-32 flex flex-col gap-6">
                    {/* Like Button */}
                    <button 
                      onClick={() => likeMutation.mutate(vizo.id)}
                      className={`flex flex-col items-center gap-1 transition-colors group ${
                        userLikes.has(vizo.id) ? 'text-red-500' : 'text-white hover:text-primary'
                      }`}
                      data-testid={`button-like-${vizo.id}`}
                    >
                      <div className={`w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border group-hover:shadow-[0_0_15px_rgba(0,212,255,0.3)] ${
                        userLikes.has(vizo.id) 
                          ? 'border-red-500/50 bg-red-500/20' 
                          : 'border-primary/20 group-hover:border-primary/50'
                      }`}>
                        <Heart className={`h-6 w-6 ${userLikes.has(vizo.id) ? 'fill-current' : ''}`} />
                      </div>
                      <span className="text-xs font-medium font-mono">{vizo.likeCount}</span>
                    </button>
                    
                    {/* Share Button */}
                    <button 
                      onClick={async () => {
                        const url = window.location.origin + `/vizo/${vizo.id}`;
                        if (navigator.share) {
                          try {
                            await navigator.share({
                              title: vizo.title,
                              text: vizo.description || vizo.title,
                              url: url,
                            });
                          } catch (err) {
                            // User cancelled share
                          }
                        } else {
                          // Fallback: copy to clipboard
                          navigator.clipboard.writeText(url);
                          toast({
                            title: "Link copied!",
                            description: "Share link copied to clipboard.",
                          });
                        }
                      }}
                      className="flex flex-col items-center gap-1 text-white hover:text-primary transition-colors group"
                      data-testid={`button-share-${vizo.id}`}
                    >
                      <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-primary/20 group-hover:border-primary/50 group-hover:shadow-[0_0_15px_rgba(0,212,255,0.3)]">
                        <Share2 className="h-6 w-6" />
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Comments Sidebar - Desktop */}
          <div className="hidden lg:flex lg:flex-[0_0_35%] h-screen flex-col bg-gradient-to-br from-[#1a1a24] to-[#121218] border-l border-primary/20">
            {/* Sidebar Header */}
            <div className="p-6 border-b border-primary/20">
              <h2 className="text-xl font-semibold text-foreground mb-1">Comments</h2>
              <p className="text-sm text-muted-foreground line-clamp-1">{currentVizo?.title || "No video selected"}</p>
            </div>

            {/* Comments List */}
            <ScrollArea className="flex-1 px-6 py-4">
              <div className="space-y-4">
                {comments.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">No comments yet.</p>
                    <p className="text-xs mt-1">Be the first to comment!</p>
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3 p-3 rounded-lg bg-black/20 border border-primary/10 hover-elevate">
                      <div className="flex-shrink-0">
                        {comment.userAvatar ? (
                          <img 
                            src={comment.userAvatar} 
                            alt={comment.userName}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                            <span className="text-primary font-semibold">
                              {comment.userName.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-foreground text-sm">{comment.userName}</span>
                          <span className="text-xs text-muted-foreground">
                            {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString() : ''}
                          </span>
                        </div>
                        <p className="text-sm text-foreground/90">{comment.text}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>

            {/* Add Comment Form */}
            <div className="p-6 border-t border-primary/20">
              <div className="flex gap-2">
                <Input
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && commentText.trim() && currentVizo) {
                      commentMutation.mutate({
                        vizoId: currentVizo.id,
                        text: commentText.trim(),
                      });
                    }
                  }}
                  className="flex-1 bg-black/40 border-primary/20"
                  data-testid="input-comment"
                />
                <Button
                  onClick={() => {
                    if (currentVizo && commentText.trim()) {
                      commentMutation.mutate({
                        vizoId: currentVizo.id,
                        text: commentText.trim(),
                      });
                    }
                  }}
                  disabled={!commentText.trim() || commentMutation.isPending || !currentVizo}
                  className="bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-600"
                  data-testid="button-post-comment"
                >
                  {commentMutation.isPending ? "..." : "Post"}
                </Button>
              </div>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="fixed top-1/2 lg:right-[calc(35%+2rem)] right-8 -translate-y-1/2 flex flex-col gap-4 z-40">
            <Button
              size="icon"
              variant="outline"
              onClick={() => navigateVizo("up")}
              disabled={currentIndex === 0}
              className="h-12 w-12 rounded-full bg-black/60 backdrop-blur-sm border-primary/30 hover:bg-black/80 hover:border-primary hover:shadow-[0_0_15px_rgba(0,212,255,0.4)] disabled:opacity-30"
            >
              <ChevronUp className="h-6 w-6" />
            </Button>
            <Button
              size="icon"
              variant="outline"
              onClick={() => navigateVizo("down")}
              disabled={currentIndex === userVizos.length - 1}
              className="h-12 w-12 rounded-full bg-black/60 backdrop-blur-sm border-primary/30 hover:bg-black/80 hover:border-primary hover:shadow-[0_0_15px_rgba(0,212,255,0.4)] disabled:opacity-30"
            >
              <ChevronDown className="h-6 w-6" />
            </Button>
          </div>

          {/* Mute Toggle */}
          <Button
            size="icon"
            onClick={toggleMute}
            className="fixed top-4 left-4 h-12 w-12 rounded-full bg-black/60 backdrop-blur-sm border border-primary/30 hover:bg-black/80 hover:border-primary hover:shadow-[0_0_15px_rgba(0,212,255,0.4)] z-40"
            data-testid="button-toggle-mute"
          >
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </Button>

          {/* Scroll Indicator */}
          <div className="fixed bottom-8 left-8 lg:left-1/3 flex gap-2 z-40">
            {userVizos.map((_, index) => (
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

          {/* Mobile Comments Button - Only on mobile */}
          <Button
            size="icon"
            onClick={() => setMobileCommentsOpen(true)}
            className="lg:hidden fixed bottom-24 right-4 h-14 w-14 rounded-full bg-black/60 backdrop-blur-sm border border-primary/30 hover:bg-black/80 hover:border-primary hover:shadow-[0_0_15px_rgba(0,212,255,0.4)] z-40"
            data-testid="button-mobile-comments"
          >
            <MessageCircle className="h-6 w-6" />
          </Button>
        </>
      )}

      {/* Mobile Comments Dialog */}
      <Dialog open={mobileCommentsOpen} onOpenChange={setMobileCommentsOpen}>
        <DialogContent className="sm:max-w-[500px] bg-gradient-to-br from-[#1a1a24] to-[#121218] border-primary/20">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-foreground">
              Comments
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {currentVizo?.title}
            </DialogDescription>
          </DialogHeader>

          {/* Comments List */}
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-4">
              {comments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No comments yet.</p>
                  <p className="text-xs mt-1">Be the first to comment!</p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3 p-3 rounded-lg bg-black/20 border border-primary/10">
                    <div className="flex-shrink-0">
                      {comment.userAvatar ? (
                        <img 
                          src={comment.userAvatar} 
                          alt={comment.userName}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                          <span className="text-primary font-semibold">
                            {comment.userName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-foreground text-sm">{comment.userName}</span>
                        <span className="text-xs text-muted-foreground">
                          {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString() : ''}
                        </span>
                      </div>
                      <p className="text-sm text-foreground/90">{comment.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>

          {/* Add Comment Form */}
          <div className="flex gap-2 pt-4 border-t border-primary/10">
            <Input
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && commentText.trim() && currentVizo) {
                  commentMutation.mutate({
                    vizoId: currentVizo.id,
                    text: commentText.trim(),
                  });
                }
              }}
              className="flex-1 bg-black/40 border-primary/20"
              data-testid="input-comment-mobile"
            />
            <Button
              onClick={() => {
                if (currentVizo && commentText.trim()) {
                  commentMutation.mutate({
                    vizoId: currentVizo.id,
                    text: commentText.trim(),
                  });
                }
              }}
              disabled={!commentText.trim() || commentMutation.isPending}
              className="bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-600"
              data-testid="button-post-comment-mobile"
            >
              {commentMutation.isPending ? "..." : "Post"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
