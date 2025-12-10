import { useState, useEffect, useRef } from "react";
import { X, Heart, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { UserVizo as BaseUserVizo } from "@shared/schema";

type UserVizo = BaseUserVizo & { 
  commentCount: number;
  userName: string;
  userProfileImage: string | null;
  userWorkEmail?: string | null;
  userInstagram?: string | null;
  userTwitter?: string | null;
};

interface VizoUser {
  id: string;
  fullName?: string;
  vizoUsername?: string;
  profileImage?: string | null;
  workEmail?: string;
  instagram?: string;
  twitter?: string;
}

interface VizoProfileModalProps {
  user: VizoUser | null;
  onClose: () => void;
}

export default function VizoProfileModal({ user, onClose }: VizoProfileModalProps) {
  const [userVizos, setUserVizos] = useState<UserVizo[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [hasPendingRequest, setHasPendingRequest] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentReelIndex, setCurrentReelIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  if (!user) return null;

  // Fetch user vizos and follow status
  useEffect(() => {
    async function fetchData() {
      if (!user?.id) return;
      
      try {
        // Fetch vizos from this user
        const vizosResponse = await fetch(`/api/vizos?userId=${user.id}`);
        if (vizosResponse.ok) {
          const vizos = await vizosResponse.json();
          setUserVizos(vizos || []);
        }

        // Check follow status
        const followResponse = await fetch(`/api/follows/is-following/${user.id}`);
        if (followResponse.ok) {
          const data = await followResponse.json();
          setIsFollowing(data.isFollowing);
          setHasPendingRequest(data.hasPendingRequest);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    }

    fetchData();
  }, [user?.id]);

  async function handleFollow() {
    if (!user?.id || isLoading) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/friends/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId: user.id }),
      });

      if (response.ok) {
        setHasPendingRequest(true);
      }
    } catch (error) {
      console.error("Error sending follow request:", error);
    } finally {
      setIsLoading(false);
    }
  }

  const currentReel = userVizos[currentReelIndex];

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        background: 'linear-gradient(135deg, rgba(20,35,55,0.95) 0%, rgba(35,20,55,0.95) 100%)',
        backdropFilter: 'blur(20px)'
      }}
      onClick={onClose}
    >
      <div 
        className="relative w-full h-full flex items-center justify-center p-4 max-w-7xl mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-50 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all border border-white/20 text-white"
        >
          <X className="h-6 w-6" />
        </button>

        {userVizos.length === 0 ? (
          /* No Reels State */
          <div className="flex flex-col items-center justify-center gap-6 text-center">
            <Avatar className="h-24 w-24 border-2 border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.3)]">
              <AvatarImage src={user.profileImage || undefined} />
              <AvatarFallback className="bg-gradient-to-br from-cyan-500/30 to-purple-500/30 text-white text-2xl font-bold">
                {user.fullName?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-3xl font-bold text-white mb-1">{user.fullName || "Unknown User"}</h2>
              <p className="text-cyan-400/80">@{user.vizoUsername || "unknown"}</p>
            </div>
            <p className="text-white/60 text-lg">No Vizos yet</p>
            {/* Follow Button */}
            {isFollowing ? (
              <Button disabled className="bg-green-500/20 text-green-300 border border-green-500/40 rounded-full">
                Following
              </Button>
            ) : hasPendingRequest ? (
              <Button disabled className="bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 rounded-full">
                Request Sent
              </Button>
            ) : (
              <Button 
                onClick={handleFollow}
                disabled={isLoading}
                className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 rounded-full"
              >
                {isLoading ? "Sending..." : "Follow"}
              </Button>
            )}
          </div>
        ) : (
          /* Reel Feed State */
          <div className="flex gap-8 w-full h-full items-center justify-center">
            {/* Left: Profile Info */}
            <div className="flex-shrink-0 w-80 flex flex-col items-center gap-6 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8" ref={containerRef}>
              <Avatar className="h-32 w-32 border-2 border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.3)]">
                <AvatarImage src={user.profileImage || undefined} />
                <AvatarFallback className="bg-gradient-to-br from-cyan-500/30 to-purple-500/30 text-white text-4xl font-bold">
                  {user.fullName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>

              <div className="text-center">
                <h2 className="text-2xl font-bold text-white mb-1">{user.fullName || "Unknown User"}</h2>
                <p className="text-cyan-400/80 font-medium">@{user.vizoUsername || "unknown"}</p>
              </div>

              {/* Social Info */}
              <div className="w-full space-y-2 text-sm text-white/70">
                {user.workEmail && <p className="truncate">Email: {user.workEmail}</p>}
                {user.instagram && <p>Instagram: @{user.instagram}</p>}
                {user.twitter && <p>Twitter: @{user.twitter}</p>}
              </div>

              {/* Follow Button */}
              {isFollowing ? (
                <Button disabled className="w-full bg-green-500/20 text-green-300 border border-green-500/40 rounded-full">
                  Following
                </Button>
              ) : hasPendingRequest ? (
                <Button disabled className="w-full bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 rounded-full">
                  Request Sent
                </Button>
              ) : (
                <Button 
                  onClick={handleFollow}
                  disabled={isLoading}
                  className="w-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 rounded-full"
                >
                  {isLoading ? "Sending..." : "Follow"}
                </Button>
              )}

              {/* Reel Counter */}
              <div className="text-white/60 text-sm pt-4 border-t border-white/10">
                Reel {currentReelIndex + 1} of {userVizos.length}
              </div>
            </div>

            {/* Right: Vertical Reel Feed */}
            <div className="relative flex-1 max-w-2xl h-[700px] bg-black rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              {currentReel && (
                <>
                  {/* Media */}
                  <div className="w-full h-full">
                    {currentReel.mediaType === "video" ? (
                      <video
                        src={currentReel.mediaUrl || undefined}
                        className="w-full h-full object-cover"
                        autoPlay
                        muted
                        loop
                      />
                    ) : (
                      <img
                        src={currentReel.mediaUrl || ""}
                        alt="Reel"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* Info Overlay - Bottom */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6">
                    <p className="text-white text-sm leading-relaxed">{currentReel.description}</p>
                  </div>

                  {/* Navigation Arrows */}
                  {userVizos.length > 1 && (
                    <>
                      <button
                        onClick={() => setCurrentReelIndex((i) => (i > 0 ? i - 1 : userVizos.length - 1))}
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white transition-all"
                      >
                        ←
                      </button>
                      <button
                        onClick={() => setCurrentReelIndex((i) => (i < userVizos.length - 1 ? i + 1 : 0))}
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white transition-all"
                      >
                        →
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
