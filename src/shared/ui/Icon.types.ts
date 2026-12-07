import type { StyleProp, ViewStyle } from "react-native";

import type { IconName } from "./iconMap";

export type IconProps = {
  /** An Ionicons name — the app's icon vocabulary. Mapped to SF Symbols / Material icons in `iconMap.ts`. */
  name: IconName;
  /** Glyph size in points. */
  size?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
  /** Icons are decorative by default; set a label when the icon alone carries meaning. */
  accessibilityLabel?: string;
};

export const DEFAULT_ICON_SIZE = 20;
