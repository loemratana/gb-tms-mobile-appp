import { MaterialSymbols_400Regular } from "@expo-google-fonts/material-symbols/400Regular";
import { MaterialSymbols_400Regular_Filled } from "@expo-google-fonts/material-symbols/400Regular_Filled";
import type { FontFamilyDefinition } from "expo-font";

import { MATERIAL_SYMBOLS_FILLED, MATERIAL_SYMBOLS_OUTLINED } from "@/shared/ui/materialSymbolFonts";

/**
 * Android only: the Material Symbols fonts the `Icon` component draws with. Loaded with the app font
 * behind the launch splash, so icons are never blank on first draw. iOS uses SF Symbols instead
 * (see platformFonts.ts), so these files stay out of the iOS bundle.
 */
export const PLATFORM_FONTS: FontFamilyDefinition[] = [
  { fontFamily: MATERIAL_SYMBOLS_OUTLINED, fontDefinitions: [{ path: MaterialSymbols_400Regular, weight: 400 }] },
  { fontFamily: MATERIAL_SYMBOLS_FILLED, fontDefinitions: [{ path: MaterialSymbols_400Regular_Filled, weight: 400 }] },
];
