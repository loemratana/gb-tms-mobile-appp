import { Pressable, ScrollView, Text, View } from "react-native";

import { selectionFeedback } from "@/shared/lib/haptics";
import { Icon, type IconName } from "@/shared/ui/Icon";
import { ModalSheet } from "@/shared/ui/ModalSheet";
import { colors, getAndroidRipple, pressFeedback } from "@/shared/ui/theme";

export type PickerOption<T extends string> = {
  value: T;
  label: string;
  description?: string;
  icon?: IconName;
  /** Keeps the icon this colour even when unselected, e.g. a priority's flag colour. */
  iconColor?: string;
};

type OptionListProps<T extends string> = {
  options: readonly PickerOption<T>[];
  value: T | undefined;
  onSelect: (value: T) => void;
  isLoading?: boolean;
  loadingText?: string;
  loadError?: string;
  emptyText?: string;
  maxHeight?: number;
};

type OptionPickerSheetProps<T extends string> = OptionListProps<T> & {
  visible: boolean;
  title: string;
  onClose: () => void;
};

/** Selectable option cards with a radio indicator, plus loading / error / empty states. */
export function OptionList<T extends string>({
  options,
  value,
  onSelect,
  isLoading = false,
  loadingText = "Loading options…",
  loadError,
  emptyText = "No options available.",
  maxHeight = 420,
}: OptionListProps<T>) {
  return isLoading ? (
    <Text className="py-6 text-center text-caption text-fg-soft">{loadingText}</Text>
  ) : loadError ? (
    <Text className="py-6 text-center text-caption text-error">{loadError}</Text>
  ) : options.length === 0 ? (
    <Text className="py-6 text-center text-caption text-fg-soft">{emptyText}</Text>
  ) : (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={{ maxHeight }}
      contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
      accessibilityRole="radiogroup"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => {
              selectionFeedback();
              onSelect(option.value);
            }}
            android_ripple={getAndroidRipple()}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            accessibilityHint={option.description}
            className={`flex-row items-center gap-3 rounded-xl px-3.5 py-3 ${
              selected
                ? "bg-brand-subtle"
                : `bg-field ${pressFeedback.showsPressedHighlight ? "active:bg-subtle" : ""}`
            }`}
          >
            {option.icon ? (
              <View
                className={`h-10 w-10 items-center justify-center rounded-xl ${
                  selected ? "bg-surface" : "bg-subtle"
                }`}
              >
                <Icon
                  name={option.icon}
                  size={18}
                  color={option.iconColor ?? (selected ? colors.brand : colors.textMuted)}
                />
              </View>
            ) : null}

            <View className="min-w-0 flex-1">
              <Text
                className={`text-body-sm font-semibold ${
                  selected ? "text-brand-strong" : "text-fg"
                }`}
              >
                {option.label}
              </Text>
              {option.description ? (
                <Text className="mt-0.5 text-caption text-fg-soft">{option.description}</Text>
              ) : null}
            </View>

            <View
              className={`h-5 w-5 items-center justify-center rounded-full ${
                selected ? "bg-brand" : "border border-line-strong bg-surface"
              }`}
            >
              {selected ? <Icon name="checkmark" size={12} color={colors.textInverse} /> : null}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** The list behind a select dropdown: clean selectable option cards with radio indicator. */
export function OptionPickerSheet<T extends string>({
  visible,
  title,
  onClose,
  ...listProps
}: OptionPickerSheetProps<T>) {
  return (
    <ModalSheet visible={visible} title={title} onClose={onClose}>
      <OptionList {...listProps} />
    </ModalSheet>
  );
}
