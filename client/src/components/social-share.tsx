import { Button } from "@/components/ui/button";
import { Share2, Facebook, Twitter, Linkedin, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

interface SocialShareProps {
  title: string;
  description?: string;
  url?: string;
  itemType: "car" | "review" | "mechanic";
  itemId: string;
}

export function SocialShare({ 
  title, 
  description = "", 
  url,
  itemType,
  itemId 
}: SocialShareProps) {
  const { toast } = useToast();
  const currentUrl = url || (typeof window !== "undefined" ? window.location.href : "");
  const shareTitle = `Check out: ${title}`;
  const shareText = description ? `${title} - ${description}` : title;

  const shareUrls = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTitle)}&url=${encodeURIComponent(currentUrl)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`,
    email: `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(shareText)}%0A${encodeURIComponent(currentUrl)}`,
  };

  const handleShare = (platform: keyof typeof shareUrls) => {
    if (platform === "email") {
      window.location.href = shareUrls.email;
    } else {
      window.open(shareUrls[platform], "_blank", "width=600,height=400");
    }
    toast({
      title: "Share opened",
      description: `Opening ${platform.charAt(0).toUpperCase() + platform.slice(1)}...`,
    });
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    toast({
      title: "Link copied",
      description: "Share link copied to clipboard",
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          className="gap-2"
          data-testid={`button-share-${itemType}-${itemId}`}
        >
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="px-2 py-1.5 text-sm font-semibold text-foreground">
          Share on Social Media
        </div>
        <DropdownMenuSeparator />
        
        <DropdownMenuItem
          onClick={() => handleShare("facebook")}
          className="gap-2 cursor-pointer"
          data-testid="button-share-facebook"
        >
          <Facebook className="h-4 w-4 text-blue-600" />
          <span>Facebook</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem
          onClick={() => handleShare("twitter")}
          className="gap-2 cursor-pointer"
          data-testid="button-share-twitter"
        >
          <Twitter className="h-4 w-4 text-blue-400" />
          <span>Twitter / X</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem
          onClick={() => handleShare("linkedin")}
          className="gap-2 cursor-pointer"
          data-testid="button-share-linkedin"
        >
          <Linkedin className="h-4 w-4 text-blue-700" />
          <span>LinkedIn</span>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem
          onClick={() => handleShare("email")}
          className="gap-2 cursor-pointer"
          data-testid="button-share-email"
        >
          <Mail className="h-4 w-4 text-gray-600" />
          <span>Email</span>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem
          onClick={handleCopyLink}
          className="gap-2 cursor-pointer"
          data-testid="button-copy-share-link"
        >
          <span className="text-xs">📋</span>
          <span>Copy Link</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
