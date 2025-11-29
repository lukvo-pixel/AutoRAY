import { useState, useRef, useEffect } from "react";
import { Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const emojis = [
  "😀", "😂", "😍", "🥰", "😘", "😜", "🤔", "😎",
  "🎉", "🎊", "✨", "🔥", "💯", "👍", "👏", "🙌",
  "❤️", "💔", "💚", "💙", "💛", "🧡", "💜", "🖤",
  "😴", "😤", "😡", "🤬", "😰", "😱", "😭", "😭",
  "🤗", "🤝", "💪", "🤲", "🙏", "🤞", "✌️", "🤞",
  "👋", "✋", "👏", "🙌", "👐", "🤲", "🤲", "🤲",
  "🚀", "⚡", "💎", "🎯", "🏆", "⭐", "🌟", "✨",
  "🍕", "🍔", "🍟", "🌮", "🍜", "🍱", "🍣", "🍰",
];

interface EmojiPickerProps {
  onEmojiSelect: (emoji: string) => void;
}

export function EmojiPicker({ onEmojiSelect }: EmojiPickerProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const handleEmojiClick = (emoji: string) => {
    onEmojiSelect(emoji);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8 rounded-md"
          ref={triggerRef}
          data-testid="button-emoji-picker"
        >
          <Smile className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-80 p-2"
        align="end"
        side="top"
        data-testid="popover-emoji-picker"
      >
        <div className="grid grid-cols-8 gap-1">
          {emojis.map((emoji, idx) => (
            <button
              key={idx}
              onClick={() => handleEmojiClick(emoji)}
              className="h-8 w-8 flex items-center justify-center hover:bg-muted rounded text-lg transition-colors"
              data-testid={`emoji-${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
