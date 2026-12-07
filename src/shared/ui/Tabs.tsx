import { Pressable, Text, View } from "react-native";

import { selectionFeedback } from "@/shared/lib/haptics";

export type TabOption<T extends string> = { value: T; label: string };

type TabsProps<T extends string> = {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/**
 * Basic horizontal tabs: equal-width text labels with an underline under the active one.
 * Switches between content sections on the same screen.
 */
export function Tabs<T extends string>({ options, value, onChange }: TabsProps<T>) {
  return (
    <View className="flex-row border-b border-line" accessibilityRole="tablist">
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => {
              if (option.value !== value) selectionFeedback();
              onChange(option.value);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={option.label}
            className="min-h-11 flex-1 items-center justify-center py-2 active:opacity-70"
          >
            <Text className={`text-body-sm ${isActive ? "font-semibold text-brand-strong" : "font-medium text-fg-soft"}`}>
              {option.label}
            </Text>
            {isActive ? <View className="absolute -bottom-px left-3 right-3 h-0.5 rounded-full bg-brand" /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}
