import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Palette, Check } from "lucide-react";

type BackgroundTheme = "default" | "neon" | "cyberpunk" | "matrix" | "sunset";

const themes: Array<{ id: BackgroundTheme; name: string }> = [
  { id: "default", name: "Default" },
  { id: "neon", name: "Neon" },
  { id: "cyberpunk", name: "Cyberpunk" },
  { id: "matrix", name: "Matrix" },
  { id: "sunset", name: "Sunset" },
];

interface ThemeSelectorProps {
  currentTheme: BackgroundTheme;
  onThemeChange: (theme: BackgroundTheme) => void;
}

export function ThemeSelector({ currentTheme, onThemeChange }: ThemeSelectorProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2" data-testid="button-theme-selector">
          <Palette className="h-4 w-4" />
          <span className="hidden sm:inline text-xs">Theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {themes.map((theme) => (
          <DropdownMenuItem
            key={theme.id}
            onClick={() => onThemeChange(theme.id)}
            data-testid={`theme-option-${theme.id}`}
            className="flex items-center justify-between gap-3 min-w-[150px]"
          >
            <span>{theme.name}</span>
            {currentTheme === theme.id && <Check className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
