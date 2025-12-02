import { useState, useRef, useEffect } from "react";
import { Palette, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const COLOR_PRESETS = [
  { name: "Neon Cyan", color: "#00E5FF" },
  { name: "Electric Purple", color: "#9A4DFF" },
  { name: "Aqua", color: "#3FFFFF" },
  { name: "Lime", color: "#BAFF39" },
  { name: "Hot Pink", color: "#FF2AA3" },
  { name: "Orange", color: "#FF8A33" },
  { name: "Royal Blue", color: "#4A6CFF" },
  { name: "Teal", color: "#00E0C5" },
  { name: "Sci-Fi Cyan", color: "#00BFFF" },
  { name: "Pink Neon", color: "#FF1493" },
  { name: "Forest Green", color: "#228B22" },
  { name: "Bright Yellow", color: "#FFFF00" },
  { name: "Crimson", color: "#DC143C" },
  { name: "Matte Gray", color: "#808080" },
  { name: "Silver Metallic", color: "#C0C0C0" },
  { name: "Dark Gold", color: "#B8860B" },
  { name: "Galaxy Purple", color: "#6C4DFF" },
  { name: "Midnight", color: "#0D0D14" },
  { name: "White Mode", color: "#FFFFFF" },
  { name: "Slate", color: "#1D2635" },
];

// Convert hex color to HSL format for Tailwind CSS
function hexToHsl(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return "190 100% 50%";
  
  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

// Apply theme color to CSS variables
export function applyThemeColor(hexColor: string) {
  const hslValue = hexToHsl(hexColor);
  document.documentElement.style.setProperty("--accent", hslValue);
  document.documentElement.style.setProperty("--primary", hslValue);
}

export function ColorThemePicker() {
  const [isOpen, setIsOpen] = useState(false);
  const [customColor, setCustomColor] = useState("#00E5FF");
  const [selectedColor, setSelectedColor] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("theme-color") || "#00E5FF";
    }
    return "#00E5FF";
  });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Apply color to document
  const applyColor = (color: string) => {
    applyThemeColor(color);
    setSelectedColor(color);
    localStorage.setItem("theme-color", color);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative">
      <Button
        ref={triggerRef}
        size="icon"
        variant="ghost"
        className="h-9 w-9 hover:bg-accent/20"
        onClick={() => setIsOpen(!isOpen)}
        title="Color Theme Picker"
      >
        <div
          className="h-5 w-5 rounded-full border-2 border-white/30 transition-all"
          style={{ backgroundColor: selectedColor }}
        />
      </Button>

      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute right-0 top-12 w-72 bg-background/95 backdrop-blur-2xl border border-white/15 rounded-xl shadow-2xl p-6 z-50 animate-in fade-in slide-in-from-top-2"
        >
          <div className="space-y-4">
            {/* Header */}
            <div>
              <p className="text-sm font-semibold text-white mb-1">
                Painting Utility
              </p>
              <p className="text-xs text-white/50">
                Customize your UI theme
              </p>
            </div>

            {/* Custom Color Picker */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-accent uppercase tracking-wider">
                Custom Color
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  className="h-10 w-12 rounded-lg border border-white/15 cursor-pointer"
                />
                <Button
                  size="sm"
                  className="flex-1 text-xs h-10 bg-accent/20 hover:bg-accent/30 text-white"
                  onClick={() => applyColor(customColor)}
                >
                  Apply
                </Button>
              </div>
            </div>

            <div className="border-t border-white/10" />

            {/* Preset Colors */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-accent uppercase tracking-wider">
                Preset Colors
              </p>
              <div className="grid grid-cols-5 gap-3">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.color}
                    onClick={() => applyColor(preset.color)}
                    className="group relative"
                    title={preset.name}
                  >
                    <div
                      className={`h-8 w-8 rounded-lg border-2 transition-all ${
                        selectedColor === preset.color
                          ? "border-white ring-2 ring-accent"
                          : "border-white/30 hover:border-white"
                      }`}
                      style={{ backgroundColor: preset.color }}
                    />
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black/80 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                      {preset.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Info */}
            <div className="text-xs text-white/40 text-center pt-2">
              Changes apply instantly
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
