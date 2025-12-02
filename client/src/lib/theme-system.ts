// Complete Theme System for AutoRAY
export interface ThemeDefinition {
  name: string;
  accent: string;
  sidebarBg: string;
  navbarBg: string;
  panelBg: string;
  glow: string;
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
}

export const THEMES: Record<string, ThemeDefinition> = {
  neon: {
    name: "Neon Cyan",
    accent: "#3BA4FF",
    sidebarBg: "#071018",
    navbarBg: "#0A1420",
    panelBg: "#0D1826",
    glow: "rgba(59, 164, 255, 0.55)",
    gradientFrom: "#00B4E5",
    gradientVia: "#1AD9FF",
    gradientTo: "#3BA4FF",
  },
  purple: {
    name: "Electric Purple",
    accent: "#A45BFF",
    sidebarBg: "#0F0A18",
    navbarBg: "#170F25",
    panelBg: "#1F1533",
    glow: "rgba(164, 91, 255, 0.55)",
    gradientFrom: "#9A4DFF",
    gradientVia: "#B576FF",
    gradientTo: "#D4A5FF",
  },
  pink: {
    name: "Hot Pink",
    accent: "#FF5BC2",
    sidebarBg: "#180612",
    navbarBg: "#2A0C1E",
    panelBg: "#38122A",
    glow: "rgba(255, 91, 194, 0.55)",
    gradientFrom: "#FF1493",
    gradientVia: "#FF5BC2",
    gradientTo: "#FF8FDB",
  },
  aqua: {
    name: "Aqua",
    accent: "#4BFFEA",
    sidebarBg: "#041514",
    navbarBg: "#0A2624",
    panelBg: "#0F2F2D",
    glow: "rgba(75, 255, 234, 0.55)",
    gradientFrom: "#00FFE0",
    gradientVia: "#2FFFED",
    gradientTo: "#5CFFF7",
  },
  green: {
    name: "Forest Green",
    accent: "#00FF9C",
    sidebarBg: "#04130C",
    navbarBg: "#062017",
    panelBg: "#0A2F22",
    glow: "rgba(0, 255, 156, 0.55)",
    gradientFrom: "#00FF88",
    gradientVia: "#00FF9C",
    gradientTo: "#33FFAA",
  },
  orange: {
    name: "Orange",
    accent: "#FF6A3D",
    sidebarBg: "#1A0E08",
    navbarBg: "#2A160E",
    panelBg: "#3A1E14",
    glow: "rgba(255, 106, 61, 0.55)",
    gradientFrom: "#FF5522",
    gradientVia: "#FF6A3D",
    gradientTo: "#FF8855",
  },
};

export function applyTheme(themeName: string) {
  const theme = THEMES[themeName];
  if (!theme) return;

  const root = document.documentElement;
  root.style.setProperty("--accent", theme.accent);
  root.style.setProperty("--sidebar-bg", theme.sidebarBg);
  root.style.setProperty("--navbar-bg", theme.navbarBg);
  root.style.setProperty("--panel-bg", theme.panelBg);
  root.style.setProperty("--glow", theme.glow);
  root.style.setProperty("--gradient-from", theme.gradientFrom);
  root.style.setProperty("--gradient-via", theme.gradientVia);
  root.style.setProperty("--gradient-to", theme.gradientTo);

  localStorage.setItem("autoray-theme", themeName);
}

export function loadSavedTheme() {
  if (typeof window === "undefined") return;
  const saved = localStorage.getItem("autoray-theme");
  if (saved && THEMES[saved]) {
    applyTheme(saved);
  } else {
    applyTheme("neon");
  }
}

export function getThemeNames() {
  return Object.keys(THEMES);
}
