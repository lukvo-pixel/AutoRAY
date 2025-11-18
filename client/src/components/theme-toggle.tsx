import { Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useEffect, useState } from "react";

type Theme = "cyberpunk" | "ocean" | "sunset" | "matrix" | "purple";

const themes = [
  { id: "cyberpunk" as Theme, name: "Cyberpunk", color: "rgb(0, 212, 255)" },
  { id: "ocean" as Theme, name: "Ocean Blue", color: "rgb(59, 130, 246)" },
  { id: "sunset" as Theme, name: "Sunset", color: "rgb(251, 146, 60)" },
  { id: "matrix" as Theme, name: "Matrix", color: "rgb(34, 197, 94)" },
  { id: "purple" as Theme, name: "Purple Haze", color: "rgb(168, 85, 247)" },
];

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("cyberpunk");

  useEffect(() => {
    const stored = localStorage.getItem("app-theme") as Theme;
    if (stored && themes.find(t => t.id === stored)) {
      setTheme(stored);
      applyTheme(stored);
    } else {
      applyTheme("cyberpunk");
    }
  }, []);

  const applyTheme = (newTheme: Theme) => {
    // Remove all theme classes
    document.documentElement.classList.remove(...themes.map(t => `theme-${t.id}`));
    // Add new theme class
    document.documentElement.classList.add(`theme-${newTheme}`);
  };

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem("app-theme", newTheme);
    applyTheme(newTheme);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          data-testid="button-theme-toggle"
          className="hover-elevate active-elevate-2"
        >
          <Palette className="h-5 w-5" />
          <span className="sr-only">Change theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Theme</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {themes.map((t) => (
          <DropdownMenuItem
            key={t.id}
            onClick={() => handleThemeChange(t.id)}
            data-testid={`menuitem-theme-${t.id}`}
            className="cursor-pointer flex items-center gap-2"
          >
            <div 
              className="h-4 w-4 rounded-full border border-white/20" 
              style={{ backgroundColor: t.color }}
            />
            <span className="flex-1">{t.name}</span>
            {theme === t.id && (
              <div className="h-2 w-2 rounded-full bg-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
