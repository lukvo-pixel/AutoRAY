import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

type Mode = "light" | "dark";

export function ModeToggle() {
  const [mode, setMode] = useState<Mode>("dark");

  useEffect(() => {
    const stored = localStorage.getItem("app-mode") as Mode;
    if (stored === "light" || stored === "dark") {
      setMode(stored);
      applyMode(stored);
    } else {
      // Default to dark mode
      setMode("dark");
      applyMode("dark");
    }
  }, []);

  const applyMode = (newMode: Mode) => {
    if (newMode === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const toggleMode = () => {
    const newMode = mode === "light" ? "dark" : "light";
    setMode(newMode);
    localStorage.setItem("app-mode", newMode);
    applyMode(newMode);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleMode}
      data-testid="button-mode-toggle"
      className="hover-elevate active-elevate-2"
    >
      {mode === "light" ? (
        <Moon className="h-5 w-5" />
      ) : (
        <Sun className="h-5 w-5" />
      )}
      <span className="sr-only">Toggle light/dark mode</span>
    </Button>
  );
}
