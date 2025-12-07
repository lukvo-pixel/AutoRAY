import { useEffect, useState, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { X } from "lucide-react";
import { useLocation } from "wouter";
import type { BannerNotification } from "@/contexts/notification-banner-context";

interface NotificationBannerProps {
  notification: BannerNotification;
  onDismiss: (id: string) => void;
}

export function NotificationBanner({ notification, onDismiss }: NotificationBannerProps) {
  const [isHovered, setIsHovered] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [, navigate] = useLocation();

  useEffect(() => {
    // Clear existing timeout
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    // Auto-dismiss after 5 seconds unless hovered
    if (!isHovered) {
      timeoutRef.current = setTimeout(() => {
        onDismiss(notification.id);
      }, 5000);
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [isHovered, notification.id, onDismiss]);

  const handleClick = () => {
    // Navigate to chat with the conversation
    if (notification.channel === "vizo") {
      navigate(`/chat?conversationId=${notification.conversationId}`);
    } else {
      navigate(`/chat?conversationId=${notification.conversationId}`);
    }
    onDismiss(notification.id);
  };

  return (
    <div
      className="group relative max-w-sm bg-gray-800/90 dark:bg-gray-700/90 backdrop-blur-lg border border-gray-600/40 dark:border-gray-500/40 rounded-lg shadow-lg overflow-hidden cursor-pointer hover:shadow-xl transition-all duration-200"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
      data-testid="notification-banner"
    >
      <div className="relative p-3 flex gap-2">
        {/* Avatar - smaller */}
        <Avatar className="h-10 w-10 flex-shrink-0 border border-gray-500/30">
          <AvatarImage src={notification.senderAvatar || undefined} alt={notification.senderName} />
          <AvatarFallback className="bg-gray-600 text-white text-xs font-bold text-center flex items-center justify-center">
            {notification.senderName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()}
          </AvatarFallback>
        </Avatar>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium text-white truncate">
              {notification.senderName}
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDismiss(notification.id);
              }}
              className="p-0 hover:opacity-80 transition-opacity flex-shrink-0"
              data-testid="button-dismiss-banner"
            >
              <X className="h-3 w-3 text-gray-400 hover:text-white" />
            </button>
          </div>

          {/* Message preview */}
          <p className="text-xs text-gray-300 line-clamp-1 mt-0.5">
            {notification.messagePreview}
          </p>
        </div>
      </div>

      {/* Auto-dismiss progress bar */}
      {!isHovered && (
        <div className="absolute bottom-0 left-0 h-0.5 bg-gray-600 animate-shrink origin-left" />
      )}
    </div>
  );
}
