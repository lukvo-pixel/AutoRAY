import { useState, useRef, useEffect } from "react";
import { Palette } from "lucide-react";
import { useTheme } from "@/theme/ThemeProvider";

export function ThemeDropdown() {
  const { theme, setTheme, themes } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [focusedTheme, setFocusedTheme] = useState<string | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;

      const themeList = Object.keys(themes);
      const currentIndex = themeList.indexOf(focusedTheme || theme);

      if (event.key === "ArrowDown") {
        event.preventDefault();
        const nextIndex = (currentIndex + 1) % themeList.length;
        setFocusedTheme(themeList[nextIndex]);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        const prevIndex = currentIndex === 0 ? themeList.length - 1 : currentIndex - 1;
        setFocusedTheme(themeList[prevIndex]);
      } else if (event.key === "Enter" && focusedTheme) {
        event.preventDefault();
        setTheme(focusedTheme as any);
        setIsOpen(false);
        setFocusedTheme(null);
      } else if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        setFocusedTheme(null);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, focusedTheme, theme, setTheme, themes]);

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 hover:border-white/20 transition-colors"
        title="Theme selector"
        data-testid="button-theme-dropdown"
      >
        <Palette size={18} className="text-white/70" />
        <span className="text-xs text-white/60 hidden sm:inline">Theme</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-slate-950 border border-white/10 rounded-lg shadow-2xl z-50 backdrop-blur-lg">
          <div className="p-3 space-y-2">
            {Object.entries(themes).map(([themeName, themeData]) => (
              <button
                key={themeName}
                onClick={() => {
                  setTheme(themeName as any);
                  setIsOpen(false);
                  setFocusedTheme(null);
                }}
                onMouseEnter={() => setFocusedTheme(themeName)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all ${
                  theme === themeName
                    ? "bg-white/15 border border-white/30"
                    : focusedTheme === themeName
                    ? "bg-white/10 border border-white/20"
                    : "hover:bg-white/5 border border-transparent"
                }`}
                data-testid={`button-theme-${themeName}`}
              >
                <div
                  className="w-4 h-4 rounded-full border border-white/30"
                  style={{ backgroundColor: themeData.previewColor }}
                />
                <span className="text-sm text-white/80">{themeData.label}</span>
                {theme === themeName && (
                  <span className="ml-auto text-xs text-white/50">✓</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
