// Comprehensive Global Theme System - All CSS Variables

export const THEME_PRESETS = {
  electricPurple: {
    name: "Electric Purple",
    vars: {
      // Primary colors
      "--accent": "#a259ff",
      "--accent-glow": "rgba(162,89,255,0.4)",
      "--hologram": "#a259ff",
      "--bg-primary": "#080411",
      "--bg-secondary": "#130826",
      "--text-primary": "#f3e8ff",
      "--text-secondary": "rgba(243,232,255,0.7)",
      // Card styling
      "--card-bg": "rgba(162,89,255,0.06)",
      "--card-border": "rgba(162,89,255,0.18)",
      "--card-shadow": "0 0 25px rgba(162,89,255,0.15)",
      // Component colors
      "--sidebar-bg": "#080411",
      "--navbar-bg": "#130826",
      "--panel-bg": "rgba(162,89,255,0.06)",
      "--box-bg": "rgba(162,89,255,0.08)",
      "--box-border": "rgba(162,89,255,0.18)",
      "--box-shadow": "0 0 20px rgba(162,89,255,0.1)",
      // Gradients
      "--gradient-from": "#a259ff",
      "--gradient-via": "#a259ff",
      "--gradient-to": "#8a4dff",
    },
  },
  neonCyan: {
    name: "Neon Cyan",
    vars: {
      "--accent": "#00ffff",
      "--accent-glow": "rgba(0,255,255,0.4)",
      "--hologram": "#00ffff",
      "--bg-primary": "#050b12",
      "--bg-secondary": "#0b1320",
      "--text-primary": "#e2faff",
      "--text-secondary": "rgba(226,250,255,0.7)",
      "--card-bg": "rgba(0,255,255,0.06)",
      "--card-border": "rgba(0,255,255,0.18)",
      "--card-shadow": "0 0 25px rgba(0,255,255,0.15)",
      "--sidebar-bg": "#050b12",
      "--navbar-bg": "#0b1320",
      "--panel-bg": "rgba(0,255,255,0.06)",
      "--box-bg": "rgba(0,255,255,0.08)",
      "--box-border": "rgba(0,255,255,0.18)",
      "--box-shadow": "0 0 20px rgba(0,255,255,0.1)",
      "--gradient-from": "#00ffff",
      "--gradient-via": "#00ffff",
      "--gradient-to": "#00d9d9",
    },
  },
  aqua: {
    name: "Aqua",
    vars: {
      "--accent": "#2ee6d6",
      "--accent-glow": "rgba(46,230,214,0.4)",
      "--hologram": "#2ee6d6",
      "--bg-primary": "#021210",
      "--bg-secondary": "#07201b",
      "--text-primary": "#d7fffa",
      "--text-secondary": "rgba(215,255,250,0.7)",
      "--card-bg": "rgba(46,230,214,0.06)",
      "--card-border": "rgba(46,230,214,0.18)",
      "--card-shadow": "0 0 25px rgba(46,230,214,0.15)",
      "--sidebar-bg": "#021210",
      "--navbar-bg": "#07201b",
      "--panel-bg": "rgba(46,230,214,0.06)",
      "--box-bg": "rgba(46,230,214,0.08)",
      "--box-border": "rgba(46,230,214,0.18)",
      "--box-shadow": "0 0 20px rgba(46,230,214,0.1)",
      "--gradient-from": "#2ee6d6",
      "--gradient-via": "#2ee6d6",
      "--gradient-to": "#1accb8",
    },
  },
  forestGreen: {
    name: "Forest Green",
    vars: {
      "--accent": "#2ecc71",
      "--accent-glow": "rgba(46,204,113,0.35)",
      "--hologram": "#2ecc71",
      "--bg-primary": "#041008",
      "--bg-secondary": "#0a1d12",
      "--text-primary": "#e6fff0",
      "--text-secondary": "rgba(230,255,240,0.7)",
      "--card-bg": "rgba(46,204,113,0.06)",
      "--card-border": "rgba(46,204,113,0.18)",
      "--card-shadow": "0 0 25px rgba(46,204,113,0.15)",
      "--sidebar-bg": "#041008",
      "--navbar-bg": "#0a1d12",
      "--panel-bg": "rgba(46,204,113,0.06)",
      "--box-bg": "rgba(46,204,113,0.08)",
      "--box-border": "rgba(46,204,113,0.18)",
      "--box-shadow": "0 0 20px rgba(46,204,113,0.1)",
      "--gradient-from": "#2ecc71",
      "--gradient-via": "#2ecc71",
      "--gradient-to": "#27ae60",
    },
  },
  orange: {
    name: "Orange",
    vars: {
      "--accent": "#ff9f43",
      "--accent-glow": "rgba(255,159,67,0.35)",
      "--hologram": "#ff9f43",
      "--bg-primary": "#140d03",
      "--bg-secondary": "#1a1204",
      "--text-primary": "#fff4e6",
      "--text-secondary": "rgba(255,244,230,0.7)",
      "--card-bg": "rgba(255,159,67,0.06)",
      "--card-border": "rgba(255,159,67,0.18)",
      "--card-shadow": "0 0 25px rgba(255,159,67,0.15)",
      "--sidebar-bg": "#140d03",
      "--navbar-bg": "#1a1204",
      "--panel-bg": "rgba(255,159,67,0.06)",
      "--box-bg": "rgba(255,159,67,0.08)",
      "--box-border": "rgba(255,159,67,0.18)",
      "--box-shadow": "0 0 20px rgba(255,159,67,0.1)",
      "--gradient-from": "#ff9f43",
      "--gradient-via": "#ff9f43",
      "--gradient-to": "#ff8c1a",
    },
  },
};

// Legacy support: keep box themes for backwards compatibility
export const BOX_THEMES = {
  frostedGlass: { name: "Frosted Glass" },
  matteNavy: { name: "Matte Navy" },
  carbonFiber: { name: "Carbon Fiber" },
  roseQuartz: { name: "Rose Quartz" },
  deepSpace: { name: "Deep Space" },
};

export const GLOBAL_THEMES = THEME_PRESETS;

export function applyBoxTheme(themeName: string) {
  // Legacy function - no-op (box themes deprecated in favor of global themes)
  localStorage.setItem("box-theme", themeName);
}

export function applyGlobalTheme(themeName: string) {
  const theme = GLOBAL_THEMES[themeName as keyof typeof GLOBAL_THEMES];
  if (!theme) return;

  // Apply ALL CSS variables at once for instant global theme change
  Object.entries(theme.vars).forEach(([key, value]) => {
    document.documentElement.style.setProperty(key, value);
  });
  localStorage.setItem("global-theme", themeName);
}

export function loadSavedThemes() {
  if (typeof window === "undefined") return;
  
  // Get saved global theme or use default
  const savedGlobal = localStorage.getItem("global-theme");
  const defaultGlobal = savedGlobal || "electricPurple";
  
  // Apply global theme (applies ALL CSS variables)
  applyGlobalTheme(defaultGlobal);
  
  // Ensure default is saved to localStorage
  localStorage.setItem("global-theme", defaultGlobal);
}

export function getSavedBoxTheme() {
  return localStorage.getItem("box-theme") || "frostedGlass";
}

export function getSavedGlobalTheme() {
  return localStorage.getItem("global-theme") || "electricPurple";
}
