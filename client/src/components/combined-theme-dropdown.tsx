import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Palette, Check, Sun, Moon } from "lucide-react";

type BackgroundTheme = "default" | "neon" | "cyberpunk" | "matrix" | "sunset";
type AccentColor = "cyberpunk" | "ocean" | "sunset" | "matrix" | "purple";
type ColorMode = "light" | "dark";

const uiThemes: Array<{ id: BackgroundTheme; name: string }> = [
  { id: "default", name: "Default" },
  { id: "neon", name: "Neon" },
  { id: "cyberpunk", name: "Cyberpunk" },
  { id: "matrix", name: "Matrix" },
  { id: "sunset", name: "Sunset" },
];

const accentColors: Array<{ id: AccentColor; name: string; color: string }> = [
  { id: "cyberpunk", name: "Cyberpunk Blue", color: "rgb(0, 212, 255)" },
  { id: "ocean", name: "Ocean Blue", color: "rgb(59, 130, 246)" },
  { id: "sunset", name: "Sunset Variant", color: "rgb(251, 146, 60)" },
  { id: "matrix", name: "Matrix Green", color: "rgb(34, 197, 94)" },
  { id: "purple", name: "Purple Haze", color: "rgb(168, 85, 247)" },
];

interface CombinedThemeDropdownProps {
  currentUITheme: BackgroundTheme;
  currentAccentColor: AccentColor;
  currentColorMode: ColorMode;
  onUIThemeChange: (theme: BackgroundTheme) => void;
  onAccentColorChange: (color: AccentColor) => void;
  onColorModeChange: (mode: ColorMode) => void;
}

export function CombinedThemeDropdown({
  currentUITheme,
  currentAccentColor,
  currentColorMode,
  onUIThemeChange,
  onAccentColorChange,
  onColorModeChange,
}: CombinedThemeDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 hover-elevate active-elevate-2"
          data-testid="button-combined-theme-dropdown"
        >
          <Palette className="h-4 w-4" />
          <span className="sr-only">Change theme and style</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {/* Light/Dark Mode Section */}
        <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Appearance
        </DropdownMenuLabel>
        <DropdownMenuItem
          onClick={() => onColorModeChange("light")}
          data-testid="menuitem-color-mode-light"
          className="flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Sun className="h-4 w-4" />
            <span className="text-sm">Light</span>
          </div>
          {currentColorMode === "light" && (
            <Check className="h-4 w-4 text-primary" />
          )}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => onColorModeChange("dark")}
          data-testid="menuitem-color-mode-dark"
          className="flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Moon className="h-4 w-4" />
            <span className="text-sm">Dark</span>
          </div>
          {currentColorMode === "dark" && (
            <Check className="h-4 w-4 text-primary" />
          )}
        </DropdownMenuItem>

        {/* Divider */}
        <DropdownMenuSeparator className="my-2" />

        {/* UI Themes Section */}
        <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          UI Themes
        </DropdownMenuLabel>
        {uiThemes.map((theme) => (
          <DropdownMenuItem
            key={theme.id}
            onClick={() => onUIThemeChange(theme.id)}
            data-testid={`menuitem-ui-theme-${theme.id}`}
            className="flex items-center justify-between gap-3 cursor-pointer"
          >
            <span className="text-sm">{theme.name}</span>
            {currentUITheme === theme.id && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}

        {/* Divider */}
        <DropdownMenuSeparator className="my-2" />

        {/* Color Styles Section */}
        <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Visual Styles
        </DropdownMenuLabel>
        {accentColors.map((color) => (
          <DropdownMenuItem
            key={color.id}
            onClick={() => onAccentColorChange(color.id)}
            data-testid={`menuitem-accent-${color.id}`}
            className="flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-2 flex-1">
              <div
                className="h-4 w-4 rounded-full border border-white/20"
                style={{ backgroundColor: color.color }}
              />
              <span className="text-sm">{color.name}</span>
            </div>
            {currentAccentColor === color.id && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
