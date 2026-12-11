// ============================================================================
// THEME: the single source of truth for every styling token.
//
// The app is intentionally NAMELESS (no wordmark, glyph-only brand mark).
// These values are injected onto :root as CSS custom properties by
// applyTheme() (called from main.jsx BEFORE React renders, so there is no
// flash of unstyled color/font).
//
// Do NOT hardcode colors, fonts, radii or easings in any component.
// Read them from the CSS variables below, or import this file in JS.
// ============================================================================

// ---- Dark Glass + Green palette -------------------------------------------
export const colors = {
  // Backgrounds: green-tinted black. Depth comes from lightness, never shadow.
  bgPage: "#070A06", // app shell, near-black
  bgSurface1: "#0E120D", // main panels / cards
  bgSurface2: "#151A13", // raised cards, inputs, pills
  bgSurface3: "#1C2219", // hover / active surface
  bgOuter: "#7F8C78", // optional sage backdrop behind the app frame

  // Accent: the ONLY saturated color. One accent per screen region.
  accent: "#6DCF1F",
  accentHover: "#7FE02B",
  accentPress: "#58B515",
  accentSoft: "rgba(109, 207, 31, 0.14)",
  accentGlow: "rgba(109, 207, 31, 0.45)",
  accentOn: "#06130A", // text/icons ON green (dark, never white)

  // Secondary data colors: charts and deltas only, used sparingly.
  dataPink: "#EE6C9A",
  dataAmber: "#F2B544",

  // Text: lifted in luminance so small type stays legible over glass.
  textPrimary: "#FFFFFF",
  textSecondary: "#BEC7BA",
  textMuted: "#9EA795",
  textFaint: "#767F70",

  // Borders
  borderSubtle: "rgba(255,255,255,0.06)",
  borderDefault: "rgba(255,255,255,0.10)",
  borderStrong: "rgba(255,255,255,0.18)",

  // Semantic shortcuts
  success: "#6DCF1F",
  danger: "#EE6C9A",
};

// ---- Typography -----------------------------------------------------------
// Terminus (bitmap-lineage monospace) drives the whole app: it is the
// "robot / terminator / dark-age terminal" voice the brand is built on.
export const fonts = {
  display: "'Terminus', ui-monospace, 'SFMono-Regular', Menlo, monospace",
  body: "'Terminus', ui-monospace, 'SFMono-Regular', Menlo, monospace",
  mono: "'Terminus', ui-monospace, 'SFMono-Regular', Menlo, monospace",
};

export const radius = {
  sm: "12px",
  md: "20px",
  lg: "28px",
  xl: "36px",
  pill: "999px",
};

export const spacing = {
  xs: "4px",
  sm: "8px",
  md: "16px",
  lg: "24px",
  xl: "32px",
};

export const ease = {
  spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  out: "cubic-bezier(0.22, 1, 0.36, 1)",
};

// ---- Imagery --------------------------------------------------------------
// Drop your own renders in client/public/images/ using these exact names and
// they light up everywhere in the UI.
export const images = {
  hero: "/images/hero-grid.webp",
  tier10k: "/images/tier-10k.webp",
  tier25k: "/images/tier-25k.webp",
  tier50k: "/images/tier-50k.webp",
  tier100k: "/images/tier-100k.webp",
  ready: "/images/ready-core.webp",
};

// ---- CSS variable bridge --------------------------------------------------
export const cssVariables = {
  "--bg-page": colors.bgPage,
  "--bg-surface-1": colors.bgSurface1,
  "--bg-surface-2": colors.bgSurface2,
  "--bg-surface-3": colors.bgSurface3,
  "--bg-outer": colors.bgOuter,

  "--accent": colors.accent,
  "--accent-hover": colors.accentHover,
  "--accent-press": colors.accentPress,
  "--accent-soft": colors.accentSoft,
  "--accent-glow": colors.accentGlow,
  "--accent-on": colors.accentOn,

  "--data-pink": colors.dataPink,
  "--data-amber": colors.dataAmber,

  "--text-primary": colors.textPrimary,
  "--text-secondary": colors.textSecondary,
  "--text-muted": colors.textMuted,
  "--text-faint": colors.textFaint,

  "--border-subtle": colors.borderSubtle,
  "--border-default": colors.borderDefault,
  "--border-strong": colors.borderStrong,

  "--success": colors.success,
  "--danger": colors.danger,

  "--font-display": fonts.display,
  "--font-body": fonts.body,
  "--font-mono": fonts.mono,

  "--r-sm": radius.sm,
  "--r-md": radius.md,
  "--r-lg": radius.lg,
  "--r-xl": radius.xl,
  "--r-pill": radius.pill,

  "--sp-xs": spacing.xs,
  "--sp-sm": spacing.sm,
  "--sp-md": spacing.md,
  "--sp-lg": spacing.lg,
  "--sp-xl": spacing.xl,

  "--ease-spring": ease.spring,
  "--ease-out": ease.out,
};

/** Inject the token set onto :root. Idempotent, safe to call more than once. */
export function applyTheme() {
  const root = document.documentElement;
  Object.entries(cssVariables).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
}

const brand = {
  name: "", // intentionally nameless
  tagline: "Simulated funds. Real MetaTrader 5.",
  colors,
  fonts,
  radius,
  spacing,
  ease,
  images,
  cssVariables,
  applyTheme,
};

export default brand;
