import { useState, useRef, useEffect } from "react";
import { Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  GLOBAL_THEMES,
  applyGlobalTheme,
  getSavedGlobalTheme,
} from "@/lib/theme-system";

export function CombinedThemeSettings() {
  const [isOpen, setIsOpen] = useState(false);
  const [globalTheme, setGlobalTheme] = useState(() => getSavedGlobalTheme());
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const handleGlobalTheme = (themeName: string) => {
    setGlobalTheme(themeName);
    applyGlobalTheme(themeName);
  };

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
        className="h-9 w-9 hover:bg-white/5"
        onClick={() => setIsOpen(!isOpen)}
        title="Theme Settings"
        data-testid="button-theme-settings"
      >
        <Palette className="h-4 w-4" />
      </Button>

      {isOpen && (
        <div
          ref={dropdownRef}
          className={`theme-panel space-y-4 ${isOpen ? "open" : ""}`}
        >
          <div className="text-xs font-semibold text-white/80 uppercase tracking-wider">
            Global Theme
          </div>

          {/* Global Theme Section */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(GLOBAL_THEMES).map(([key, theme]) => (
                <button
                  key={key}
                  onClick={() => handleGlobalTheme(key)}
                  className={`relative overflow-hidden rounded-lg transition-all ${
                    globalTheme === key
                      ? "ring-2 ring-white/60"
                      : "hover:ring-1 hover:ring-white/30"
                  }`}
                  data-testid={`button-global-theme-${key}`}
                >
                  {/* Card body with primary/secondary gradient */}
                  <div
                    className="h-20 flex flex-col items-center justify-center gap-2 p-3"
                    style={{
                      background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`,
                    }}
                  >
                    {/* Accent color preview dot */}
                    <div
                      className="w-3 h-3 rounded-full shadow-lg"
                      style={{ backgroundColor: theme.accent }}
                    />
                    {/* Theme name */}
                    <div className="text-xs font-semibold text-white/90 text-center leading-tight">
                      {theme.name}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-white/40 text-center pt-2">
            Changes apply instantly
          </div>
        </div>
      )}
    </div>
  );
}
