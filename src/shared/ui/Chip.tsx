import { Pressable, Text, View } from "react-native";

import { colors, getAndroidRipple, layout } from "@/shared/ui/theme";

type ChipProps = {
  label: string;
  /** Optional dot colour (e.g. a status) when `hasDot` is on. */
  color?: string;
  count?: number;
  isActive?: boolean;
  hasDot?: boolean;
  /** Kept for existing callers; both render the same quiet style now. */
  selectedVariant?: "soft" | "solid";
  onPress?: () => void;
};

/**
 * A filter pill: white with a fine edge at rest (reads on white and grey grounds), ink when selected (the Linear / Things look). Counts sit in a
 * muted tone beside the label. Colour stays out of filters so it can mean something elsewhere.
 */
export function Chip({ label, color, count, isActive = false, hasDot = false, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      android_ripple={getAndroidRipple(isActive ? "solid" : "surface")}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={typeof count === "number" ? `${label}, ${count}` : label}
      hitSlop={{ top: 6, bottom: 6 }}
      className={`flex-row items-center overflow-hidden rounded-full border px-3 ${
        isActive ? "border-brand bg-brand" : "border-line bg-surface active:bg-field"
      }`}
      style={{ height: layout.segmentHeight }}
    >
      {hasDot ? (
        <View
          className="mr-1.5 h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: isActive ? colors.textInverse : (color ?? colors.textMuted) }}
        />
      ) : null}
      <Text className={`text-caption font-semibold ${isActive ? "text-fg-inverse" : "text-fg-sub"}`} numberOfLines={1}>
        {label}
      </Text>
      {typeof count === "number" ? (
        <Text className={`ml-1 text-caption ${isActive ? "text-fg-inverse/80" : "text-fg-soft"}`}>{count}</Text>
      ) : null}
    </Pressable>
  );
}
