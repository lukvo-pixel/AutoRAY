import { useState, useEffect } from "react";
import { useLocation } from "wouter";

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
  const [location, navigate] = useLocation();
  const [isFollowing, setIsFollowing] = useState(false);
  const [hasPendingRequest, setHasPendingRequest] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  if (!user) return null;

  useEffect(() => {
    async function checkFollowStatus() {
      if (!user) return;
      try {
        const response = await fetch(`/api/follows/is-following/${user.id}`);
        if (response.ok) {
          const data = await response.json();
          setIsFollowing(data.isFollowing);
          setHasPendingRequest(data.hasPendingRequest);
        }
      } catch (error) {
        console.error("Error checking follow status:", error);
      }
    }
    checkFollowStatus();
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

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-black/60 border border-white/10 rounded-2xl px-10 py-8 w-[420px] text-white relative shadow-xl backdrop-blur-2xl">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-white/60 hover:text-white"
        >
          ✕
        </button>

        {/* Profile Image */}
        <div className="flex flex-col items-center text-center">
          <img
            src={user.profileImage || "/default-pfp.jpg"}
            className="w-28 h-28 rounded-full border border-white/20 shadow-lg object-cover"
          />

          {/* Name + Handle */}
          <h2 className="text-2xl font-semibold mt-3">
            {user.fullName || "Unknown User"}
          </h2>
          <p className="text-blue-300 mt-1 text-sm">
            Vizo Name: @{user.vizoUsername || "unknown"}
          </p>

          {/* Social + Email */}
          <div className="flex flex-col items-center gap-1 mt-4 text-sm text-white/80">
            {user.workEmail && (
              <p>
                Work Email:{" "}
                <span className="text-blue-400">{user.workEmail}</span>
              </p>
            )}

            {user.instagram && (
              <p>
                Instagram:{" "}
                <span className="text-blue-400">@{user.instagram}</span>
              </p>
            )}

            {user.twitter && (
              <p>
                Twitter/X:{" "}
                <span className="text-blue-400">@{user.twitter}</span>
              </p>
            )}
          </div>

          {/* FOLLOW BUTTON */}
          {isFollowing ? (
            <button
              disabled
              className="
                mt-5 px-6 py-2 rounded-full
                bg-green-500/20 text-green-300
                border border-green-500/40
                backdrop-blur-md
                cursor-default
                transition font-medium
              "
            >
              Friends
            </button>
          ) : hasPendingRequest ? (
            <button
              disabled
              className="
                mt-5 px-6 py-2 rounded-full
                bg-yellow-500/20 text-yellow-300
                border border-yellow-500/40
                backdrop-blur-md
                cursor-default
                transition font-medium
              "
            >
              Requested
            </button>
          ) : (
            <button
              onClick={handleFollow}
              disabled={isLoading}
              className="
                mt-5 px-6 py-2 rounded-full
                bg-blue-500/20 text-blue-300
                border border-blue-500/40
                backdrop-blur-md
                hover:bg-blue-500/40 hover:text-white
                transition font-medium disabled:opacity-50
              "
            >
              {isLoading ? "Following..." : "Follow"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
