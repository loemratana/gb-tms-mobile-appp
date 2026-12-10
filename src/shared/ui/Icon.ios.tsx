import Ionicons from "@expo/vector-icons/Ionicons";
import { SymbolView } from "expo-symbols";

import { ICON_MAP } from "./iconMap";
import { DEFAULT_ICON_SIZE, type IconProps } from "./Icon.types";

/** iOS: SF Symbols, the system's own glyphs (they match the font weight and Dynamic Type). */
export function Icon({ name, size = DEFAULT_ICON_SIZE, color, style, accessibilityLabel }: IconProps) {
  const glyph = ICON_MAP[name];
  const ionicon = (
    <Ionicons name={name} size={size} color={color} style={style} accessibilityLabel={accessibilityLabel} />
  );
  if (!glyph || glyph.isIoniconEverywhere) return ionicon;

  return (
    <SymbolView
      name={glyph.sf}
      size={size}
      tintColor={color}
      weight="medium"
      style={style}
      fallback={ionicon}
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
    />
  );
}
