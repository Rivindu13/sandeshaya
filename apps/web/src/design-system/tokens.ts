/**
 * Sandeshaya Design System Tokens
 * Source: Sandeshaya National Digital News Platform Design Specification & Figma Tokens
 */

export const colors = {
  // Brand Primary: National Editorial Crimson
  brand: {
    50: "#fff1f2",
    100: "#ffe4e6",
    200: "#fecdd3",
    300: "#fda4af",
    400: "#fb7185",
    500: "#f43f5e",
    600: "#e11d48",
    700: "#be123c",
    800: "#9f1239",
    900: "#881337",
    primary: "#b91c1c", // Canonical Brand Crimson
    primaryHover: "#991b1b",
    primaryActive: "#7f1d1d",
    primarySubtle: "#fee2e2",
  },

  // Category Color Palette (Editorial signature accents)
  categories: {
    politics: {
      accent: "#b91c1c", // Crimson Red
      bg: "#fef2f2",
      text: "#991b1b",
    },
    economy: {
      accent: "#1d4ed8", // Deep Royal Blue
      bg: "#eff6ff",
      text: "#1e40af",
    },
    sports: {
      accent: "#047857", // Emerald Green
      bg: "#ecfdf5",
      text: "#065f46",
    },
    technology: {
      accent: "#0891b2", // Cyan / Slate Blue
      bg: "#ecfeff",
      text: "#0e7490",
    },
    world: {
      accent: "#475569", // Slate Charcoal
      bg: "#f8fafc",
      text: "#334155",
    },
    entertainment: {
      accent: "#d97706", // Amber / Warm Ochre
      bg: "#fffbeb",
      text: "#b45309",
    },
    editorial: {
      accent: "#831843", // Maroon / Burgundy
      bg: "#fdf2f8",
      text: "#701a75",
    },
  },

  // Semantic Status Colors
  semantic: {
    success: {
      base: "#059669",
      bg: "#ecfdf5",
      text: "#065f46",
      border: "#a7f3d0",
    },
    warning: {
      base: "#d97706",
      bg: "#fffbeb",
      text: "#92400e",
      border: "#fde68a",
    },
    error: {
      base: "#dc2626",
      bg: "#fef2f2",
      text: "#991b1b",
      border: "#fecaca",
    },
    info: {
      base: "#2563eb",
      bg: "#eff6ff",
      text: "#1e40af",
      border: "#bfdbfe",
    },
  },

  // Neutral Color Palette
  neutrals: {
    white: "#ffffff",
    black: "#000000",
    surface: "#f8fafc",
    card: "#ffffff",
    border: "#e2e8f0",
    borderSubtle: "#f1f5f9",
    textPrimary: "#0f172a",
    textSecondary: "#475569",
    textMuted: "#64748b",
    textDisabled: "#94a3b8",
  },
} as const;

export const typography = {
  fontFamilies: {
    sans: 'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans Sinhala", sans-serif',
    mono: "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    sinhalaDisplay: '"Noto Serif Sinhala", "FMAbhaya", Georgia, serif',
  },
  fontWeights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  },
  fontSizes: {
    micro: "0.6875rem", // 11px
    caption: "0.75rem", // 12px
    sm: "0.875rem", // 14px
    base: "1rem", // 16px
    lg: "1.125rem", // 18px
    xl: "1.25rem", // 20px
    "2xl": "1.5rem", // 24px
    "3xl": "1.875rem", // 30px
    "4xl": "2.25rem", // 36px
    "5xl": "3rem", // 48px
  },
  lineHeights: {
    none: "1",
    tight: "1.15",
    snug: "1.25",
    normal: "1.5",
    relaxed: "1.625",
    loose: "1.75",
  },
  letterSpacing: {
    tighter: "-0.05em",
    tight: "-0.025em",
    normal: "0em",
    wide: "0.025em",
    wider: "0.05em",
    widest: "0.25em", // Masthead uppercase tracking
  },
} as const;

export const spacing = {
  0: "0px",
  1: "0.25rem", // 4px
  2: "0.5rem", // 8px
  3: "0.75rem", // 12px
  4: "1rem", // 16px
  5: "1.25rem", // 20px
  6: "1.5rem", // 24px
  8: "2rem", // 32px
  10: "2.5rem", // 40px
  12: "3rem", // 48px
  16: "4rem", // 64px
  20: "5rem", // 80px
  24: "6rem", // 96px
} as const;

export const radii = {
  none: "0px",
  xs: "0.125rem", // 2px (badges, pills)
  sm: "0.25rem", // 4px (buttons, inputs)
  md: "0.375rem", // 6px (cards)
  lg: "0.5rem", // 8px (modals, dialogs)
  xl: "0.75rem", // 12px (featured containers)
  "2xl": "1rem", // 16px (large banners)
  full: "9999px", // Rounded pills
} as const;

export const shadows = {
  none: "none",
  xs: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
  sm: "0 1px 3px 0 rgba(0, 0, 0, 0.08), 0 1px 2px 0 rgba(0, 0, 0, 0.04)",
  md: "0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -1px rgba(0, 0, 0, 0.04)",
  lg: "0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.03)",
  xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
  inner: "inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)",
} as const;

export const breakpoints = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
} as const;

export const containers = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px", // max-w-7xl canonical page container
} as const;

export const transitions = {
  fast: "100ms cubic-bezier(0.4, 0, 0.2, 1)",
  normal: "150ms cubic-bezier(0.4, 0, 0.2, 1)",
  slow: "300ms cubic-bezier(0.4, 0, 0.2, 1)",
} as const;

export const zIndex = {
  base: 0,
  elevated: 10,
  stickyNav: 30,
  dropdown: 40,
  drawer: 50,
  modal: 60,
  toast: 70,
} as const;
