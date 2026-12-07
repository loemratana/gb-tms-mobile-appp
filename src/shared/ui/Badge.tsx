import { Text, View } from "react-native";

import { Icon, type IconName } from "@/shared/ui/Icon";
import { toneColors, type Tone } from "@/shared/ui/theme";

type BadgeProps = {
  label: string;
  tone?: Tone;
  /** Override pill fill and label tone while keeping the dot/icon accent from `tone`. */
  surfaceTone?: Tone;
  /** Leading status dot (statuses). */
  hasDot?: boolean;
  /** Leading icon instead of a dot (e.g. flag for priority). */
  icon?: IconName;
};

/** Status / priority / role tag: light fill, coloured dot or icon, darker text. */
export function Badge({ label, tone = "neutral", surfaceTone, hasDot = false, icon }: BadgeProps) {
  const accent = toneColors[tone];
  const surface = toneColors[surfaceTone ?? tone];

  return (
    <View
      className="flex-row items-center gap-1.5 self-start rounded-full px-2.5 py-1"
      style={{ backgroundColor: surface.subtle }}
    >
      {icon ? (
        <Icon name={icon} size={11} color={accent.color} />
      ) : hasDot ? (
        <View className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent.color }} />
      ) : null}
      <Text className="text-micro font-semibold" style={{ color: surface.fg }} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}
