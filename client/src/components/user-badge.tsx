import { Check } from "lucide-react";

interface UserBadgeProps {
  isVerified: boolean;
  size?: "sm" | "md";
}

export function UserBadge({ isVerified, size = "md" }: UserBadgeProps) {
  if (!isVerified) return null;

  const sizeClass = size === "sm" ? "h-3 w-3" : "h-4 w-4";
  return (
    <Check
      className={`${sizeClass} text-blue-400 flex-shrink-0`}
      data-testid="verified-badge"
    />
  );
}
