import { useState, useRef, useEffect } from "react";
import { Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BOX_THEMES,
  GLOBAL_THEMES,
  applyBoxTheme,
  applyGlobalTheme,
  getSavedBoxTheme,
  getSavedGlobalTheme,
} from "@/lib/theme-system";

export function CombinedThemeSettings() {
  const [isOpen, setIsOpen] = useState(false);
  const [boxTheme, setBoxTheme] = useState(() => getSavedBoxTheme());
  const [globalTheme, setGlobalTheme] = useState(() => getSavedGlobalTheme());
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const handleBoxTheme = (themeName: string) => {
    setBoxTheme(themeName);
    applyBoxTheme(themeName);
  };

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
          className="absolute w-72 bg-[var(--panel-bg)] backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl p-4 z-50 space-y-4 animate-in fade-in slide-in-from-top-2"
          style={{ right: "20px", top: "60px" }}
        >
          <div className="text-xs font-semibold text-white/80 uppercase tracking-wider">
            Theme Settings
          </div>

          {/* Box Theme Section */}
          <div className="space-y-3">
            <div className="text-xs font-medium text-white/70">Box Theme</div>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(BOX_THEMES).map(([key, theme]) => (
                <button
                  key={key}
                  onClick={() => handleBoxTheme(key)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    boxTheme === key
                      ? "border-2 text-white bg-white/10"
                      : "border border-white/10 text-white/70 hover:text-white/90"
                  }`}
                  style={{
                    borderColor: boxTheme === key ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.1)",
                  }}
                >
                  {theme.name}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-white/10" />

          {/* Global Theme Section */}
          <div className="space-y-3">
            <div className="text-xs font-medium text-white/70">Global Theme</div>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(GLOBAL_THEMES).map(([key, theme]) => (
                <button
                  key={key}
                  onClick={() => handleGlobalTheme(key)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    globalTheme === key
                      ? "border-2 text-white"
                      : "border border-white/10 text-white/70 hover:text-white/90"
                  }`}
                  style={{
                    borderColor: globalTheme === key ? "var(--accent)" : "rgba(255,255,255,0.1)",
                    backgroundColor: globalTheme === key ? `var(--accent)20` : "rgba(255,255,255,0.03)",
                  }}
                >
                  {theme.name}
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
