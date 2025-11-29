import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

interface MentionAutocompleteProps {
  inputValue: string;
  onSelect: (username: string) => void;
  isOpen: boolean;
}

export function MentionAutocomplete({ inputValue, onSelect, isOpen }: MentionAutocompleteProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [atIndex, setAtIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lastAtIndex = inputValue.lastIndexOf("@");
    if (lastAtIndex === -1) {
      setSearchQuery("");
      setAtIndex(-1);
      return;
    }

    const textAfterAt = inputValue.substring(lastAtIndex + 1);
    if (textAfterAt.includes(" ") || textAfterAt.includes("\n")) {
      setSearchQuery("");
      setAtIndex(-1);
      return;
    }

    setAtIndex(lastAtIndex);
    setSearchQuery(textAfterAt);
  }, [inputValue]);

  const { data: results = [] } = useQuery({
    queryKey: ["/api/users/search-mention", searchQuery],
    queryFn: async () => {
      if (!searchQuery || searchQuery.length < 1) return [];
      const res = await fetch(`/api/users/search-mention?q=${encodeURIComponent(searchQuery)}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: isOpen && searchQuery.length > 0,
  });

  if (!isOpen || atIndex === -1 || !searchQuery || results.length === 0) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute bottom-full left-0 mb-2 w-64 max-h-56 overflow-y-auto rounded-xl bg-background/95 border border-border/30 backdrop-blur-md shadow-lg z-50"
      style={{
        background: "linear-gradient(135deg, rgba(15, 15, 30, 0.95) 0%, rgba(26, 26, 46, 0.95) 100%)",
        boxShadow: "0 0 20px rgba(0, 200, 255, 0.1)",
      }}
    >
      {results.map((user: any) => (
        <button
          key={user.id}
          onClick={() => onSelect(user.username)}
          className="w-full px-4 py-3 hover:bg-card/50 transition-colors flex items-center gap-3 border-b border-border/10 last:border-b-0"
          data-testid={`mention-result-${user.id}`}
        >
          <Avatar className="h-9 w-9 border border-border/30 flex-shrink-0">
            <AvatarImage src={user.profileImage} />
            <AvatarFallback className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-xs">
              {user.firstName?.[0]}{user.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0 text-left">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium truncate">{user.firstName} {user.lastName}</p>
              {user.isVerified ? (
                <Check className="h-3.5 w-3.5 text-blue-400 flex-shrink-0" data-testid={`verified-${user.id}`} />
              ) : null}
            </div>
            <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
          </div>
        </button>
      ))}
    </div>
  );
}
