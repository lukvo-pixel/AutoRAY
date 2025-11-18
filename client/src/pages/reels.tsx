import { useEffect, useRef, useState, useCallback } from "react";
import { ChevronUp, ChevronDown, Volume2, VolumeX, Plus, Music, Heart, MessageCircle, Share2, Upload, X, Search, Play, Pause, ExternalLink } from "lucide-react";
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
  const [musicSource, setMusicSource] = useState<"popular" | "spotify">("popular");
  const [spotifyQuery, setSpotifyQuery] = useState("");
  const [selectedSpotifyTrack, setSelectedSpotifyTrack] = useState<SpotifyTrack | null>(null);
  const [playingPreview, setPlayingPreview] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const reelsContainerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user reels
  const { data: userReels = [], isLoading, refetch } = useQuery<UserReel[]>({
    queryKey: ["/api/reels"],
  });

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
      
      const response = await fetch("/api/reels/upload", {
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

  const createReelMutation = useMutation({
    mutationFn: async (reelData: { 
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
      const response = await fetch("/api/reels", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reelData),
      });
      if (!response.ok) throw new Error("Failed to create reel");
      return response.json();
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

    let reelData: any = {
      mediaUrl: uploadedMediaUrl,
      mediaType,
      title: mediaTitle.trim(),
      description: mediaDescription.trim() || undefined,
      isPublic: 1,
    };

    if (musicSource === 'spotify' && selectedSpotifyTrack) {
      // Use Spotify track data
      reelData = {
        ...reelData,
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
        reelData.musicTrack = selectedTrack.track;
        reelData.musicArtist = selectedTrack.artist;
      }
    }
    
    createReelMutation.mutate(reelData);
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
    <div className="relative h-screen w-full bg-black overflow-hidden">
      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogTrigger asChild>
          <Button
            size="icon"
            className="fixed top-4 right-4 z-50 h-14 w-14 glow-primary"
            data-testid="button-create-reel"
          >
            <Plus className="h-8 w-8" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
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
                          const response = await fetch("/api/reels/upload", {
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
              disabled={createReelMutation.isPending}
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
                createReelMutation.isPending
              }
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
                    {(reel.musicTrack || reel.spotifyTrackName) && (
                      <div className="flex items-center gap-2 text-sm bg-purple-500/20 backdrop-blur-sm px-3 py-2 rounded-full w-fit border border-purple-400/30">
                        {reel.spotifyAlbumArt && (
                          <img
                            src={reel.spotifyAlbumArt}
                            alt={reel.spotifyTrackName || reel.musicTrack || "Track"}
                            className="w-6 h-6 rounded object-cover"
                          />
                        )}
                        <Music className="h-4 w-4 text-purple-400" />
                        <span className="font-medium text-purple-200">
                          {reel.spotifyTrackName || reel.musicTrack}
                        </span>
                        {(reel.spotifyArtistNames?.length ? reel.spotifyArtistNames.join(", ") : reel.musicArtist) && (
                          <span className="text-purple-300/70">
                            • {reel.spotifyArtistNames?.length ? reel.spotifyArtistNames.join(", ") : reel.musicArtist}
                          </span>
                        )}
                        {reel.spotifyExternalUrl && (
                          <a
                            href={reel.spotifyExternalUrl}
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
