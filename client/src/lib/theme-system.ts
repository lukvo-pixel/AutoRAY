// Dual Theme System: Box Themes + Global Themes

export const BOX_THEMES = {
  frostedGlass: {
    name: "Frosted Glass",
    vars: {
      "--box-bg": "rgba(255,255,255,0.08)",
      "--box-border": "rgba(255,255,255,0.18)",
      "--box-shadow": "0 0 20px rgba(255,255,255,0.1)",
    },
  },
  matteNavy: {
    name: "Matte Navy",
    vars: {
      "--box-bg": "#0f1628",
      "--box-border": "rgba(100,120,160,0.2)",
      "--box-shadow": "0 0 20px rgba(45,70,120,0.2)",
    },
  },
  carbonFiber: {
    name: "Carbon Fiber",
    vars: {
      "--box-bg": "#1a1a1a",
      "--box-border": "rgba(255,255,255,0.05)",
      "--box-shadow": "0px 0px 12px rgba(0,0,0,0.6)",
    },
  },
  roseQuartz: {
    name: "Rose Quartz",
    vars: {
      "--box-bg": "rgba(255,182,193,0.06)",
      "--box-border": "rgba(255,182,193,0.2)",
      "--box-shadow": "0 0 20px rgba(255,182,193,0.18)",
    },
  },
  deepSpace: {
    name: "Deep Space",
    vars: {
      "--box-bg": "rgba(20,10,40,0.5)",
      "--box-border": "rgba(150,120,255,0.22)",
      "--box-shadow": "0 0 25px rgba(120,80,255,0.3)",
    },
  },
};

export const GLOBAL_THEMES = {
  neonCyan: {
    name: "Neon Cyan",
    vars: {
      "--accent": "#00ffff",
      "--accent-glow": "rgba(0,255,255,0.4)",
      "--bg-primary": "#050b12",
      "--bg-secondary": "#0b1320",
      "--text-primary": "#e2faff",
      "--hologram": "#00ffff",
    },
  },
  electricPurple: {
    name: "Electric Purple",
    vars: {
      "--accent": "#a259ff",
      "--accent-glow": "rgba(162,89,255,0.4)",
      "--bg-primary": "#080411",
      "--bg-secondary": "#130826",
      "--text-primary": "#f3e8ff",
      "--hologram": "#a259ff",
    },
  },
  aqua: {
    name: "Aqua",
    vars: {
      "--accent": "#2ee6d6",
      "--accent-glow": "rgba(46,230,214,0.4)",
      "--bg-primary": "#021210",
      "--bg-secondary": "#07201b",
      "--text-primary": "#d7fffa",
      "--hologram": "#2ee6d6",
    },
  },
  forestGreen: {
    name: "Forest Green",
    vars: {
      "--accent": "#2ecc71",
      "--accent-glow": "rgba(46,204,113,0.35)",
      "--bg-primary": "#041008",
      "--bg-secondary": "#0a1d12",
      "--text-primary": "#e6fff0",
      "--hologram": "#2ecc71",
    },
  },
  orange: {
    name: "Orange",
    vars: {
      "--accent": "#ff9f43",
      "--accent-glow": "rgba(255,159,67,0.35)",
      "--bg-primary": "#140d03",
      "--bg-secondary": "#1a1204",
      "--text-primary": "#fff4e6",
      "--hologram": "#ff9f43",
    },
  },
};

export function applyBoxTheme(themeName: string) {
  const theme = BOX_THEMES[themeName as keyof typeof BOX_THEMES];
  if (!theme) return;

  Object.entries(theme.vars).forEach(([key, value]) => {
    document.documentElement.style.setProperty(key, value);
  });
  localStorage.setItem("box-theme", themeName);
}

export function applyGlobalTheme(themeName: string) {
  const theme = GLOBAL_THEMES[themeName as keyof typeof GLOBAL_THEMES];
  if (!theme) return;

  Object.entries(theme.vars).forEach(([key, value]) => {
    document.documentElement.style.setProperty(key, value);
  });
  localStorage.setItem("global-theme", themeName);
}

export function loadSavedThemes() {
  // Get saved themes or use defaults
  const savedGlobal = localStorage.getItem("global-theme");
  const savedBox = localStorage.getItem("box-theme");
  
  const defaultGlobal = savedGlobal || "neonCyan";
  const defaultBox = savedBox || "frostedGlass";
  
  // Apply themes immediately to document
  applyGlobalTheme(defaultGlobal);
  applyBoxTheme(defaultBox);
  
  // Ensure defaults are saved to localStorage
  localStorage.setItem("global-theme", defaultGlobal);
  localStorage.setItem("box-theme", defaultBox);
}

// Initialize themes immediately on script load (before React renders)
if (typeof window !== "undefined") {
  loadSavedThemes();
}

export function getSavedBoxTheme() {
  return localStorage.getItem("box-theme") || "frostedGlass";
}

export function getSavedGlobalTheme() {
  return localStorage.getItem("global-theme") || "neonCyan";
}
