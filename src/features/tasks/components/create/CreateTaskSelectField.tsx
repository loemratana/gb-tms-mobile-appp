import { Pressable, Text, View } from "react-native";

import { Icon, type IconName } from "@/shared/ui/Icon";
import { colors, getAndroidRipple, pressFeedback } from "@/shared/ui/theme";

type CreateTaskSelectFieldProps = {
  icon: IconName;
  /** Defaults to the muted field colour. */
  iconColor?: string;
  label: string;
  isOptional?: boolean;
  value: string | undefined;
  placeholder: string;
  hint?: string;
  error?: string;
  accessibilityLabel: string;
  onClear?: () => void;
  onPress: () => void;
};

/**
 * A flat settings-style tappable property row that opens a picker sheet.
 */
export function CreateTaskSelectField({
  icon,
  iconColor,
  label,
  isOptional = false,
  value,
  placeholder,
  hint,
  error,
  accessibilityLabel,
  onClear,
  onPress,
}: CreateTaskSelectFieldProps) {
  return (
    <View className="px-4 py-3.5">
      <View className="flex-row items-center gap-3">
        <Pressable
          onPress={onPress}
          android_ripple={getAndroidRipple()}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          className={`min-w-0 flex-1 flex-row items-center justify-between gap-3 ${pressFeedback.showsPressedHighlight ? "active:opacity-70" : ""
            }`}
        >
          <View className="flex-row items-center gap-2.5">
            <Icon
              name={icon}
              size={18}
              color={error ? colors.danger : (iconColor ?? colors.textMuted)}
            />
            <Text className="text-body-sm font-medium text-fg">
              {label}
              {isOptional ? <Text className="font-normal text-fg-faint"> (optional)</Text> : null}
            </Text>
          </View>

          <View className="min-w-0 flex-1 flex-row items-center justify-end gap-1">
            <Text
              className={`text-body-sm ${error
                ? "font-medium text-error"
                : value
                  ? "font-semibold text-fg-sub"
                  : "text-fg-faint"
                }`}
              numberOfLines={1}
            >
              {value ?? placeholder}
            </Text>
            {!onClear ? <Icon name="chevron-forward" size={16} color={colors.textSubtle} /> : null}
          </View>
        </Pressable>

        {onClear ? (
          <Pressable
            onPress={onClear}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label}`}
          >
            <Text className="text-label font-semibold text-brand-strong">Clear</Text>
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <View className="mt-1.5 flex-row items-center gap-1.5">
          <Icon name="alert-circle" size={14} color={colors.danger} />
          <Text className="flex-1 text-label font-medium text-error">{error}</Text>
        </View>
      ) : hint ? (
        <Text className="mt-1.5 text-label text-fg-faint">{hint}</Text>
      ) : null}
    </View>
  );
}
