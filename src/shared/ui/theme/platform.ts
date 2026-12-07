import { Platform, type PressableAndroidRippleConfig } from "react-native";

import { colors, withAlpha } from "./colors";

/**
 * Where iOS (Human Interface Guidelines) and Android (Material Design 3) differ in how a control
 * looks or responds. Shared components read these instead of checking `Platform.OS` themselves,
 * so a screen never needs to know which platform it runs on.
 */
const isAndroid = Platform.OS === "android";

/** Control shapes: Material 3 buttons are fully rounded pills; iOS uses rounded rectangles. */
export const controlShape = {
  /** Tailwind class for a button's corners. */
  buttonRadiusClass: isAndroid ? "rounded-full" : "rounded-xl",
  /** The same radius in points, for clipping the Android ripple to the button's shape. */
  buttonRadius: isAndroid ? 999 : 12,
  /** Floating action button corner radius as a fraction of its size: M3 FABs are rounded squares. */
  fabRadiusRatio: isAndroid ? 16 / 56 : 0.5,
} as const;

/**
 * Pushed-screen headers. iOS centres the title in the navigation bar; a Material 3 top app bar
 * puts the title after the back arrow. Neither draws a bottom border.
 */
export const stackHeaderStyle = {
  isTitleCentered: !isAndroid,
} as const;

/**
 * Press feedback. Android shows a Material ripple; iOS darkens the control while it's held.
 * Components show their `pressed` colour only when `showsPressedHighlight` is true.
 */
export const pressFeedback = {
  showsPressedHighlight: !isAndroid,
} as const;

/** What the ripple is drawn over: a solid brand/colour fill, or a plain surface. */
export type RippleSurface = "solid" | "surface";

/**
 * The Material ripple for a pressable, or undefined on iOS (where Pressable ignores it anyway).
 * Call it on render: the surface ripple colour follows the light/dark scheme.
 */
export function getAndroidRipple(
  surface: RippleSurface = "surface",
  options: { isBorderless?: boolean; radius?: number } = {},
): PressableAndroidRippleConfig | undefined {
  if (!isAndroid) return undefined;
  return {
    color: surface === "solid" ? "rgba(255, 255, 255, 0.24)" : withAlpha(colors.text, 0.12),
    borderless: options.isBorderless ?? false,
    radius: options.radius,
    foreground: true,
  };
}
