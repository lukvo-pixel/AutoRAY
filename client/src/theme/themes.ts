export type ThemeName = "midnight" | "aqua" | "electric" | "sunset" | "forest";

export interface Theme {
  label: string;
  previewColor: string;
  colors: {
    bg: string;
    panel: string;
    text: string;
    muted: string;
    accent: string;
  };
}

export const THEMES: Record<ThemeName, Theme> = {
  midnight: {
    label: "Midnight",
    previewColor: "#22d3ee",
    colors: {
      bg: "#0b1020",
      panel: "#11182c",
      text: "#e6eaff",
      muted: "#2a344e",
      accent: "#22d3ee",
    },
  },
  aqua: {
    label: "Aqua",
    previewColor: "#0ea5a5",
    colors: {
      bg: "#031f23",
      panel: "#062e33",
      text: "#e6fffb",
      muted: "#11484e",
      accent: "#0ea5a5",
    },
  },
  electric: {
    label: "Electric",
    previewColor: "#7c3aed",
    colors: {
      bg: "#120a1f",
      panel: "#1a0f2f",
      text: "#f3e8ff",
      muted: "#2b1a47",
      accent: "#7c3aed",
    },
  },
  sunset: {
    label: "Sunset",
    previewColor: "#ea580c",
    colors: {
      bg: "#190c06",
      panel: "#231109",
      text: "#fff1e6",
      muted: "#3a2013",
      accent: "#ea580c",
    },
  },
  forest: {
    label: "Forest",
    previewColor: "#166534",
    colors: {
      bg: "#0b130d",
      panel: "#0f1b12",
      text: "#ecfdf5",
      muted: "#1f2b21",
      accent: "#166534",
    },
  },
};

export const DEFAULT_THEME: ThemeName = "midnight";

export const THEME_NAMES = Object.keys(THEMES) as ThemeName[];
