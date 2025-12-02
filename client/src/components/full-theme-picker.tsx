import { useState, useEffect } from "react";
import { Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { THEMES, applyTheme, getThemeNames } from "@/lib/theme-system";

export function FullThemePicker() {
  const [currentTheme, setCurrentTheme] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("autoray-theme") || "neon";
    }
    return "neon";
  });

  const handleThemeChange = (themeName: string) => {
    setCurrentTheme(themeName);
    applyTheme(themeName);
  };

  return (
    <div className="relative">
      <Button
        size="icon"
        variant="ghost"
        className="h-9 w-9 hover:bg-white/5"
        title="Theme Selector"
      >
        <Palette className="h-4 w-4" />
      </Button>

      {/* Theme Selector Dropdown */}
      <div className="absolute left-1/2 -translate-x-1/2 top-12 w-64 bg-[var(--panel-bg)] backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl p-4 z-50 space-y-3">
        <div className="text-xs font-semibold text-white/80 uppercase tracking-wider mb-3">
          Theme Palette
        </div>

        <div className="grid grid-cols-2 gap-2">
          {getThemeNames().map((themeName) => {
            const theme = THEMES[themeName];
            return (
              <button
                key={themeName}
                onClick={() => handleThemeChange(themeName)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  currentTheme === themeName
                    ? "border-2 text-white"
                    : "border border-white/10 text-white/70 hover:text-white/90"
                }`}
                style={{
                  borderColor:
                    currentTheme === themeName ? theme.accent : "rgba(255,255,255,0.1)",
                  backgroundColor:
                    currentTheme === themeName
                      ? `${theme.accent}20`
                      : "rgba(255,255,255,0.03)",
                }}
              >
                {theme.name}
              </button>
            );
          })}
        </div>

        <div className="text-xs text-white/40 text-center pt-2">
          Click to switch theme
        </div>
      </div>
    </div>
  );
}
