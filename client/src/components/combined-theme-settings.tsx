import { useState, useRef, useEffect } from "react";
import { Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  GLOBAL_THEMES,
  applyGlobalTheme,
  getSavedGlobalTheme,
} from "@/lib/theme-system";

const THEME_SECTIONS = [
  {
    title: "CORE THEMES",
    themes: ["midnightHyperglass", "deepGalaxy", "sapphireNight", "electricPurple"],
  },
  {
    title: "CYBERNEON",
    themes: ["neonCyan", "glacierBlue", "cosmicCyanPurple"],
  },
  {
    title: "LUXURY WARM",
    themes: ["goldAurora", "sunsetEmber", "crimsonObsidian", "sunsetNeon"],
  },
  {
    title: "SPECIAL ART",
    themes: ["forestEmerald", "mintGlow", "infernoRed", "cloudSilver"],
  },
];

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
          className="fixed md:absolute bottom-0 md:bottom-auto right-0 md:right-0 md:top-12 md:left-auto w-full md:w-96 max-h-[80vh] md:max-h-none md:max-w-md p-5 rounded-t-2xl md:rounded-2xl space-y-5 overflow-y-auto"
          style={{
            background: "rgba(0, 0, 0, 0.35)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            boxShadow:
              "0 20px 60px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
          }}
        >
          <div className="text-xs font-semibold text-white/80 uppercase tracking-wider">
            Theme Collections
          </div>

          {/* Theme Sections */}
          {THEME_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/60">
                {section.title}
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {section.themes.map((themeKey) => {
                  const theme =
                    GLOBAL_THEMES[themeKey as keyof typeof GLOBAL_THEMES];
                  if (!theme) return null;

                  return (
                    <button
                      key={themeKey}
                      onClick={() => handleGlobalTheme(themeKey)}
                      className="relative group overflow-hidden rounded-xl transition-all duration-200"
                      data-testid={`button-global-theme-${themeKey}`}
                      style={{
                        boxShadow:
                          globalTheme === themeKey
                            ? `0 0 20px ${theme.accent}40`
                            : "none",
                        border: "1px solid rgba(255, 255, 255, 0.05)",
                      }}
                    >
                      {/* Card body with primary/secondary gradient */}
                      <div
                        className="h-24 flex flex-col items-center justify-center gap-2 p-3 relative overflow-hidden"
                        style={{
                          background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`,
                        }}
                      >
                        {/* Accent dot preview in top-right corner */}
                        <div
                          className="absolute top-2 right-2 w-2 h-2 rounded-full shadow-lg"
                          style={{
                            backgroundColor: theme.accent,
                            boxShadow: `0 0 8px ${theme.accent}`,
                          }}
                        />

                        {/* Theme name */}
                        <div className="text-xs font-bold text-white/95 text-center leading-tight">
                          {theme.name}
                        </div>

                        {/* Selected indicator ring */}
                        {globalTheme === themeKey && (
                          <div
                            className="absolute inset-0 rounded-xl"
                            style={{
                              border: `2px solid ${theme.accent}`,
                            }}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="text-xs text-white/40 text-center pt-3 border-t border-white/5">
            Changes apply instantly
          </div>
        </div>
      )}
    </div>
  );
}
