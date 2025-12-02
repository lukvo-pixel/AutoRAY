import { createContext, useContext, useEffect, useState } from "react";
import { ThemeName, THEMES, DEFAULT_THEME } from "./themes";

interface ThemeContextType {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  themes: typeof THEMES;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>(DEFAULT_THEME);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as ThemeName | null;
    const initialTheme = (savedTheme && THEMES[savedTheme]) ? savedTheme : DEFAULT_THEME;
    
    setThemeState(initialTheme);
    applyTheme(initialTheme);
    setMounted(true);
  }, []);

  const setTheme = (newTheme: ThemeName) => {
    setThemeState(newTheme);
    applyTheme(newTheme);
    localStorage.setItem("theme", newTheme);
  };

  const applyTheme = (themeName: ThemeName) => {
    const themeColors = THEMES[themeName].colors;
    const root = document.documentElement;
    
    root.setAttribute("data-theme", themeName);
    root.style.setProperty("--bg", themeColors.bg);
    root.style.setProperty("--panel", themeColors.panel);
    root.style.setProperty("--text", themeColors.text);
    root.style.setProperty("--muted", themeColors.muted);
    root.style.setProperty("--accent", themeColors.accent);
  };

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
