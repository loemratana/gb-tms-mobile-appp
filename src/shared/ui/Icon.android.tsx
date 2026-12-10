import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text } from "react-native";

import { ICON_MAP } from "./iconMap";
import { DEFAULT_ICON_SIZE, type IconProps } from "./Icon.types";
import { MATERIAL_SYMBOLS_FILLED, MATERIAL_SYMBOLS_OUTLINED } from "./materialSymbolFonts";
import { MATERIAL_SYMBOL_GLYPHS } from "./materialSymbolGlyphs";

/**
 * Android: Material Symbols, the icon set Material 3 apps use — outlined by default, filled where
 * the iOS glyph is filled. Drawn straight from the font (preloaded behind the launch splash), so an
 * icon is never blank on its first frame.
 */
export function Icon({ name, size = DEFAULT_ICON_SIZE, color, style, accessibilityLabel }: IconProps) {
  const glyph = ICON_MAP[name];
  const codepoint = glyph ? MATERIAL_SYMBOL_GLYPHS[glyph.md] : undefined;

  if (!glyph || glyph.isIoniconEverywhere || codepoint === undefined) {
    return <Ionicons name={name} size={size} color={color} style={style} accessibilityLabel={accessibilityLabel} />;
  }

  return (
    <Text
      style={[
        styles.glyph,
        {
          fontFamily: glyph.isFilled ? MATERIAL_SYMBOLS_FILLED : MATERIAL_SYMBOLS_OUTLINED,
          fontSize: size,
          lineHeight: size,
          width: size,
          height: size,
          color,
        },
        style,
      ]}
      // An icon's size is set by the layout; it shouldn't grow with the user's text-size setting.
      allowFontScaling={false}
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? "yes" : "no-hide-descendants"}
    >
      {String.fromCodePoint(codepoint)}
    </Text>
  );
}

const styles = StyleSheet.create({
  // Material Symbols sit in a square em box; these keep the glyph centred in exactly `size` points.
  glyph: { textAlign: "center", textAlignVertical: "center", includeFontPadding: false },
});
