import { Pressable, Text } from "react-native";

import { getAndroidRipple, layout } from "@/shared/ui/theme";

type DatePresetProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

/** A date preset pill, styled like the list's filter `Chip`: grey at rest, ink when selected. */
export function DatePreset({ label, active, onPress }: DatePresetProps) {
  return (
    <Pressable
      onPress={onPress}
      android_ripple={getAndroidRipple(active ? "solid" : "surface")}
      accessibilityRole="radio"
      accessibilityState={{ checked: active }}
      hitSlop={{ top: 6, bottom: 6 }}
      className={`items-center justify-center overflow-hidden rounded-full px-3.5 ${active ? "bg-fg" : "bg-subtle active:bg-line"}`}
      style={{ height: layout.segmentHeight }}
    >
      <Text className={`text-caption font-semibold ${active ? "text-fg-inverse" : "text-fg-sub"}`} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}
