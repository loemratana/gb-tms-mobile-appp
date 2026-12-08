import { Pressable, Text, View } from "react-native";

import { Icon, type IconName } from "@/shared/ui/Icon";
import { colors, getAndroidRipple, pressFeedback } from "@/shared/ui/theme";

type TaskPickerFieldProps = {
  icon: IconName;
  value: string | undefined;
  placeholder: string;
  /** Second line under the value, e.g. how the assignees work on it. */
  hint?: string;
  error?: string;
  accessibilityLabel: string;
  onClear?: () => void;
  onPress: () => void;
};

/** A boxed, tappable field that opens a picker; matches `TextField`'s border, radius and height. */
export function TaskPickerField({
  icon,
  value,
  placeholder,
  hint,
  error,
  accessibilityLabel,
  onClear,
  onPress,
}: TaskPickerFieldProps) {
  const hasValue = Boolean(value);

  return (
    <View>
      <Pressable
        onPress={onPress}
        android_ripple={getAndroidRipple()}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        className={`min-h-12 flex-row items-center gap-3 rounded-xl border bg-surface px-3.5 py-2.5 ${
          error ? "border-error" : "border-line"
        } ${pressFeedback.showsPressedHighlight ? "active:bg-field" : ""}`}
      >
        <View
          className={`h-8 w-8 items-center justify-center rounded-lg ${hasValue ? "bg-brand-subtle" : "bg-field"}`}
        >
          <Icon
            name={icon}
            size={17}
            color={error ? colors.danger : hasValue ? colors.brand : colors.textMuted}
          />
        </View>

        <View className="min-w-0 flex-1">
          <Text
            className={`text-body-sm ${hasValue ? "font-semibold text-fg" : "text-fg-faint"}`}
            numberOfLines={1}
          >
            {value ?? placeholder}
          </Text>
          {hint ? (
            <Text className="mt-0.5 text-label text-fg-soft" numberOfLines={1}>
              {hint}
            </Text>
          ) : null}
        </View>

        {onClear ? (
          <Pressable
            onPress={onClear}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Clear"
            className="h-7 w-7 items-center justify-center rounded-full bg-field"
          >
            <Icon name="close" size={14} color={colors.textMuted} />
          </Pressable>
        ) : (
          <Icon name="chevron-forward" size={16} color={colors.textSubtle} />
        )}
      </Pressable>

      {error ? (
        <View className="mt-1.5 flex-row items-center gap-1.5 px-1">
          <Icon name="alert-circle" size={14} color={colors.danger} />
          <Text className="flex-1 text-label font-medium text-error">{error}</Text>
        </View>
      ) : null}
    </View>
  );
}
