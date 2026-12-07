import type { FontFamilyDefinition } from "expo-font";

/**
 * Fonts only one platform needs. iOS draws icons with the system's SF Symbols, so it loads nothing
 * extra; Android loads the Material Symbols fonts (platformFonts.android.ts).
 */
export const PLATFORM_FONTS: FontFamilyDefinition[] = [];
