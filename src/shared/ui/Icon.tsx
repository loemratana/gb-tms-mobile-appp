import Ionicons from "@expo/vector-icons/Ionicons";

import { DEFAULT_ICON_SIZE, type IconProps } from "./Icon.types";

/**
 * One icon API for every platform. Metro picks `Icon.ios.tsx` (SF Symbols) or `Icon.android.tsx`
 * (Material icons); this file is the web/default build and the type the rest of the app sees.
 *
 * Usage: `<Icon name="trash-outline" size={18} color={colors.danger} />`
 */
export function Icon({ name, size = DEFAULT_ICON_SIZE, color, style, accessibilityLabel }: IconProps) {
  return <Ionicons name={name} size={size} color={color} style={style} accessibilityLabel={accessibilityLabel} />;
}

export type { IconProps } from "./Icon.types";
export type { IconName } from "./iconMap";
