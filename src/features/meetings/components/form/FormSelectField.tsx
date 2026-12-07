import { Pressable, Text } from "react-native";

import { Icon, type IconName } from "@/shared/ui/Icon";
import { colors, iconSize } from "@/shared/ui/theme";

type FormSelectFieldProps = {
  icon: IconName;
  value: string;
  placeholder?: string;
  accessibilityLabel: string;
  hasChevron?: boolean;
  hasError?: boolean;
  onPress: () => void;
};

/** Rounded field that opens a picker (date, time, room) instead of taking typed input. */
export function FormSelectField({
  icon,
  value,
  placeholder,
  accessibilityLabel,
  hasChevron = false,
  hasError = false,
  onPress,
}: FormSelectFieldProps) {
  const isEmpty = !value;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${accessibilityLabel}: ${value || placeholder || "not set"}`}
      className={`h-12 flex-row items-center gap-2.5 rounded-xl border bg-surface px-3.5 active:bg-field ${
        hasError ? "border-error" : "border-line"
      }`}
    >
      <Icon name={icon} size={iconSize.row} color={colors.brand} />
      <Text
        className={`min-w-0 flex-1 text-body ${isEmpty ? "text-fg-faint" : "font-medium text-fg"}`}
        numberOfLines={1}
      >
        {value || placeholder}
      </Text>
      {hasChevron ? <Icon name="chevron-down" size={iconSize.inline} color={colors.textMuted} /> : null}
    </Pressable>
  );
}
