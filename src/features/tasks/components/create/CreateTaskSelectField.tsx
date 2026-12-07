import { Pressable, Text } from "react-native";

import { Icon, type IconName } from "@/shared/ui/Icon";
import { colors, getAndroidRipple, pressFeedback } from "@/shared/ui/theme";

/**
 * A tappable field that opens a picker sheet, showing the current choice.
 */
export function CreateTaskSelectField({
  icon,
  iconColor,
  value,
  placeholder,
  accessibilityLabel,
  onPress,
}: {
  icon: IconName;
  /** Defaults to the muted field colour. */
  iconColor?: string;
  value: string | undefined;
  placeholder: string;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      android_ripple={getAndroidRipple()}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className={`h-12 flex-row items-center gap-2 rounded-xl border border-line bg-field px-3.5 ${
        pressFeedback.showsPressedHighlight ? "active:bg-subtle" : ""
      }`}
    >
      <Icon name={icon} size={18} color={iconColor ?? colors.textMuted} />
      <Text
        className={`flex-1 text-body-sm ${value ? "font-semibold text-fg" : "text-fg-soft"}`}
        numberOfLines={1}
      >
        {value ?? placeholder}
      </Text>
      <Icon name="chevron-down" size={16} color={colors.textMuted} />
    </Pressable>
  );
}
