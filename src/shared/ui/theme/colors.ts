import { assignDeep, getColorScheme, registerSchemeRefresher, themeTokens } from "./colorScheme";

/** Core palette — task-management-DESIGN_SYSTEM.md */

const lightPalette = {
  blue: {
    50: "#EFF6FF",
    100: "#DBEAFE",
    500: "#3B82F6",
    600: "#2563EB",
    700: "#1D4ED8",
  },
  green: {
    50: "#ECFDF5",
    100: "#D1FAE5",
    500: "#22C55E",
    600: "#16A34A",
  },
  amber: {
    50: "#FFFBEB",
    500: "#F59E0B",
    600: "#D97706",
  },
  red: {
    50: "#FEF2F2",
    500: "#EF4444",
    600: "#DC2626",
  },
  violet: {
    50: "#F5F3FF",
    500: "#8B5CF6",
  },
  gray: {
    50: "#F9FAFB",
    100: "#F3F4F6",
    200: "#E5E7EB",
    300: "#D1D5DB",
    400: "#9CA3AF",
    500: "#6B7280",
    600: "#4B5563",
    700: "#374151",
    900: "#111827",
  },
  slate: {
    900: "#0F172A",
    800: "#1E293B",
    700: "#334155",
    50: "#F8FAFC",
  },
  white: "#FFFFFF",
  black: "#000000",
  transparent: "transparent",
};

/**
 * Dark mode keeps each shade's *role*: the grey scale is flipped (50 is still the faintest fill,
 * 900 still the strongest text) and the light 50/100 tints become deep tints. Mid tones (500–700)
 * stay close, so accents look the same in both themes.
 */
const darkPalette: typeof lightPalette = {
  blue: { 50: "#172554", 100: "#1E3A8A", 500: "#3B82F6", 600: "#3B82F6", 700: "#60A5FA" },
  green: { 50: "#052E16", 100: "#14532D", 500: "#22C55E", 600: "#22C55E" },
  amber: { 50: "#451A03", 500: "#F59E0B", 600: "#F59E0B" },
  red: { 50: "#450A0A", 500: "#EF4444", 600: "#EF4444" },
  violet: { 50: "#2E1065", 500: "#8B5CF6" },
  gray: {
    50: "#111827",
    100: "#1F2937",
    200: "#374151",
    300: "#4B5563",
    400: "#6B7280",
    500: "#9CA3AF",
    600: "#D1D5DB",
    700: "#E5E7EB",
    900: "#F9FAFB",
  },
  slate: lightPalette.slate,
  white: lightPalette.white,
  black: lightPalette.black,
  transparent: lightPalette.transparent,
};

type PaletteTree = Parameters<typeof assignDeep>[0];

const paletteFor = (scheme: "light" | "dark") => (scheme === "dark" ? darkPalette : lightPalette);

/** The active palette. One object, refreshed in place when the phone switches light/dark. */
export const palette: typeof lightPalette = JSON.parse(JSON.stringify(paletteFor(getColorScheme())));

registerSchemeRefresher((scheme) => {
  assignDeep(palette as unknown as PaletteTree, paletteFor(scheme) as unknown as PaletteTree);
});

/**
 * Semantic colours for JS (icons, charts, `style={}`). Values come from
 * tokens.json — the same file tailwind.config.js reads — so classes and JS agree.
 * See docs/DESIGN_SYSTEM.md. Each value is a getter, so it always reads the active light/dark scheme.
 */
export const colors = {
  /** The one primary/brand colour: primary buttons, active states, progress. */
  get primary() {
    return themeTokens.brand.DEFAULT;
  },
  get brand() {
    return themeTokens.brand.DEFAULT;
  },
  get brandStrong() {
    return themeTokens.brand.strong;
  },
  get brandSubtle() {
    return themeTokens.brand.subtle;
  },
  get brandBorder() {
    return themeTokens.brand.border;
  },
  get managerAccent() {
    return themeTokens.brand.DEFAULT;
  },

  get success() {

    return themeTokens.success.DEFAULT;

  },
  get warning() {
    return themeTokens.warning.DEFAULT;
  },
  get danger() {
    return themeTokens.error.DEFAULT;
  },
  get info() {
    return themeTokens.info.DEFAULT;
  },

  get background() {

    return themeTokens.screen;

  },
  get surface() {
    return themeTokens.surface;
  },
  get card() {
    return themeTokens.surface;
  },
  get border() {
    return themeTokens.line.DEFAULT;
  },
  get borderStrong() {
    return themeTokens.line.strong;
  },
  get divider() {
    return themeTokens.line.soft;
  },
  get inputBg() {
    return themeTokens.field;
  },
  get mutedBg() {
    return themeTokens.subtle;
  },

  get text() {

    return themeTokens.fg.DEFAULT;

  },
  get textSecondary() {
    return themeTokens.fg.sub;
  },
  get textMuted() {
    return themeTokens.fg.soft;
  },
  get textSubtle() {
    return themeTokens.fg.faint;
  },
  get textInverse() {
    return themeTokens.fg.inverse;
  },

  get overlay() {
    return themeTokens.overlay;
  },
} as const;

export const priorityColors = {
  get low() {
    return themeTokens.fg.soft;
  },
  get medium() {
    return themeTokens.info.DEFAULT;
  },
  get high() {
    return themeTokens.warning.DEFAULT;
  },
  get urgent() {
    return themeTokens.error.DEFAULT;
  },
} as const;

export const taskStatusColors = {
  get todo() {
    return themeTokens.warning.DEFAULT;
  },
  get in_progress() {
    return themeTokens.info.DEFAULT;
  },
  get review() {
    return themeTokens.violet.DEFAULT;
  },
  get done() {
    return themeTokens.success.DEFAULT;
  },
  get cancelled() {
    return themeTokens.fg.soft;
  },
} as const;

export const roleAccentColors = {
  get admin() {
    return themeTokens.info.DEFAULT;
  },
  get manager() {
    return themeTokens.brand.DEFAULT;
  },
  get employee() {
    return themeTokens.fg.DEFAULT;
  },
} as const;


export type AppColors = typeof colors;
export type ColorToken = keyof AppColors;

/** React Native has no hex+alpha shorthand that works everywhere, so derive rgba from a #RRGGBB token. */
export function withAlpha(hex: string, alpha: number): string {
  const red = parseInt(hex.slice(1, 3), 16);
  const green = parseInt(hex.slice(3, 5), 16);
  const blue = parseInt(hex.slice(5, 7), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

/** Ink for text on a coloured fill: near-black, the same in light and dark mode. */
const DARK_INK = "#0F172A";
const LIGHT_INK = "#FFFFFF";

/** WCAG relative luminance of a #RRGGBB colour. */
function relativeLuminance(hex: string): number {
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** WCAG contrast ratio between two #RRGGBB colours (1–21). */
export function getContrastRatio(first: string, second: string): number {
  const [lighter, darker] = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * White or near-black text for a solid fill — whichever reads better. White on the green and amber
 * status fills is below WCAG AA (~3:1), so those get dark text; blue, violet and red keep white.
 */
export function getReadableTextColor(background: string): string {
  return getContrastRatio(background, LIGHT_INK) >= getContrastRatio(background, DARK_INK) ? LIGHT_INK : DARK_INK;
}
