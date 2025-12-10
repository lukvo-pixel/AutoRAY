import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { Heart, MessageCircle, Send, MoreHorizontal, Volume2, VolumeX, Volume1, Plus, Music, Upload, X, Search, Play, Pause, ExternalLink, ChevronDown, Smile, Gift, ChevronRight, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useCommentsContext } from "@/contexts/comments-context";
import { VizoUploadModal } from "@/components/vizo-upload-modal";
import { BuildViewerModal } from "@/components/build-viewer-modal";
import { VizoClipInfo } from "@/components/vizo-clip-info";
import { VizoSaveButton } from "@/components/vizo-save-button";
import { VizoAIAssistModal } from "@/components/vizo-ai-assist-modal";
import VizoProfileModal from "@/components/vizo/VizoProfileModal";
import { CarInfoFolderTab } from "@/components/car-info-folder-tab";
import { CarListingDrawer } from "@/components/car-listing-drawer";
import { useLocation } from "wouter";
import type { UserVizo as BaseUserVizo, ClipMod, Vehicle, CarListing } from "@shared/schema";

// Extend UserVizo with aggregated fields from backend LEFT JOINs
type UserVizo = BaseUserVizo & { 
  commentCount: number;
  userName: string;
  userProfileImage: string | null;
  userWorkEmail?: string | null;
  userInstagram?: string | null;
  userTwitter?: string | null;
};
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Slider } from "@/components/ui/slider";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { useVideoPreloader } from "@/hooks/useVideoPreloader";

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

const REACTION_EMOJIS = ["😂", "🔥", "❤️", "👍", "😮", "😍", "🎉", "😢"];

export default function Vizo() {
  const { commentsDrawerOpen, setCommentsDrawerOpen } = useCommentsContext();
  const [location, navigate] = useLocation();
  const systemRefsRef = useRef<Map<string, HTMLElement>>(new Map());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reelMuteState, setReelMuteState] = useState<Map<string, { mediaType: 'video' | 'photo'; muted: boolean }>>(new Map());
  const [volumeLevels, setVolumeLevels] = useState<Map<string, number>>(new Map()); // 0 = muted, 0.3 = low, 1.0 = high
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [buildViewerOpen, setBuildViewerOpen] = useState(false);
  const [selectedBuildMods, setSelectedBuildMods] = useState<ClipMod[]>([]);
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
  const [replyingToCommentId, setReplyingToCommentId] = useState<string | null>(null);
  const [userLikes, setUserLikes] = useState<Set<string>>(new Set());
  const [userCommentLikes, setUserCommentLikes] = useState<Set<string>>(new Set());
  const [vizoMode, setVizoMode] = useState<"vizo" | "live">("vizo");
  const [showManualCopyDialog, setShowManualCopyDialog] = useState(false);
  const [manualCopyUrl, setManualCopyUrl] = useState("");
  const [showProfileDialog, setShowProfileDialog] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<{ name: string; image: string | null; userId: string; workEmail?: string; instagram?: string; twitter?: string } | null>(null);
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  
  // Video enhancement state
  const [showEnhancements, setShowEnhancements] = useState(false);
  const [aiEnhancing, setAiEnhancing] = useState(false);
  const [videoQuality, setVideoQuality] = useState<"high" | "medium" | "low">("high");
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [saturation, setSaturation] = useState(0);
  const [sharpness, setSharpness] = useState(50);
  const [qualityScore, setQualityScore] = useState<number | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [playOverlayVizoId, setPlayOverlayVizoId] = useState<string | null>(null);
  const [videoPlayStates, setVideoPlayStates] = useState<Map<string, boolean>>(new Map());
  const [showVolumeButttonByVizoId, setShowVolumeButtonByVizoId] = useState<Set<string>>(new Set());
  const [aiAssistOpen, setAiAssistOpen] = useState(false);
  const [followedReelIds, setFollowedReelIds] = useState<Set<string>>(new Set());
  const [showVehicleInfoByVizoId, setShowVehicleInfoByVizoId] = useState<Set<string>>(new Set());
  const [carListingsByVizo, setCarListingsByVizo] = useState<Map<string, CarListing | null>>(new Map());
  const [bufferingVizoIds, setBufferingVizoIds] = useState<Set<string>>(new Set());
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [isListingDrawerOpen, setIsListingDrawerOpen] = useState(false);
  const [showCarListingPanel, setShowCarListingPanel] = useState(false);
  const [videoReadyStates, setVideoReadyStates] = useState<Set<string>>(new Set()); // Track which videos are ready to play
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const vizoAudioRef = useRef<HTMLAudioElement | null>(null);
  const activePhotoIdRef = useRef<string | null>(null); // Track which photo's audio is playing
  const activeVizoIdRef = useRef<string | null>(null); // Track currently active vizo for retry validation
  const audioUnlocked = useRef(true); // Audio unlocked by default for auto-play
  const audioUnlockAttempted = useRef(true); // Skip unlock listeners - audio plays immediately
  const pendingActivationListeners = useRef<Map<string, () => void>>(new Map()); // Track loadeddata listeners
  const currentIndexRef = useRef(0); // Track current index for unlock handler
  const viewedVizosRef = useRef<Set<string>>(new Set()); // Track which vizos have been counted as viewed
  const globalVolumePreference = useRef<number>(0.3); // Track global audio preference: 0 = muted, 0.3 = low, 1.0 = high (DEFAULT: LOW VOLUME)
  const vizosContainerRef = useRef<HTMLDivElement>(null);
  const backgroundCanvasRef = useRef<HTMLCanvasElement>(null);
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());
  const playCountRef = useRef<Map<string, number>>(new Map()); // Track play count per reel
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Auto-scroll to system in Knowledge Grid when query param present
  useEffect(() => {
    const params = new URLSearchParams(location.split('?')[1] || '');
    const systemId = params.get('system');
    
    if (systemId && systemRefsRef.current.has(systemId)) {
      const element = systemRefsRef.current.get(systemId);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          });
        }, 100);
      }
    }
  }, [location]);

  // Fetch user vizos - use cached data for instant loading
  const { data: userVizos = [], isLoading, refetch } = useQuery<UserVizo[]>({
    queryKey: ["/api/vizos"],
    queryFn: () => fetch("/api/vizos", { credentials: "include" }).then(r => r.json()),
    initialData: () => queryClient.getQueryData<UserVizo[]>(["/api/vizos"]) || [],
    staleTime: 1000 * 30, // 30 seconds
    refetchInterval: 5000,
  });

  // Fetch user's vehicles for Vizo upload modal
  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  // Fetch user likes
  const { data: likedVizoIds = [] } = useQuery<string[]>({
    queryKey: ["/api/vizos/likes"],
    staleTime: 30000,
  });

  // Fetch following list to check if following vizo authors
  const { data: followingList = [] } = useQuery<Array<{ id: string }>>({
    queryKey: ["/api/follows/following"],
    enabled: !!user?.id,
    staleTime: 30000,
  });

  // Create a Set of followed user IDs for quick lookup
  const followedUserIds = useMemo(() => {
    return new Set(followingList.map(f => f.id));
  }, [followingList]);

  // Preload next videos in background for instant playback
  const preloadableItems = useMemo(() => 
    userVizos.map(v => ({
      id: v.id,
      mediaUrl: v.mediaUrl,
      mediaType: v.mediaType as 'video' | 'photo',
      thumbnailUrl: v.thumbnailUrl
    })),
    [userVizos]
  );
  
  useVideoPreloader({
    items: preloadableItems,
    currentIndex,
    preloadCount: 15
  });

  // Virtualized rendering - only render visible reels for performance
  // Use a Set for O(1) visibility lookup
  const visibleIndicesSet = useMemo(() => {
    const indices = new Set<number>();
    // Always render first 3 reels to ensure second reel loads, plus ahead
    for (let i = Math.max(0, currentIndex - 1); i <= Math.min(userVizos.length - 1, currentIndex + 4); i++) {
      indices.add(i);
    }
    // Always include first 3 reels
    for (let i = 0; i < Math.min(3, userVizos.length); i++) {
      indices.add(i);
    }
    return indices;
  }, [userVizos.length, currentIndex]);

  // Update userLikes when likedVizoIds changes
  useEffect(() => {
    setUserLikes(new Set(likedVizoIds));
  }, [likedVizoIds]);

  // Update currentIndexRef when currentIndex changes
  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  // Pause all non-current videos - ensure only one reel plays at a time
  useEffect(() => {
    videoRefs.current.forEach((video, vizoId) => {
      const vizoIndex = userVizos.findIndex(v => v.id === vizoId);
      if (vizoIndex !== currentIndex && !video.paused) {
        video.pause();
      }
    });
  }, [currentIndex, userVizos]);

  // Auto-play first reel with sound on page load
  useEffect(() => {
    if (userVizos.length > 0 && initializedRef.current) {
      console.log('[Vizo] Auto-playing first reel with sound');
      activateClip(0);
      toast({
        title: "Sound On",
        description: "Tap the volume button to adjust",
        duration: 2000,
      });
    }
  }, [userVizos.length]);

  // Handle mobile keyboard visibility with visualViewport API
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;

    const handleViewportResize = () => {
      const viewport = window.visualViewport;
      if (!viewport) return;

      // Calculate keyboard height (difference between window and viewport)
      const keyboardHeight = window.innerHeight - viewport.height;
      setKeyboardOffset(keyboardHeight > 100 ? keyboardHeight : 0);
    };

    window.visualViewport.addEventListener('resize', handleViewportResize);
    window.visualViewport.addEventListener('scroll', handleViewportResize);

    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportResize);
        window.visualViewport.removeEventListener('scroll', handleViewportResize);
      }
    };
  }, []);

  // Initialize all reels muted by default (for autoplay to work in browsers)
  const initializedRef = useRef(false);
  useEffect(() => {
    if (userVizos.length > 0 && !initializedRef.current) {
      const initialState = new Map<string, { mediaType: 'video' | 'photo'; muted: boolean }>();
      const initialVolumes = new Map<string, number>();
      userVizos.forEach(vizo => {
        initialState.set(vizo.id, { mediaType: vizo.mediaType as 'video' | 'photo', muted: true });
        initialVolumes.set(vizo.id, 0); // Start all MUTED (required for autoplay)
      });
      setReelMuteState(initialState);
      setVolumeLevels(initialVolumes);
      setShowVolumeButtonByVizoId(new Set()); // Hide sound button by default
      initializedRef.current = true;
    } else if (userVizos.length > 0 && initializedRef.current) {
      // Add mute state for any new reels that appear after initial load
      setReelMuteState(prev => {
        const newState = new Map(prev);
        userVizos.forEach(vizo => {
          if (!prev.has(vizo.id)) {
            newState.set(vizo.id, { mediaType: vizo.mediaType as 'video' | 'photo', muted: true });
          }
        });
        return newState;
      });
      setVolumeLevels(prev => {
        const newVolumes = new Map(prev);
        userVizos.forEach(vizo => {
          if (!prev.has(vizo.id)) {
            newVolumes.set(vizo.id, 0); // New reels start MUTED (required for autoplay)
          }
        });
        return newVolumes;
      });
    }
  }, [userVizos]);

  // Cycle through volume levels: 0 (muted) -> 0.3 (low) -> 1.0 (high) -> 0 (muted)
  const toggleMute = (vizoId: string, mediaType: 'video' | 'photo') => {
    console.log('[Vizo] toggleMute called for:', vizoId, 'mediaType:', mediaType);
    
    // FIX 2: Remove active-only check - allow toggle on ANY reel
    // The sound button click should work on the current reel being viewed
    
    const currentVolume = volumeLevels.get(vizoId) ?? 0;
    let newVolume: number;
    
    // Cycle: 0 -> 0.3 -> 1.0 -> 0
    if (currentVolume === 0) {
      newVolume = 0.3;
      // Mark audio as unlocked on first unmute (allows future audio playback)
      audioUnlocked.current = true;
    } else if (currentVolume === 0.3) {
      newVolume = 1.0;
    } else {
      newVolume = 0;
    }
    
    // Update global volume preference so all future vizos use this setting
    globalVolumePreference.current = newVolume;
    console.log('[Vizo] Global volume preference updated to:', newVolume);
    
    const newMutedValue = newVolume === 0;
    
    setVolumeLevels(prev => {
      const newLevels = new Map(prev);
      newLevels.set(vizoId, newVolume);
      return newLevels;
    });
    
    setReelMuteState(prev => {
      const newState = new Map(prev);
      const current = newState.get(vizoId) || { mediaType, muted: true };
      newState.set(vizoId, { ...current, muted: newMutedValue });
      return newState;
    });

    // Fade out the volume button after click, will reappear on hover
    setShowVolumeButtonByVizoId(prev => {
      const newSet = new Set(prev);
      newSet.delete(vizoId); // Hide button
      return newSet;
    });
    setTimeout(() => {
      setShowVolumeButtonByVizoId(prev => new Set(prev).add(vizoId)); // Show on next interaction
    }, 1000);
    
    // Since we already validated this is the active vizo, immediately apply volume
    if (mediaType === 'video') {
      const videoElement = videoRefs.current.get(vizoId);
      if (videoElement) {
        videoElement.volume = newVolume;
        videoElement.muted = newMutedValue;
        // Don't restart playback - just adjust volume
      }
    } else {
      // For photos, adjust Spotify audio volume or start/stop it
      const activeVizo = userVizosRef.current[currentIndex];
      if (newMutedValue) {
        // Muting - stop audio
        if (vizoAudioRef.current) {
          vizoAudioRef.current.pause();
          vizoAudioRef.current = null;
          activePhotoIdRef.current = null;
        }
      } else {
        // Unmuting or changing volume
        if (vizoAudioRef.current && activePhotoIdRef.current === vizoId) {
          // Audio already playing for this photo - just adjust volume
          vizoAudioRef.current.volume = newVolume;
        } else if (activeVizo && activeVizo.spotifyPreviewUrl && activeVizo.id === vizoId) {
          // Audio not playing or different photo - start it (use activeVizo data)
          const audio = new Audio(activeVizo.spotifyPreviewUrl);
          audio.volume = newVolume;
          audio.loop = true;
          audio.play().catch(() => {});
          vizoAudioRef.current = audio;
          activePhotoIdRef.current = vizoId;
        }
      }
    }
  };

  // Use refs to avoid recreating activateClip on data changes
  const volumeLevelsRef = useRef(volumeLevels);
  const userVizosRef = useRef(userVizos);
  
  useEffect(() => {
    volumeLevelsRef.current = volumeLevels;
  }, [volumeLevels]);
  
  useEffect(() => {
    userVizosRef.current = userVizos;
  }, [userVizos]);

  // Centralized function to activate a clip and stop all others
  // Stable callback - doesn't recreate on userVizos or volumeLevels changes
  const activateClip = useCallback((newIndex: number) => {
    console.log('[Vizo] ===== activateClip called for index:', newIndex);
    const vizos = userVizosRef.current;
    
    if (newIndex < 0 || newIndex >= vizos.length) {
      console.log('[Vizo] Invalid index, returning');
      return;
    }
    
    const newVizo = vizos[newIndex];
    console.log('[Vizo] Activating vizo:', newVizo.id, 'mediaType:', newVizo.mediaType);
    
    // Update the currently active vizo ID for retry validation
    activeVizoIdRef.current = newVizo.id;
    
    // Track view if not already viewed
    if (!viewedVizosRef.current.has(newVizo.id)) {
      viewedVizosRef.current.add(newVizo.id);
      trackViewMutation.mutate(newVizo.id);
    }
    
    // CRITICAL: Clear pending listeners ONLY for videos that are NOT the newly activated one
    // This prevents stale listeners from restarting old videos while preserving the active clip's listener
    pendingActivationListeners.current.forEach((listener, vizoId) => {
      if (vizoId !== newVizo.id) {
        const videoEl = videoRefs.current.get(vizoId);
        if (videoEl) {
          videoEl.removeEventListener('loadeddata', listener);
        }
        pendingActivationListeners.current.delete(vizoId);
      }
    });
    
    // CRITICAL: Aggressively pause, mute, and reset ALL videos except the active one FIRST
    // This prevents any outstanding play() promises from resuming audio
    vizos.forEach((vizo) => {
      if (vizo.id !== newVizo.id && vizo.mediaType === 'video') {
        const videoElement = videoRefs.current.get(vizo.id);
        if (videoElement) {
          // Pause immediately to cancel any pending play() operations
          videoElement.pause();
          videoElement.currentTime = 0; // Reset to start
          // Force mute to prevent audio leakage
          videoElement.muted = true;
          videoElement.volume = 0;
        }
      }
    });
    
    // Apply global volume preference to the newly activated vizo
    const preferredVolume = globalVolumePreference.current;
    setVolumeLevels(prev => {
      const newLevels = new Map(prev);
      newLevels.set(newVizo.id, preferredVolume);
      return newLevels;
    });
    
    setReelMuteState(prev => {
      const newState = new Map(prev);
      const current = newState.get(newVizo.id) || { mediaType: newVizo.mediaType as 'video' | 'photo', muted: true };
      newState.set(newVizo.id, { ...current, muted: preferredVolume === 0 });
      return newState;
    });
    
    // CRITICAL: Always stop any existing Spotify audio before starting new audio
    // This prevents photo audio overlap
    if (vizoAudioRef.current) {
      vizoAudioRef.current.pause();
      vizoAudioRef.current.currentTime = 0;
      vizoAudioRef.current = null;
      activePhotoIdRef.current = null;
    }
    
    // Start or resume playback for the active clip
    if (newVizo.mediaType === 'video') {
      const videoElement = videoRefs.current.get(newVizo.id);
      
      if (videoElement) {
        // Apply the global volume preference to this video
        const volume = globalVolumePreference.current;
        
        // Apply volume immediately
        videoElement.volume = volume;
        videoElement.muted = volume === 0;
        
        if (videoElement.readyState >= 2) { // HAVE_CURRENT_DATA - ready to play
          // Play if paused
          console.log('[Vizo] Video ready, paused:', videoElement.paused, 'readyState:', videoElement.readyState);
          if (videoElement.paused) {
            console.log('[Vizo] Calling play() on video');
            const playPromise = videoElement.play();
            if (playPromise !== undefined) {
              playPromise
                .then(() => {
                  console.log('[Vizo] Play succeeded for video:', newVizo.id);
                  // Play succeeded - verify this is still the active clip
                  if (activeVizoIdRef.current !== newVizo.id) {
                    // We scrolled away - pause immediately
                    console.log('[Vizo] Scrolled away, pausing video');
                    videoElement.pause();
                    videoElement.muted = true;
                  }
                })
                .catch((error) => {
                  // Log ALL errors to see what's blocking playback
                  console.error('[Vizo] Play error:', error.name, error.message);
                  // On any error, ensure video is paused
                  videoElement.pause();
                });
            }
          } else {
            console.log('[Vizo] Video already playing');
          }
        } else {
          console.log('[Vizo] Video not ready yet, readyState:', videoElement.readyState);
          // Metadata not loaded yet - register one-time listener
          // CRITICAL: Remove any existing listener first to prevent stacking
          const existingListener = pendingActivationListeners.current.get(newVizo.id);
          if (existingListener) {
            videoElement.removeEventListener('loadeddata', existingListener);
            pendingActivationListeners.current.delete(newVizo.id);
          }
          
          const retryHandler = () => {
            // Only retry if this is STILL the currently active clip
            if (activeVizoIdRef.current === newVizo.id) {
              const vol = globalVolumePreference.current;
              videoElement.volume = vol;
              videoElement.muted = vol === 0;
              
              if (videoElement.paused) {
                const retryPromise = videoElement.play();
                if (retryPromise !== undefined) {
                  retryPromise
                    .then(() => {
                      // Verify still active after play succeeds
                      if (activeVizoIdRef.current !== newVizo.id) {
                        videoElement.pause();
                        videoElement.muted = true;
                      }
                    })
                    .catch((error) => {
                      if (error.name !== 'NotAllowedError') {
                        console.error('[Vizo] Retry play error:', error);
                      }
                      videoElement.pause();
                    });
                }
              }
            } else {
              // Not active anymore - ensure paused
              videoElement.pause();
              videoElement.muted = true;
            }
            
            // Clean up listener
            pendingActivationListeners.current.delete(newVizo.id);
          };
          
          videoElement.addEventListener('loadeddata', retryHandler, { once: true });
          pendingActivationListeners.current.set(newVizo.id, retryHandler);
        }
      }
    } else if (newVizo.mediaType === 'photo' && newVizo.spotifyPreviewUrl) {
      // Start Spotify audio for photos using global preference
      const volume = globalVolumePreference.current;
      
      if (volume > 0 && audioUnlocked.current) {
        // Create new audio object (we already cleared old one above)
        const audio = new Audio(newVizo.spotifyPreviewUrl);
        audio.volume = volume;
        audio.loop = true;
        
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              // Verify this is still the active photo
              if (activeVizoIdRef.current === newVizo.id) {
                vizoAudioRef.current = audio;
                activePhotoIdRef.current = newVizo.id;
              } else {
                // Scrolled away - stop audio
                audio.pause();
              }
            })
            .catch((error) => {
              console.log('[Vizo] Photo audio play blocked:', error.name);
              audio.pause();
            });
        }
      }
    }
  }, []); // No dependencies - completely stable

  // Derive current vizo from index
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
    likeCount: number;
    replies?: Array<{
      id: string;
      vizoId: string;
      userId: string;
      text: string;
      createdAt: Date | null;
      userName: string;
      userAvatar: string | null;
      likeCount: number;
    }>;
  }>>({
    queryKey: ["/api/vizos", currentVizo?.id, "comments"],
    enabled: !!currentVizo,
  });

  // Fetch user's liked comments for current vizo
  const { data: likedCommentIds = [] } = useQuery<string[]>({
    queryKey: ["/api/vizos", currentVizo?.id, "comments/liked"],
    enabled: !!currentVizo && !!user,
    staleTime: 30000,
  });

  // Update userCommentLikes when likedCommentIds changes
  useEffect(() => {
    setUserCommentLikes(new Set(likedCommentIds));
  }, [likedCommentIds]);

  // Like mutation with optimistic updates
  const likeMutation = useMutation({
    mutationFn: async (vizoId: string) => {
      const response = await apiRequest("POST", `/api/vizos/${vizoId}/like`);
      const data = await response.json();
      return data;
    },
    onMutate: async (vizoId) => {
      await queryClient.cancelQueries({ queryKey: ["/api/vizos"] });
      const previousVizos = queryClient.getQueryData<UserVizo[]>(["/api/vizos"]);
      const previousLikes = new Set(userLikes);
      
      const isLiked = userLikes.has(vizoId);
      const newLikes = new Set(userLikes);
      if (isLiked) {
        newLikes.delete(vizoId);
      } else {
        newLikes.add(vizoId);
      }
      setUserLikes(newLikes);

      queryClient.setQueryData<UserVizo[]>(["/api/vizos"], (old) => {
        if (!old) return old;
        return old.map(v => v.id === vizoId ? {
          ...v,
          likeCount: isLiked ? v.likeCount - 1 : v.likeCount + 1
        } : v);
      });

      return { previousVizos, previousLikes, vizoId };
    },
    onSuccess: (data, vizoId) => {
      // Just update the like count in place - don't re-fetch to avoid re-ordering issues
      queryClient.setQueryData<UserVizo[]>(["/api/vizos"], (old) => {
        if (!old) return old;
        return old.map(v => v.id === vizoId ? {
          ...v,
          likeCount: data.likeCount
        } : v);
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vizos/likes"] });
    },
    onError: (error, vizoId, context: any) => {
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
    mutationFn: async ({ vizoId, text, parentCommentId }: { vizoId: string; text: string; parentCommentId?: string }) => {
      const response = await apiRequest("POST", `/api/vizos/${vizoId}/comments`, { text, parentCommentId });
      const data = await response.json();
      return { ...data, vizoId };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/vizos", data.vizoId, "comments"] });
      setCommentText("");
      setReplyingToCommentId(null);
      toast({
        title: replyingToCommentId ? "Reply added!" : "Comment added!",
        description: replyingToCommentId ? "Your reply has been posted." : "Your comment has been posted.",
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

  // Comment like mutation with optimistic updates
  const commentLikeMutation = useMutation({
    mutationFn: async ({ vizoId, commentId }: { vizoId: string; commentId: string }) => {
      const response = await apiRequest("POST", `/api/vizos/${vizoId}/comments/${commentId}/like`);
      const data = await response.json();
      return data;
    },
    onMutate: async ({ commentId }) => {
      await queryClient.cancelQueries({ queryKey: ["/api/vizos", currentVizo?.id, "comments"] });
      const previousComments = queryClient.getQueryData(["/api/vizos", currentVizo?.id, "comments"]);
      const previousLikes = new Set(userCommentLikes);
      
      const isLiked = userCommentLikes.has(commentId);
      const newLikes = new Set(userCommentLikes);
      if (isLiked) {
        newLikes.delete(commentId);
      } else {
        newLikes.add(commentId);
      }
      setUserCommentLikes(newLikes);

      queryClient.setQueryData(["/api/vizos", currentVizo?.id, "comments"], (old: any) => {
        if (!old) return old;
        return old.map((c: any) => c.id === commentId ? {
          ...c,
          likeCount: isLiked ? c.likeCount - 1 : c.likeCount + 1
        } : c);
      });

      return { previousComments, previousLikes };
    },
    onSuccess: (data, { commentId }) => {
      queryClient.setQueryData(["/api/vizos", currentVizo?.id, "comments"], (old: any) => {
        if (!old) return old;
        return old.map((c: any) => c.id === commentId ? {
          ...c,
          likeCount: data.likeCount
        } : c);
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vizos", currentVizo?.id, "comments/liked"] });
    },
    onError: (error, variables, context) => {
      if (context?.previousComments) {
        queryClient.setQueryData(["/api/vizos", currentVizo?.id, "comments"], context.previousComments);
      }
      if (context?.previousLikes) {
        setUserCommentLikes(context.previousLikes);
      }
    },
  });

  // View tracking mutation (fire and forget - no UI feedback needed)
  const trackViewMutation = useMutation({
    mutationFn: async (vizoId: string) => {
      await apiRequest("POST", `/api/vizos/${vizoId}/view`);
    },
  });

  // Check if following
  const { data: followData } = useQuery<{ isFollowing: boolean }>({
    queryKey: ["/api/follows/is-following", selectedProfile?.userId],
    enabled: !!selectedProfile?.userId && selectedProfile.userId !== user?.id,
  });
  
  const isFollowing = followData?.isFollowing ?? false;

  // Send friend request mutation
  const sendFriendRequestMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest("POST", `/api/vizo/send-friend-request`, { targetUserId: userId });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Friend request sent!",
        description: "Your friend request has been sent via Vizo messages",
      });
    },
    onError: () => {
      toast({
        title: "Failed to send friend request",
        description: "Please try again later",
        variant: "destructive"
      });
    },
  });

  // Follow/unfollow mutation
  const followMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest("POST", `/api/users/${userId}/follow`, {});
      return response.json();
    },
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/follows/following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vizos"] });
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest("DELETE", `/api/users/${userId}/follow`, {});
      // Handle 204 No Content response (no body to parse)
      if (response.status === 204) {
        return null;
      }
      return response.json();
    },
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/follows/following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vizos"] });
    },
  });

  // Delete vizo mutation
  const deleteVizoMutation = useMutation({
    mutationFn: async (vizoId: string) => {
      const response = await apiRequest("DELETE", `/api/vizos/${vizoId}`, {});
      // Handle both JSON responses and 204 No Content
      const contentType = response.headers.get('content-type');
      if (response.status === 204 || !contentType?.includes('application/json')) {
        return { success: true };
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vizos"] });
      setShowDeleteDialog(false);
      toast({
        title: "Vizo Clip Deleted",
        description: "Your vizo clip has been deleted successfully",
      });
      // Navigate to first vizo or previous if possible
      if (currentIndex > 0) {
        setCurrentIndex(currentIndex - 1);
      } else {
        setCurrentIndex(0);
      }
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Could not delete the vizo. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Photo audio is now handled by activateClip - this cleanup ensures no conflicts
  useEffect(() => {
    return () => {
      if (vizoAudioRef.current) {
        vizoAudioRef.current.pause();
        vizoAudioRef.current = null;
      }
    };
  }, []);

  // Track previous index AND vizoId to detect both navigation and data reordering
  const prevIndexRef = useRef(-1);
  const prevVizoIdRef = useRef<string | null>(null);
  const initialActivationDone = useRef(false);
  const shownAudioHint = useRef(false);
  
  // Handle video playback when currentIndex or active vizoId changes
  useEffect(() => {
    console.log('[Vizo] Playback effect triggered, userVizos.length:', userVizos.length, 'currentIndex:', currentIndex);
    
    if (userVizos.length > 0 && currentIndex >= 0 && currentIndex < userVizos.length) {
      const currentVizoId = userVizos[currentIndex]?.id;
      const indexChanged = prevIndexRef.current !== currentIndex;
      const vizoIdChanged = prevVizoIdRef.current !== currentVizoId;
      const isFirstActivation = !initialActivationDone.current;
      
      console.log('[Vizo] Playback check:', {
        indexChanged,
        vizoIdChanged,
        isFirstActivation,
        prevIndex: prevIndexRef.current,
        currentIndex,
        prevVizoId: prevVizoIdRef.current,
        currentVizoId
      });
      
      // Activate if index changed OR if the video at this index is different (data reordering)
      if (indexChanged || vizoIdChanged) {
        console.log('[Vizo] Triggering activateClip for index:', currentIndex);
        activateClip(currentIndex);
        prevIndexRef.current = currentIndex;
        prevVizoIdRef.current = currentVizoId;
        
        // Audio hint is now shown via the unlockAudio function above
        shownAudioHint.current = true;
      } else {
        console.log('[Vizo] No playback trigger needed');
      }
    }
  }, [currentIndex, userVizos, activateClip, toast]);

  // IntersectionObserver to trigger video activation (NOT for state updates)
  useEffect(() => {
    if (userVizos.length === 0 || !vizosContainerRef.current) {
      return;
    }
    
    const options = {
      root: vizosContainerRef.current,
      threshold: [0.5],
      rootMargin: '0px',
    };

    const callback: IntersectionObserverCallback = (entries) => {
      // Find the most visible video without updating state
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          const vizoId = (entry.target as HTMLElement).dataset.vizoId;
          if (!vizoId) return;
          
          const newIndex = userVizos.findIndex(v => v.id === vizoId);
          if (newIndex !== -1 && newIndex !== currentIndexRef.current) {
            // Use ref to trigger activation WITHOUT state update
            currentIndexRef.current = newIndex;
            activateClip(newIndex);
          }
        }
      });
    };

    const observer = new IntersectionObserver(callback, options);

    // Observe all current vizo containers
    vizosContainerRef.current?.querySelectorAll('[data-vizo-id]').forEach((el) => {
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, [userVizos, activateClip]);

  // Spotify search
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

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setPlayingPreview(null);
    }
  }, [musicSource]);

  useEffect(() => {
    if (!uploadModalOpen && audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setPlayingPreview(null);
    }
  }, [uploadModalOpen]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleGetUploadParameters = async () => {
    try {
      setIsUploading(true);
      const response = await fetch("/api/vizos/upload", {
        method: "POST",
        credentials: "include",
      });
      
      if (!response.ok) {
        throw new Error(`Failed to get upload URL: ${response.status}`);
      }
      
      const data = await response.json();
      setIsUploading(false);
      return {
        method: "PUT" as const,
        url: data.uploadURL,
        fileURL: data.fileURL,
      };
    } catch (error) {
      setIsUploading(false);
      toast({
        title: "Upload Error",
        description: "Failed to initialize upload.",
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
        title: "Published!",
        description: "Your vizo is now live.",
      });
      refetch();
    },
    onError: (error) => {
      toast({
        title: "Publish Failed",
        description: error instanceof Error ? error.message : "Failed to publish",
        variant: "destructive",
      });
    },
  });

  const handlePublish = () => {
    if (!uploadedMediaUrl || !mediaTitle.trim()) {
      toast({
        title: "Missing Information",
        description: "Please upload media and add a title.",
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
      vizoData = {
        ...vizoData,
        spotifyTrackId: selectedSpotifyTrack.spotifyTrackId,
        spotifyTrackName: selectedSpotifyTrack.spotifyTrackName,
        spotifyArtistNames: selectedSpotifyTrack.spotifyArtistNames,
        spotifyPreviewUrl: selectedSpotifyTrack.spotifyPreviewUrl || undefined,
        spotifyExternalUrl: selectedSpotifyTrack.spotifyExternalUrl,
        spotifyAlbumArt: selectedSpotifyTrack.spotifyAlbumArt || undefined,
        musicTrack: selectedSpotifyTrack.spotifyTrackName,
        musicArtist: selectedSpotifyTrack.spotifyArtistNames.join(", "),
      };
    } else if (musicSource === 'popular') {
      const selectedTrack = POPULAR_TRACKS.find(t => t.id === selectedMusicTrack);
      if (selectedTrack && selectedTrack.track !== "No Music") {
        vizoData.musicTrack = selectedTrack.track;
        vizoData.musicArtist = selectedTrack.artist;
      }
    }
    
    createVizoMutation.mutate(vizoData);
  };

  const handleCancelUpload = () => {
    setUploadModalOpen(false);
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
    // Reset enhancement state
    setShowEnhancements(false);
    setVideoQuality("high");
    setBrightness(0);
    setContrast(0);
    setSaturation(0);
    setSharpness(50);
    setQualityScore(null);
    setAiEnhancing(false);
  };

  // AI-powered video enhancement analysis
  const analyzeVideoQuality = async () => {
    if (!uploadedMediaUrl || mediaType !== 'video') return;
    
    setAiEnhancing(true);
    try {
      const response = await apiRequest("POST", "/api/vizos/enhance-video", {
        videoFrameUrl: uploadedMediaUrl
      });
      
      if (!response.ok) {
        throw new Error("Failed to analyze video");
      }
      
      const data = await response.json();
      
      if (data.success && data.enhancements) {
        // Apply AI-suggested enhancements with fallbacks
        const newBrightness = typeof data.enhancements.brightness === 'number' ? data.enhancements.brightness : 0;
        const newContrast = typeof data.enhancements.contrast === 'number' ? data.enhancements.contrast : 0;
        const newSaturation = typeof data.enhancements.saturation === 'number' ? data.enhancements.saturation : 0;
        const newSharpness = typeof data.enhancements.sharpness === 'number' ? data.enhancements.sharpness : 50;
        const newQualityScore = typeof data.enhancements.qualityScore === 'number' ? data.enhancements.qualityScore : 70;
        
        setBrightness(newBrightness);
        setContrast(newContrast);
        setSaturation(newSaturation);
        setSharpness(newSharpness);
        setQualityScore(newQualityScore);
        
        // Open the enhancements panel to show the adjustments
        setShowEnhancements(true);
        
        toast({
          title: "✨ AI Analysis Complete",
          description: `Quality Score: ${newQualityScore}/100. Enhancements applied!`
        });
      } else {
        throw new Error("Invalid response from enhancement API");
      }
    } catch (error: any) {
      console.error("Video enhancement error:", error);
      toast({
        title: "Enhancement Failed",
        description: error.message || "Could not analyze video quality. Try manual adjustments.",
        variant: "destructive"
      });
    } finally {
      setAiEnhancing(false);
    }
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
      if (e.key === "Escape" && commentsDrawerOpen) {
        setCommentsDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [currentIndex, userVizos.length, commentsDrawerOpen]);

  // Close comments panel and vehicle info drawer when switching vizos
  useEffect(() => {
    setCommentsDrawerOpen(false);
    setShowVehicleInfoByVizoId(new Set());
  }, [currentIndex]);

  // Old cleanup useEffect removed - now handled by activateClip function

  // Cleanup all audio and video when exiting Vizo page
  useEffect(() => {
    return () => {
      // Stop all audio playback
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
      if (vizoAudioRef.current) {
        vizoAudioRef.current.pause();
        vizoAudioRef.current.currentTime = 0;
        vizoAudioRef.current = null;
      }
      // Stop all videos
      videoRefs.current.forEach(video => {
        video.pause();
        video.currentTime = 0;
      });
      videoRefs.current.clear();
    };
  }, []);

  // Handle video click to toggle play/pause
  const handleVideoClick = useCallback((vizoId: string) => {
    const videoElement = videoRefs.current.get(vizoId);
    if (videoElement) {
      const isPlaying = !videoElement.paused;
      
      if (isPlaying) {
        // Pause
        videoElement.pause();
        setVideoPlayStates(prev => new Map(prev).set(vizoId, false));
      } else {
        // Play and unmute
        videoElement.muted = false;
        setReelMuteState(prev => {
          const newState = new Map(prev);
          const current = newState.get(vizoId);
          if (current) {
            newState.set(vizoId, { ...current, muted: false });
          }
          return newState;
        });
        videoElement.play().catch(() => {});
        setVideoPlayStates(prev => new Map(prev).set(vizoId, true));
      }
      
      // Show overlay
      setPlayOverlayVizoId(vizoId);
      setTimeout(() => setPlayOverlayVizoId(null), 1500);
    }
  }, []);

  useEffect(() => {
    if (vizosContainerRef.current && userVizos.length > 0) {
      const container = vizosContainerRef.current;
      const targetScroll = currentIndex * window.innerHeight;
      container.scrollTo({ top: targetScroll, behavior: "smooth" });
    }
  }, [currentIndex]);

  // Animated gradient background effect
  useEffect(() => {
    const canvas = backgroundCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    let animationId: number;
    let frame = 0;
    
    const animate = () => {
      frame += 0.005;
      
      // Create animated gradient background - matching EvoSync dashboard colors
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      // from-[#06121E] to-[#0A1930] with subtle animation
      gradient.addColorStop(0, `hsla(220, 80%, 8%, 1)`);
      gradient.addColorStop(0.5, `hsla(200, 60%, 7%, 1)`);
      gradient.addColorStop(1, `hsla(210, 70%, 8%, 1)`);
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      
      animationId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => cancelAnimationFrame(animationId);
  }, []);

  const formatCount = (count: number) => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  const handleShare = async () => {
    if (!currentVizo) return;
    
    const shareUrl = window.location.href;
    
    // Try Web Share API first
    if (navigator.share) {
      try {
        await navigator.share({
          title: currentVizo.title,
          text: currentVizo.description || "",
          url: shareUrl,
        });
        return;
      } catch (error) {
        // User cancelled or share failed, continue to clipboard fallback
      }
    }
    
    // Try clipboard API
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast({
          title: "Link Copied",
          description: "Vizo link copied to clipboard",
        });
        return;
      } catch (error) {
        // Clipboard API failed
      }
    }
    
    // Manual fallback - create temporary input element
    const tempInput = document.createElement('input');
    tempInput.value = shareUrl;
    tempInput.style.position = 'fixed';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
      const copySuccess = document.execCommand('copy');
      if (copySuccess) {
        toast({
          title: "Link Copied",
          description: "Vizo link copied to clipboard",
        });
      } else {
        throw new Error("execCommand returned false");
      }
    } catch (error) {
      // All copy methods failed - show manual copy dialog
      setManualCopyUrl(shareUrl);
      setShowManualCopyDialog(true);
    }
    document.body.removeChild(tempInput);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="fixed inset-0 w-full h-full"
      style={{
        background: `linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 100%)`,
        zIndex: 0
      }}
    >
      {/* Animated Background Canvas - disabled to prevent conflicts with gradient */}
      {/* <canvas 
        ref={backgroundCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 0 }}
      /> */}

      {/* Top Navigation */}
      <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-4 pt-4">
        <div className="flex items-center gap-4">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setUploadModalOpen(true)}
            className="h-10 w-10 text-white backdrop-blur-xl bg-white/5 hover:bg-white/10 border border-white/10"
            data-testid="button-create-vizo"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>


        <div className="w-10" />
      </div>

      {/* Content Container - Vizo Feed */}
      <div
        ref={vizosContainerRef}
        className="absolute left-0 right-0 bottom-0 w-full overflow-y-scroll scrollbar-hide"
        style={{ 
          top: '64px',
          height: 'calc(100vh - 64px)',
          scrollBehavior: 'auto',
          scrollSnapType: 'y mandatory',
          scrollPaddingTop: 0,
          zIndex: 10,
          margin: 0,
          padding: 0,
          border: 'none',
          touchAction: 'auto',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {userVizos.length === 0 ? (
          <div className="h-screen flex items-center justify-center">
            <div className="text-center text-white space-y-4">
              <Plus className="h-16 w-16 mx-auto text-white/40" />
              <h2 className="text-2xl font-semibold">No Vizos Yet</h2>
              <p className="text-white/60">Create your first vizo to get started</p>
              <Button onClick={() => setUploadModalOpen(true)} data-testid="button-create-first-vizo">
                <Plus className="h-4 w-4 mr-2" />
                Create Vizo
              </Button>
            </div>
          </div>
        ) : (
          userVizos.map((vizo, index) => {
            // Virtualization: Only render full content for visible reels (O(1) lookup)
            const isVisible = visibleIndicesSet.has(index);
            
            return (
            <div
              key={vizo.id}
              data-vizo-id={vizo.id}
              className="relative w-full flex items-center justify-center"
              style={{
                height: '100vh',
                width: '100%',
                scrollSnapAlign: 'start',
                scrollSnapStop: 'always',
                flexShrink: 0,
                margin: 0,
                padding: 0,
                border: 'none',
                display: 'flex'
              }}
            >
              {/* Placeholder for non-visible reels - lightweight for performance */}
              {!isVisible ? (
                <div 
                  className="w-full h-full flex items-center justify-center bg-black"
                  style={{
                    backgroundImage: vizo.thumbnailUrl 
                      ? `url(${vizo.thumbnailUrl})`
                      : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                  }}
                >
                  <div className="absolute inset-0 backdrop-blur-xl bg-black/40" />
                </div>
              ) : (
              /* Flex wrapper for reel + sliding panel */
              <div className="flex relative h-full w-full">
                {/* Sliding Left Panel - Car Listing Details */}
                {vizo.listingId && (
                  <div 
                    className={`absolute left-0 top-0 h-full transition-transform duration-500 ease-in-out z-50 ${
                      showCarListingPanel ? 'translate-x-0' : '-translate-x-full'
                    }`}
                    style={{
                      width: '350px',
                      background: 'rgba(0, 0, 0, 0.4)',
                      backdropFilter: 'blur(20px)',
                      borderRight: '1px solid rgba(255, 255, 255, 0.12)',
                      boxShadow: '0 0 30px rgba(0, 0, 0, 0.5)',
                      overflowY: 'auto'
                    }}
                    data-testid={`car-listing-panel-${vizo.id}`}
                  >
                    {/* Close Button */}
                    <button
                      onClick={() => setShowCarListingPanel(false)}
                      className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all border border-white/20"
                      data-testid="button-close-car-panel"
                    >
                      <X className="h-4 w-4 text-white" />
                    </button>

                    {/* Panel Content - Car Details */}
                    {carListingsByVizo.get(vizo.id) ? (
                      (() => {
                        const listing = carListingsByVizo.get(vizo.id);
                        if (!listing) return null;
                        return (
                          <div className="p-6 space-y-6">
                            {/* Car Images */}
                            {listing.photos && listing.photos.length > 0 && (
                              <div className="space-y-2">
                                <h3 className="text-white font-semibold text-sm">Photos</h3>
                                <div className="flex gap-2 overflow-x-auto pb-2">
                                  {listing.photos.map((photo, idx) => (
                                    <img
                                      key={idx}
                                      src={photo}
                                      alt={`Car ${idx}`}
                                      className="h-20 w-20 rounded-lg object-cover flex-shrink-0 border border-white/20"
                                    />
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Title */}
                            {listing.title && (
                              <div>
                                <h2 className="text-white font-bold text-lg" data-testid={`text-listing-title-${vizo.id}`}>
                                  {listing.title}
                                </h2>
                              </div>
                            )}

                            {/* Price */}
                            {listing.price && (
                              <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                                <p className="text-white/70 text-xs mb-1">Price</p>
                                <p className="text-cyan-400 font-bold text-lg" data-testid={`text-listing-price-${vizo.id}`}>
                                  ${listing.price.toLocaleString()}
                                </p>
                              </div>
                            )}

                            {/* Details Grid */}
                            <div className="grid grid-cols-2 gap-3">
                              {listing.year && (
                                <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                                  <p className="text-white/70 text-xs mb-1">Year</p>
                                  <p className="text-white font-semibold" data-testid={`text-listing-year-${vizo.id}`}>
                                    {listing.year}
                                  </p>
                                </div>
                              )}
                              {listing.mileage && (
                                <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                                  <p className="text-white/70 text-xs mb-1">Mileage</p>
                                  <p className="text-white font-semibold" data-testid={`text-listing-mileage-${vizo.id}`}>
                                    {listing.mileage.toLocaleString()} mi
                                  </p>
                                </div>
                              )}
                              {listing.condition && (
                                <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                                  <p className="text-white/70 text-xs mb-1">Condition</p>
                                  <Badge variant="outline" className="text-white/80">
                                    {listing.condition}
                                  </Badge>
                                </div>
                              )}
                              {listing.transmission && (
                                <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                                  <p className="text-white/70 text-xs mb-1">Transmission</p>
                                  <p className="text-white font-semibold" data-testid={`text-listing-transmission-${vizo.id}`}>
                                    {listing.transmission}
                                  </p>
                                </div>
                              )}
                            </div>

                            {/* Location */}
                            {listing.location && (
                              <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                                <p className="text-white/70 text-xs mb-1">Location</p>
                                <p className="text-white text-sm" data-testid={`text-listing-location-${vizo.id}`}>
                                  {listing.location}
                                </p>
                              </div>
                            )}

                            {/* Description */}
                            {listing.description && (
                              <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                                <p className="text-white/70 text-xs mb-2">Description</p>
                                <p className="text-white/90 text-sm leading-relaxed" data-testid={`text-listing-description-${vizo.id}`}>
                                  {listing.description}
                                </p>
                              </div>
                            )}

                            {/* Negotiable Badge */}
                            {listing.negotiable && (
                              <Badge className="w-full justify-center bg-green-500/20 text-green-300 border-green-500/40">
                                Price Negotiable
                              </Badge>
                            )}

                            {/* View Full Listing Button */}
                            <Button 
                              onClick={() => {
                                setSelectedListingId(vizo.listingId);
                                setIsListingDrawerOpen(true);
                              }}
                              className="w-full bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40"
                              data-testid={`button-view-listing-${vizo.id}`}
                            >
                              View Full Listing
                            </Button>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="p-6 text-center text-white/60">
                        <p>Loading car details...</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Reel Container - Shifts right when panel opens */}
                <div 
                  className={`relative flex items-center justify-center flex-1 transition-all duration-500 ease-in-out ${
                    showCarListingPanel ? '' : ''
                  }`}
                  style={{
                    marginLeft: showCarListingPanel ? '350px' : '0'
                  }}
                >
              {/* TikTok-Style Vertical Reel Container - Responsive size for all devices */}
              <div 
                className="relative flex items-center justify-center w-full h-full px-4"
              >
                <div 
                  className="relative w-full max-w-[600px]"
                  style={{
                    aspectRatio: '9/16',
                    maxHeight: '97vh'
                  }}
                >
                  {/* Main Glass Card Frame - Premium Glassmorphic */}
                  <div className="relative w-full h-full rounded-3xl overflow-hidden backdrop-blur-xl bg-white/5 border border-white/10 shadow-2xl">
                      {/* Top-Center Clear Glass Button - Apple Vision Pro Style */}
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30">
                      <button
                        onClick={() => navigate('/vizo/live')}
                        className="px-4 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white/70 text-sm hover:bg-white/15 hover:text-white transition-all"
                        data-testid="button-vizo-mode-switch"
                      >
                        Vizo | Live
                      </button>
                    </div>

                    {/* Media - Full Bleed with object-fit: cover (TikTok-style) */}
                    {vizo.mediaType === "video" ? (
                      <>
                        {/* Blurred preview placeholder - shows ONLY while video loads, then hides completely */}
                        {!videoReadyStates.has(vizo.id) && vizo.thumbnailUrl && (
                          <div 
                            className="absolute inset-0 z-10 transition-opacity duration-300 opacity-100"
                            style={{
                              backgroundImage: `url(${vizo.thumbnailUrl})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                              filter: 'blur(20px)',
                              transform: 'scale(1.1)',
                              pointerEvents: 'none'
                            }}
                          />
                        )}
                        <video
                          ref={(el) => {
                            if (el) {
                              videoRefs.current.set(vizo.id, el);
                              // Safari iOS compatibility - set playsinline attribute
                              el.setAttribute('playsinline', 'true');
                              el.setAttribute('webkit-playsinline', 'true');
                              console.log('[Vizo] Video element registered:', vizo.id, 'index:', index);
                              
                              // CRITICAL: Trigger playback for the first video immediately after ref registers
                              if (index === 0 && !initialActivationDone.current) {
                                console.log('[Vizo] First video registered, triggering initial playback');
                                // Use minimal delay to ensure the ref is fully registered
                                setTimeout(() => {
                                  console.log('[Vizo] Executing delayed activateClip for first video');
                                  activateClip(0);
                                  initialActivationDone.current = true;
                                }, 50);
                              }
                            }
                          }}
                          poster={vizo.thumbnailUrl || undefined}
                          src={vizo.mediaUrl}
                          className="relative w-full h-full cursor-pointer bg-black"
                          style={{ 
                            objectFit: 'cover',
                            visibility: 'visible',
                            opacity: 1
                          }}
                          muted={volumeLevels.get(vizo.id) === 0}
                          loop
                          playsInline
                          preload="auto"
                          autoPlay={index === currentIndex}
                          onClick={() => handleVideoClick(vizo.id)}
                          onCanPlay={() => {
                            // Mark video as ready when it can play - blur overlay will fade away
                            setVideoReadyStates(prev => new Set(prev).add(vizo.id));
                            setBufferingVizoIds(prev => {
                              const newSet = new Set(prev);
                              newSet.delete(vizo.id);
                              return newSet;
                            });
                          }}
                          onLoadedMetadata={() => {
                            // Ensure video is in ready state when metadata loads
                            setVideoReadyStates(prev => new Set(prev).add(vizo.id));
                          }}
                          onWaiting={() => {
                            // Show loading spinner when video is buffering
                            setBufferingVizoIds(prev => new Set(prev).add(vizo.id));
                          }}
                          onPlaying={() => {
                            // Hide loading spinner when video starts playing
                            setBufferingVizoIds(prev => {
                              const newSet = new Set(prev);
                              newSet.delete(vizo.id);
                              return newSet;
                            });
                          }}
                          onEnded={() => {
                            // FIX 3: Track play count and auto-scroll after 2 loops
                            const currentCount = playCountRef.current.get(vizo.id) || 0;
                            const newCount = currentCount + 1;
                            playCountRef.current.set(vizo.id, newCount);
                            
                            if (newCount >= 2 && currentIndex < userVizos.length - 1) {
                              // Auto-scroll to next reel
                              setCurrentIndex(currentIndex + 1);
                              playCountRef.current.delete(vizo.id); // Reset count
                            }
                          }}
                          data-testid={`video-vizo-${vizo.id}`}
                        />
                      </>
                    ) : (
                      <img
                        src={vizo.mediaUrl}
                        alt={vizo.title}
                        className="relative w-full h-full bg-black"
                        style={{ 
                          objectFit: 'cover'
                        }}
                        loading="eager"
                        data-testid={`image-vizo-${vizo.id}`}
                      />
                    )}
                    
                    {/* Loading Spinner - shows during buffering */}
                    {bufferingVizoIds.has(vizo.id) && vizo.mediaType === 'video' && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
                        <div className="bg-black/40 backdrop-blur-md rounded-full p-4 shadow-2xl">
                          <div className="w-10 h-10 border-3 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
                        </div>
                      </div>
                    )}

                    {/* Play/Pause Overlay Icon */}
                    {playOverlayVizoId === vizo.id && vizo.mediaType === 'video' && !bufferingVizoIds.has(vizo.id) && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30 animate-in fade-in duration-200">
                        <div className="bg-black/40 backdrop-blur-md rounded-full p-4 shadow-2xl animate-out fade-out duration-500 delay-1000">
                          {videoPlayStates.get(vizo.id) ? (
                            <Play className="h-12 w-12 text-white fill-white drop-shadow-lg" />
                          ) : (
                            <Pause className="h-12 w-12 text-white fill-white drop-shadow-lg" />
                          )}
                        </div>
                      </div>
                    )}
                    
                    {/* Modern Transparent Volume Button - Bottom-Right Corner */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowVolumeButtonByVizoId(prev => new Set(prev).add(vizo.id)); // Show immediately on click
                        toggleMute(vizo.id, vizo.mediaType as 'video' | 'photo');
                      }}
                      onMouseEnter={() => {
                        setShowVolumeButtonByVizoId(prev => new Set(prev).add(vizo.id)); // Show on hover
                      }}
                      className={`group absolute bottom-6 right-6 flex items-center justify-center backdrop-blur-md bg-black/20 hover:bg-black/40 border border-white/10 hover:border-cyan-400/50 rounded-full transition-all duration-300 ease-out hover:shadow-[0_0_30px_rgba(0,229,255,0.6)] active:scale-95 ${
                        !showVolumeButttonByVizoId.has(vizo.id) ? 'opacity-0 pointer-events-none' : 'opacity-100'
                      }`}
                      style={{
                        zIndex: 50,
                        width: '48px',
                        height: '48px',
                      }}
                      data-testid={`button-volume-${vizo.id}`}
                    >
                      {(() => {
                        const volume = volumeLevels.get(vizo.id) ?? 0;
                        if (volume === 0) {
                          return <VolumeX className="h-5 w-5 text-white/80 group-hover:text-white transition-colors drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />;
                        } else if (volume === 0.3) {
                          return <Volume1 className="h-5 w-5 text-cyan-400/90 group-hover:text-cyan-400 transition-colors drop-shadow-[0_0_12px_rgba(0,229,255,0.8)]" />;
                        } else {
                          return <Volume2 className="h-5 w-5 text-cyan-400 group-hover:text-cyan-300 transition-colors drop-shadow-[0_0_16px_rgba(0,229,255,1)]" />;
                        }
                      })()}
                    </button>

                    {/* DARK-GLASS TAB - LEFT SIDE - CLICKABLE TO TOGGLE LISTING PANEL */}
                    {vizo.listingId && (
                      <div
                        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 hidden md:flex z-40"
                        style={{
                          width: '16px',
                          height: '110px',
                          background: 'rgba(0, 0, 0, 0.35)',
                          backdropFilter: 'blur(12px)',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          borderRadius: '20px',
                          boxShadow: '0 0 12px rgba(0, 0, 0, 0.5)',
                          transition: 'all 300ms ease-out',
                          cursor: 'pointer',
                        }}
                        onClick={() => setShowCarListingPanel(!showCarListingPanel)}
                        onMouseEnter={(e) => {
                          const el = e.currentTarget as HTMLElement;
                          el.style.transform = 'translateY(-50%) scale(1.05)';
                          el.style.boxShadow = `0 0 8px var(--accent-color, rgba(0, 229, 255, 0.6)), 0 0 12px rgba(0, 0, 0, 0.5)`;
                          el.style.background = 'rgba(0, 0, 0, 0.45)';
                        }}
                        onMouseLeave={(e) => {
                          const el = e.currentTarget as HTMLElement;
                          el.style.transform = 'translateY(-50%) scale(1)';
                          el.style.boxShadow = '0 0 12px rgba(0, 0, 0, 0.5)';
                          el.style.background = 'rgba(0, 0, 0, 0.35)';
                        }}
                        data-testid={`tab-dark-glass-${vizo.id}`}
                      />
                    )}

                    {/* DARK-GLASS TAB - MOBILE VERSION - CLICKABLE TO TOGGLE LISTING PANEL */}
                    {vizo.listingId && (
                      <div
                        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 md:hidden z-40"
                        style={{
                          width: '12px',
                          height: '80px',
                          background: 'rgba(0, 0, 0, 0.35)',
                          backdropFilter: 'blur(12px)',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          borderRadius: '20px',
                          boxShadow: '0 0 12px rgba(0, 0, 0, 0.5)',
                          transition: 'all 300ms ease-out',
                          cursor: 'pointer',
                        }}
                        onClick={() => setShowCarListingPanel(!showCarListingPanel)}
                        onMouseEnter={(e) => {
                          const el = e.currentTarget as HTMLElement;
                          el.style.transform = 'translateY(-50%) scale(1.05)';
                          el.style.boxShadow = `0 0 8px var(--accent-color, rgba(0, 229, 255, 0.6)), 0 0 12px rgba(0, 0, 0, 0.5)`;
                          el.style.background = 'rgba(0, 0, 0, 0.45)';
                        }}
                        onMouseLeave={(e) => {
                          const el = e.currentTarget as HTMLElement;
                          el.style.transform = 'translateY(-50%) scale(1)';
                          el.style.boxShadow = '0 0 12px rgba(0, 0, 0, 0.5)';
                          el.style.background = 'rgba(0, 0, 0, 0.35)';
                        }}
                        data-testid={`tab-dark-glass-mobile-${vizo.id}`}
                      />
                    )}

                    {/* CAR INFO FOLDER TAB */}
                    <CarInfoFolderTab userId={vizo.userId} />
                  </div>

                  {/* WHITE ROUNDED VERTICAL SIDE TAB - LEFT SIDE */}
                  <div
                    className="absolute top-1/2 hidden md:block z-30"
                    style={{
                      left: '-20px',
                      transform: 'translateY(-50%)',
                      width: '16px',
                      height: '120px',
                      backgroundColor: 'rgba(255, 255, 255, 0.5)',
                      borderRadius: '20px',
                      boxShadow: '0 4px 12px rgba(255, 255, 255, 0.15)',
                      transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.transform = 'translateY(-50%) translateX(4px)';
                      el.style.backgroundColor = 'rgba(255, 255, 255, 0.7)';
                      el.style.boxShadow = '0 6px 20px rgba(255, 255, 255, 0.25)';
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.transform = 'translateY(-50%)';
                      el.style.backgroundColor = 'rgba(255, 255, 255, 0.5)';
                      el.style.boxShadow = '0 4px 12px rgba(255, 255, 255, 0.15)';
                    }}
                    data-testid={`tab-white-accent-desktop-${vizo.id}`}
                  />

                  {/* WHITE ROUNDED VERTICAL SIDE TAB - MOBILE VERSION */}
                  <div
                    className="absolute top-1/2 md:hidden z-30"
                    style={{
                      left: '-16px',
                      transform: 'translateY(-50%)',
                      width: '10px',
                      height: '60px',
                      backgroundColor: 'rgba(255, 255, 255, 0.5)',
                      borderRadius: '20px',
                      boxShadow: '0 4px 12px rgba(255, 255, 255, 0.15)',
                      transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.transform = 'translateY(-50%) translateX(3px)';
                      el.style.backgroundColor = 'rgba(255, 255, 255, 0.7)';
                      el.style.boxShadow = '0 6px 20px rgba(255, 255, 255, 0.25)';
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.transform = 'translateY(-50%)';
                      el.style.backgroundColor = 'rgba(255, 255, 255, 0.5)';
                      el.style.boxShadow = '0 4px 12px rgba(255, 255, 255, 0.15)';
                    }}
                    data-testid={`tab-white-accent-mobile-${vizo.id}`}
                  />

                  {/* Profile + Username + Caption + Follow Button - Clean TikTok style bottom-left */}
                  <div className="absolute bottom-6 left-5 z-20 flex flex-col gap-2 max-w-[70%]">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedProfile({
                            name: vizo.userName,
                            image: vizo.userProfileImage,
                            userId: vizo.userId,
                            workEmail: vizo.userWorkEmail,
                            instagram: vizo.userInstagram,
                            twitter: vizo.userTwitter
                          });
                          setShowProfileDialog(true);
                        }}
                        className="flex-shrink-0 transition-transform hover:scale-110 active:scale-95"
                        data-testid={`button-profile-${vizo.id}`}
                      >
                        <img
                          src={vizo.userProfileImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=${vizo.userId}`}
                          alt={vizo.userName}
                          className="w-10 h-10 rounded-full object-cover border border-white/20 shadow-lg"
                        />
                      </button>
                      <div className="flex flex-col gap-1">
                        <p className="text-white font-semibold text-sm" data-testid={`username-${vizo.id}`}>
                          {vizo.userName}
                        </p>
                        {user && vizo.userId !== user.id && (
                          <>
                            {!followedReelIds.has(vizo.id) ? (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  followMutation.mutate(vizo.userId, {
                                    onSuccess: () => {
                                      setFollowedReelIds(prev => new Set(prev).add(vizo.id));
                                    }
                                  });
                                }}
                                disabled={followMutation.isPending}
                                className="h-6 px-3 text-xs font-bold border border-white/70 rounded-full text-white hover:bg-white/20 transition-all active:scale-95"
                                data-testid={`button-follow-reel-${vizo.id}`}
                              >
                                {followMutation.isPending ? 'Sending...' : 'Follow'}
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled
                                className="h-6 px-3 text-xs font-bold border border-green-500/40 rounded-full bg-green-500/20 text-green-300 cursor-default"
                                data-testid={`button-follow-reel-${vizo.id}`}
                              >
                                Following
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                    {vizo.description && (
                      <p className="text-white/90 text-sm leading-tight" data-testid={`caption-${vizo.id}`}>
                        {vizo.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Action Bar - Enhanced Glassmorphic Vertical Bar */}
              <div className="absolute right-6 bottom-32 flex flex-col items-center gap-4 z-40 p-4 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 shadow-lg hover:shadow-[0_0_30px_rgba(0,229,255,0.2)] transition-all">
                {/* Like */}
                <div className="flex flex-col items-center gap-1.5">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => likeMutation.mutate(vizo.id)}
                    className={`rounded-full backdrop-blur-xl border transition-all duration-300 ease-out ${
                      userLikes.has(vizo.id) 
                        ? 'bg-red-500/25 border-red-400/50 ring-4 ring-red-400/30 shadow-[0_0_35px_rgba(239,68,68,0.5)]' 
                        : 'bg-white/8 border-white/15 hover:bg-white/15 hover:ring-2 hover:ring-white/20'
                    }`}
                    data-testid={`button-like-${vizo.id}`}
                  >
                    <Heart
                      className={`h-6 w-6 transition-all duration-300 ${
                        userLikes.has(vizo.id) ? "fill-red-400 text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]" : "text-white"
                      }`}
                    />
                  </Button>
                  <span className="text-white text-xs font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]" data-testid={`text-likes-${vizo.id}`}>
                    {formatCount(vizo.likeCount)}
                  </span>
                </div>

                {/* Comment */}
                <div className="flex flex-col items-center gap-1.5">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      console.log('[Vizo] Opening comments panel for vizo:', vizo.id);
                      setCommentsDrawerOpen(true);
                    }}
                    className="rounded-full backdrop-blur-xl bg-white/8 border border-white/15 hover:bg-cyan-400/20 hover:border-cyan-400/40 hover:ring-2 hover:ring-cyan-400/30 hover:shadow-[0_0_25px_rgba(0,229,255,0.4)] transition-all duration-300 ease-out"
                    data-testid={`button-comment-${vizo.id}`}
                  >
                    <MessageCircle className="h-6 w-6 text-white" />
                  </Button>
                  <span className="text-white text-xs font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]" data-testid={`text-comments-${vizo.id}`}>
                    {vizo.commentCount || 0}
                  </span>
                </div>

                {/* Share */}
                <div className="flex flex-col items-center gap-1.5">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={handleShare}
                    className="rounded-full backdrop-blur-xl bg-white/8 border border-white/15 hover:bg-purple-400/20 hover:border-purple-400/40 hover:ring-2 hover:ring-purple-400/30 hover:shadow-[0_0_25px_rgba(179,102,255,0.4)] transition-all duration-300 ease-out"
                    data-testid={`button-share-${vizo.id}`}
                  >
                    <Send className="h-6 w-6 text-white" />
                  </Button>
                </div>

                {/* Save Reel */}
                <VizoSaveButton vizoId={vizo.id} />

                {/* Upload Button */}
                <div className="flex flex-col items-center gap-1.5">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setUploadModalOpen(true)}
                    className="rounded-full backdrop-blur-xl bg-white/8 border border-white/15 hover:bg-cyan-400/20 hover:border-cyan-400/50 hover:ring-2 hover:ring-cyan-400/40 hover:shadow-[0_0_30px_rgba(0,229,255,0.6)] transition-all duration-300 ease-out active:scale-90 active:shadow-[0_0_40px_rgba(0,229,255,0.8)]"
                    data-testid="button-upload-vizo"
                    title="Upload new Vizo"
                  >
                    <Plus className="h-6 w-6 text-cyan-400 transition-colors" />
                  </Button>
                </div>

                {/* Menu */}
                <Button
                  size="icon"
                  variant="ghost"
                  className="rounded-full backdrop-blur-xl bg-white/8 border border-white/15 hover:bg-white/15 hover:ring-2 hover:ring-white/20 transition-all duration-300 ease-out"
                  data-testid={`button-menu-${vizo.id}`}
                >
                  <MoreHorizontal className="h-6 w-6 text-white" />
                </Button>
              </div>

                </div>
              </div>
              )}
            </div>
          );
          })
        )}
      </div>

      {/* Comments Panel Backdrop - Click Outside to Close (No blur on reel) */}
      {commentsDrawerOpen && (
        <div
          className="fixed inset-0 z-40 transition-opacity duration-300"
          onClick={() => setCommentsDrawerOpen(false)}
          data-testid="comments-backdrop"
        />
      )}
      
      {/* Right-Side Comments Panel - Glassmorphic Overlay (Absolute Positioned) */}
      <div
        className={`fixed top-0 right-0 overflow-hidden transition-[transform] duration-300 ease-out ${
          commentsDrawerOpen ? 'translate-x-0 z-50' : 'translate-x-full z-0'
        }`}
        style={{
          width: '350px',
          height: keyboardOffset > 0 ? `calc(100% - ${keyboardOffset}px)` : '100%',
          bottom: keyboardOffset > 0 ? `${keyboardOffset}px` : '0'
        }}
        data-testid="comments-panel-container"
      >
        {/* Inner fixed-width content wrapper with flex column layout - Glassmorphic */}
        <div
          className="w-[350px] h-full backdrop-blur-[20px] flex flex-col relative transition-opacity duration-300"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '20px',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37), inset 0 0 20px rgba(0, 212, 255, 0.1)'
          }}
          data-testid="comments-panel"
        >
          {/* Subtle neon inner glow */}
          <div className="absolute inset-0 rounded-[20px] pointer-events-none" style={{
            boxShadow: 'inset 0 0 30px rgba(0, 212, 255, 0.15)'
          }} />
          
          {/* Panel Header - Clean minimal style */}
          <div className="flex-shrink-0 px-6 py-5 border-b border-white/10 bg-transparent relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white text-lg font-bold">Comments</h3>
                <p className="text-white/50 text-xs font-medium mt-1">
                  {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
                </p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setCommentsDrawerOpen(false)}
                className="h-8 w-8 rounded-full text-white/60 hover:text-white hover:bg-white/10"
                data-testid="button-close-comments"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>

        {/* Comments Scrollable Area - with padding for fixed input at bottom */}
        <div className="flex-1 overflow-hidden flex flex-col pb-32 relative z-0">
          <ScrollArea className="flex-1 px-4 py-4">
            <div className="space-y-4">
              {comments.length === 0 ? (
                <div className="text-center py-8">
                  <MessageCircle className="h-12 w-12 mx-auto text-white/20 mb-2" />
                  <p className="text-white/60">No comments yet</p>
                  <p className="text-white/40 text-sm">Be the first to comment</p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3 pb-3" data-testid={`comment-${comment.id}`}>
                    <Avatar className="h-9 w-9 flex-shrink-0 border border-white/20">
                      <AvatarImage src={comment.userAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.userId}`} />
                      <AvatarFallback className="bg-white/10 text-white text-xs">U</AvatarFallback>
                    </Avatar>

                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold text-sm">{comment.userName}</span>
                        <span className="text-white/40 text-xs">
                          {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString() : ""}
                        </span>
                      </div>
                      <p className="text-white/80 text-sm leading-relaxed">{comment.text}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setReplyingToCommentId(comment.id);
                          setCommentText("");
                        }}
                        className="h-6 px-3 py-0 text-white/60 hover:text-white hover:bg-white/10 text-xs font-medium rounded-full transition-all"
                        data-testid={`button-reply-${comment.id}`}
                      >
                        <ChevronRight className="h-3 w-3 mr-1" /> Reply
                      </Button>
                    </div>

                    <div className="flex flex-col items-center gap-0.5 flex-shrink-0">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => currentVizo && commentLikeMutation.mutate({ vizoId: currentVizo.id, commentId: comment.id })}
                        className={`h-8 w-8 transition-all ${
                          userCommentLikes.has(comment.id)
                            ? 'text-red-400 hover:text-red-400 hover:bg-red-400/10'
                            : 'text-white/50 hover:text-red-400 hover:bg-red-400/10'
                        }`}
                        data-testid={`button-like-comment-${comment.id}`}
                      >
                        <Heart className={`h-4 w-4 ${userCommentLikes.has(comment.id) ? 'fill-red-400' : ''}`} />
                      </Button>
                      {comment.likeCount > 0 && (
                        <span className="text-white/60 text-xs font-medium" data-testid={`text-comment-likes-${comment.id}`}>
                          {comment.likeCount}
                        </span>
                      )}
                    </div>

                    {/* Nested Replies - Indented */}
                    {comment.replies && comment.replies.length > 0 && (
                      <div className="ml-12 mt-3 space-y-3 border-l-2 border-cyan-400/20 pl-3">
                        {comment.replies.map((reply) => (
                          <div key={reply.id} className="flex gap-3" data-testid={`reply-${reply.id}`}>
                            <Avatar className="h-8 w-8 flex-shrink-0 border border-white/15">
                              <AvatarImage src={reply.userAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.userId}`} />
                              <AvatarFallback className="bg-white/5 text-white text-xs">U</AvatarFallback>
                            </Avatar>

                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-white/90 font-medium text-sm">{reply.userName}</span>
                                <span className="text-white/30 text-xs">
                                  {reply.createdAt ? new Date(reply.createdAt).toLocaleDateString() : ""}
                                </span>
                              </div>
                              <p className="text-white/70 text-sm leading-relaxed">{reply.text}</p>
                            </div>

                            <div className="flex flex-col items-center gap-0.5 flex-shrink-0">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => currentVizo && commentLikeMutation.mutate({ vizoId: currentVizo.id, commentId: reply.id })}
                                className={`h-7 w-7 transition-all ${
                                  userCommentLikes.has(reply.id)
                                    ? 'text-red-400 hover:text-red-400 hover:bg-red-400/10'
                                    : 'text-white/40 hover:text-red-400 hover:bg-red-400/10'
                                }`}
                                data-testid={`button-like-reply-${reply.id}`}
                              >
                                <Heart className={`h-3.5 w-3.5 ${userCommentLikes.has(reply.id) ? 'fill-red-400' : ''}`} />
                              </Button>
                              {reply.likeCount > 0 && (
                                <span className="text-white/50 text-xs font-medium" data-testid={`text-reply-likes-${reply.id}`}>
                                  {reply.likeCount}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Comment Input Area - Fixed to bottom of panel */}
        <div 
          className="absolute bottom-0 left-0 right-0 px-4 py-4 z-40 border-t border-white/10"
          style={{
            background: 'rgba(255, 255, 255, 0.07)',
            backdropFilter: 'blur(15px)'
          }}
        >
          {/* Reply Indicator */}
          {replyingToCommentId && (
            <div className="mb-2 flex items-center gap-2 text-sm text-cyan-400 bg-cyan-400/10 rounded-lg px-3 py-2 border border-cyan-400/30">
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="flex-1 truncate">
                Replying to {comments.find(c => c.id === replyingToCommentId)?.userName}
              </span>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => {
                  setReplyingToCommentId(null);
                  setCommentText("");
                }}
                className="h-6 w-6 text-cyan-400 hover:text-white hover:bg-cyan-400/20"
                data-testid="button-cancel-reply"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Input Row - Glassmorphic input */}
          <div className="flex items-center gap-2" style={{
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(0, 212, 255, 0.4)',
            borderRadius: '12px',
            padding: '10px 14px',
            boxShadow: 'inset 0 0 15px rgba(0, 212, 255, 0.08)'
          }}>
            <Input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={replyingToCommentId ? "Write a reply..." : "Add a comment..."}
              className="flex-1 bg-transparent border-0 text-white placeholder:text-white/50 focus-visible:ring-0 focus-visible:ring-offset-0 p-0 h-auto text-sm"
              data-testid="input-comment"
              onKeyDown={(e) => {
                if (e.key === "Enter" && commentText.trim() && currentVizo) {
                  commentMutation.mutate({
                    vizoId: currentVizo.id,
                    text: commentText.trim(),
                    parentCommentId: replyingToCommentId || undefined,
                  });
                }
              }}
            />
            
            <Button
              size="icon"
              disabled={!commentText.trim() || commentMutation.isPending}
              onClick={() => {
                if (commentText.trim() && currentVizo) {
                  commentMutation.mutate({
                    vizoId: currentVizo.id,
                    text: commentText.trim(),
                    parentCommentId: replyingToCommentId || undefined,
                  });
                }
              }}
              className="h-7 w-7 flex-shrink-0 rounded-full transition-all"
              style={{
                background: commentText.trim() 
                  ? 'linear-gradient(135deg, rgb(0, 212, 255) 0%, rgb(179, 102, 255) 100%)'
                  : 'rgba(255, 255, 255, 0.1)',
                color: commentText.trim() ? 'white' : 'rgba(255, 255, 255, 0.5)',
                boxShadow: commentText.trim() ? '0 0 15px rgba(0, 212, 255, 0.6)' : 'none'
              }}
              data-testid="button-post-comment"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
        </div>
      </div>

      {/* Vizo Upload Modal - Car-Centric */}
      <VizoUploadModal 
        open={uploadModalOpen} 
        onOpenChange={setUploadModalOpen}
      />

      {/* Build Viewer Modal */}
      <BuildViewerModal
        open={buildViewerOpen}
        onOpenChange={setBuildViewerOpen}
        mods={selectedBuildMods}
      />

      {/* Old Upload Dialog - Hidden but kept for reference */}
      <Dialog open={false} onOpenChange={() => {}}>
        <DialogContent className="max-w-2xl bg-[#1a1a1a] border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white">Create Vizo Clip</DialogTitle>
            <DialogDescription className="text-white/60">
              Share your car content with the AutoRAY community
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Media Upload */}
            <div className="space-y-2">
              <Label className="text-white">Upload Media</Label>
              {uploadedMediaUrl ? (
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                  <span className="text-white/80 text-sm">{mediaType.toUpperCase()} ready</span>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setUploadedMediaUrl("")}
                    className="h-8 w-8 text-white/60 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <input
                  type="file"
                  accept="image/*,video/*"
                  className="w-full text-white/60 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-black hover:file:bg-primary/80"
                  data-testid="input-upload-media"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    if (file.size > 100 * 1024 * 1024) {
                      toast({
                        title: "File Too Large",
                        description: "Maximum file size is 100MB",
                        variant: "destructive",
                      });
                      return;
                    }

                    try {
                      const params = await handleGetUploadParameters();
                      await fetch(params.url, {
                        method: "PUT",
                        body: file,
                        headers: { "Content-Type": file.type },
                      });
                      setUploadedMediaUrl(params.fileURL);
                      setMediaType(file.type.startsWith('video/') ? 'video' : 'photo');
                      toast({
                        title: "Upload Complete",
                        description: "Media uploaded successfully",
                      });
                    } catch (error) {
                      toast({
                        title: "Upload Failed",
                        description: "Failed to upload media",
                        variant: "destructive",
                      });
                    }
                  }}
                />
              )}
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label className="text-white">Title</Label>
              <Input
                value={mediaTitle}
                onChange={(e) => setMediaTitle(e.target.value)}
                placeholder="Add a catchy title..."
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                data-testid="input-vizo-title"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label className="text-white">Description</Label>
              <Textarea
                value={mediaDescription}
                onChange={(e) => setMediaDescription(e.target.value)}
                placeholder="Tell us about this vizo..."
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40 resize-none"
                rows={3}
                data-testid="input-vizo-description"
              />
            </div>

            {/* Music Selection */}
            <div className="space-y-2">
              <Label className="text-white">Music</Label>
              <Tabs value={musicSource} onValueChange={(v) => setMusicSource(v as "popular" | "spotify")}>
                <TabsList className="bg-white/5">
                  <TabsTrigger value="popular">Popular</TabsTrigger>
                  <TabsTrigger value="spotify">Spotify</TabsTrigger>
                </TabsList>

                <TabsContent value="popular" className="space-y-2">
                  <Select value={selectedMusicTrack} onValueChange={setSelectedMusicTrack}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-white" data-testid="select-popular-track">
                      <SelectValue placeholder="Choose a track" />
                    </SelectTrigger>
                    <SelectContent>
                      {POPULAR_TRACKS.map((track) => (
                        <SelectItem key={track.id} value={track.id}>
                          {track.track} {track.artist && `- ${track.artist}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TabsContent>

                <TabsContent value="spotify" className="space-y-2">
                  <div className="flex gap-2">
                    <Input
                      value={spotifyQuery}
                      onChange={(e) => setSpotifyQuery(e.target.value)}
                      placeholder="Search Spotify..."
                      className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                      data-testid="input-spotify-search"
                    />
                  </div>

                  {selectedSpotifyTrack ? (
                    <div className="p-3 bg-white/5 rounded-lg border border-primary/30">
                      <div className="flex items-center gap-3">
                        {selectedSpotifyTrack.spotifyAlbumArt && (
                          <img
                            src={selectedSpotifyTrack.spotifyAlbumArt}
                            alt="Album art"
                            className="w-12 h-12 rounded"
                          />
                        )}
                        <div className="flex-1">
                          <p className="text-white font-medium text-sm">
                            {selectedSpotifyTrack.spotifyTrackName}
                          </p>
                          <p className="text-white/60 text-xs">
                            {selectedSpotifyTrack.spotifyArtistNames.join(", ")}
                          </p>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setSelectedSpotifyTrack(null)}
                          className="h-8 w-8 text-white/60 hover:text-white"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <ScrollArea className="h-48">
                      {spotifySearchResults.map((track) => (
                        <Button
                          key={track.spotifyTrackId}
                          variant="ghost"
                          onClick={() => setSelectedSpotifyTrack(track)}
                          className="w-full justify-start p-3 hover:bg-white/5"
                        >
                          <div className="flex items-center gap-3 w-full">
                            {track.spotifyAlbumArt && (
                              <img
                                src={track.spotifyAlbumArt}
                                alt="Album art"
                                className="w-10 h-10 rounded"
                              />
                            )}
                            <div className="flex-1 text-left">
                              <p className="text-white text-sm">{track.spotifyTrackName}</p>
                              <p className="text-white/60 text-xs">{track.spotifyArtistNames.join(", ")}</p>
                            </div>
                          </div>
                        </Button>
                      ))}
                    </ScrollArea>
                  )}
                </TabsContent>
              </Tabs>
            </div>

            {/* Video Enhancement Controls */}
            {uploadedMediaUrl && mediaType === 'video' && (
              <div className="space-y-4 pt-4 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <Label className="text-white">Video Enhancement</Label>
                  <div className="flex items-center gap-2">
                    {qualityScore && (
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                        Quality: {qualityScore}/100
                      </Badge>
                    )}
                    <Button
                      onClick={analyzeVideoQuality}
                      disabled={aiEnhancing}
                      size="sm"
                      className="relative overflow-hidden text-black font-semibold animate-gradient-shift"
                      style={{
                        background: 'linear-gradient(90deg, #00d4ff, #ff00ff, #00ff88, #ffaa00, #00d4ff)',
                        backgroundSize: '400% 100%',
                      }}
                      data-testid="button-ai-enhance"
                    >
                      {aiEnhancing ? "Analyzing..." : "✨ AI Enhance"}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <Button
                    onClick={() => setVideoQuality("high")}
                    variant={videoQuality === "high" ? "default" : "outline"}
                    size="sm"
                    className={videoQuality === "high" ? "bg-primary text-black" : "border-white/10 text-white/60"}
                  >
                    High (1080p)
                  </Button>
                  <Button
                    onClick={() => setVideoQuality("medium")}
                    variant={videoQuality === "medium" ? "default" : "outline"}
                    size="sm"
                    className={videoQuality === "medium" ? "bg-primary text-black" : "border-white/10 text-white/60"}
                  >
                    Medium (720p)
                  </Button>
                  <Button
                    onClick={() => setVideoQuality("low")}
                    variant={videoQuality === "low" ? "default" : "outline"}
                    size="sm"
                    className={videoQuality === "low" ? "bg-primary text-black" : "border-white/10 text-white/60"}
                  >
                    Low (480p)
                  </Button>
                </div>

                <Button
                  onClick={() => setShowEnhancements(!showEnhancements)}
                  variant="ghost"
                  className="w-full justify-between text-white hover:bg-white/5"
                >
                  <span>Manual Adjustments</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${showEnhancements ? "rotate-180" : ""}`} />
                </Button>

                {showEnhancements && (
                  <div className="space-y-3 p-4 bg-white/5 rounded-lg border border-white/10">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-white text-xs">Brightness</Label>
                        <span className="text-white/60 text-xs">{brightness > 0 ? `+${brightness}` : brightness}</span>
                      </div>
                      <Slider
                        value={[brightness]}
                        onValueChange={(v) => setBrightness(v[0])}
                        min={-50}
                        max={50}
                        step={1}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-white text-xs">Contrast</Label>
                        <span className="text-white/60 text-xs">{contrast > 0 ? `+${contrast}` : contrast}</span>
                      </div>
                      <Slider
                        value={[contrast]}
                        onValueChange={(v) => setContrast(v[0])}
                        min={-50}
                        max={50}
                        step={1}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-white text-xs">Saturation</Label>
                        <span className="text-white/60 text-xs">{saturation > 0 ? `+${saturation}` : saturation}</span>
                      </div>
                      <Slider
                        value={[saturation]}
                        onValueChange={(v) => setSaturation(v[0])}
                        min={-50}
                        max={50}
                        step={1}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-white text-xs">Sharpness</Label>
                        <span className="text-white/60 text-xs">{sharpness}%</span>
                      </div>
                      <Slider
                        value={[sharpness]}
                        onValueChange={(v) => setSharpness(v[0])}
                        min={0}
                        max={100}
                        step={1}
                        className="w-full"
                      />
                    </div>

                    <Button
                      onClick={() => {
                        setBrightness(0);
                        setContrast(0);
                        setSaturation(0);
                        setSharpness(50);
                      }}
                      variant="outline"
                      size="sm"
                      className="w-full border-white/10 text-white/60 hover:bg-white/5"
                    >
                      Reset All
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={handleCancelUpload} className="border-white/10 text-white hover:bg-white/5" data-testid="button-cancel-upload">
              Cancel
            </Button>
            <Button
              onClick={handlePublish}
              disabled={!uploadedMediaUrl || !mediaTitle.trim() || createVizoMutation.isPending}
              className="bg-primary text-black hover:bg-primary/80"
              data-testid="button-publish-vizo"
            >
              {createVizoMutation.isPending ? "Publishing..." : "Publish"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manual Copy Dialog */}
      <Dialog open={showManualCopyDialog} onOpenChange={setShowManualCopyDialog}>
        <DialogContent className="max-w-md bg-[#1a1a1a] border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white">Share Link</DialogTitle>
            <DialogDescription className="text-white/60">
              Copy this link to share the vizo
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Input
              value={manualCopyUrl}
              readOnly
              className="bg-white/5 border-white/10 text-white select-all"
              data-testid="input-manual-copy-url"
              onFocus={(e) => e.target.select()}
            />
            <div className="flex gap-2">
              <Button
                onClick={async () => {
                  try {
                    const input = document.querySelector('[data-testid="input-manual-copy-url"]') as HTMLInputElement;
                    if (input) {
                      input.select();
                      await navigator.clipboard.writeText(manualCopyUrl);
                      toast({
                        title: "Link Copied",
                        description: "Vizo Clip link copied to clipboard",
                      });
                      setShowManualCopyDialog(false);
                    }
                  } catch (error) {
                    toast({
                      title: "Copy Failed",
                      description: "Please select and copy the text manually",
                      variant: "destructive",
                    });
                  }
                }}
                className="flex-1 bg-primary text-black hover:bg-primary/80"
                data-testid="button-copy-manual-url"
              >
                Copy Link
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowManualCopyDialog(false)}
                className="border-white/10 text-white hover:bg-white/5"
                data-testid="button-close-manual-copy"
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Profile Modal */}
      {showProfileDialog && selectedProfile && (
        <VizoProfileModal
          user={{
            profileImage: selectedProfile.image,
            fullName: selectedProfile.name || 'User',
            vizoUsername: (selectedProfile.name || 'unknown').toLowerCase().replace(/\s+/g, '_'),
            workEmail: selectedProfile.workEmail,
            instagram: selectedProfile.instagram,
            twitter: selectedProfile.twitter,
            id: selectedProfile.userId,
          }}
          onClose={() => setShowProfileDialog(false)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-[#1a1a1a] border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Vizo Clip?</AlertDialogTitle>
            <AlertDialogDescription className="text-white/60">
              Are you sure you want to delete this vizo clip? This action cannot be undone and will permanently remove your video, likes, and comments.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              className="border-white/10 text-white hover:bg-white/5"
              data-testid="button-cancel-delete"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (currentVizo) {
                  deleteVizoMutation.mutate(currentVizo.id);
                }
              }}
              disabled={deleteVizoMutation.isPending}
              className="bg-red-500 text-white hover:bg-red-600"
              data-testid="button-confirm-delete"
            >
              {deleteVizoMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* AI Assist Modal */}
      {currentVizo && (
        <VizoAIAssistModal
          isOpen={aiAssistOpen}
          onClose={() => setAiAssistOpen(false)}
          vizoTitle={currentVizo.title}
          vizoDescription={currentVizo.description}
        />
      )}

      {/* Car Listing Drawer */}
      <CarListingDrawer listingId={selectedListingId} isOpen={isListingDrawerOpen} onOpenChange={setIsListingDrawerOpen} />
    </div>
  );
}
