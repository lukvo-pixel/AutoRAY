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
      className="group relative w-96 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden cursor-pointer hover:shadow-3xl transition-all duration-200 hover:scale-105"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
      data-testid="notification-banner"
    >
      {/* Animated border glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/0 via-cyan-500/20 to-cyan-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      <div className="relative p-4 flex gap-3">
        {/* Avatar */}
        <Avatar className="h-12 w-12 flex-shrink-0 border-2 border-cyan-400/30">
          <AvatarImage src={notification.senderAvatar || undefined} alt={notification.senderName} />
          <AvatarFallback className="bg-gradient-to-br from-cyan-400 to-blue-500 text-white text-sm font-bold">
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
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
              {notification.senderName}
            </h3>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDismiss(notification.id);
              }}
              className="p-0.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors flex-shrink-0"
              data-testid="button-dismiss-banner"
            >
              <X className="h-4 w-4 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          {/* Message preview */}
          <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mt-1">
            {notification.messagePreview}
          </p>

          {/* Timestamp */}
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1.5">
            {notification.timestamp.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
          </p>
        </div>

        {/* Unread indicator dot */}
        <div className="absolute top-4 right-4 w-2 h-2 bg-cyan-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      {/* Auto-dismiss progress bar */}
      {!isHovered && (
        <div className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 animate-shrink origin-left" />
      )}
    </div>
  );
}
