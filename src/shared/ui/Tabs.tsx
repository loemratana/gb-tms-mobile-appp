import { Pressable, Text, View } from "react-native";

import { selectionFeedback } from "@/shared/lib/haptics";

export type TabOption<T extends string> = { value: T; label: string };

type TabsProps<T extends string> = {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/**
 * Basic horizontal tabs: equal-width rounded pills; the active one is tinted brand.
 * Switches between content sections on the same screen.
 */
export function Tabs<T extends string>({ options, value, onChange }: TabsProps<T>) {
  return (
    <View className="flex-row gap-2" accessibilityRole="tablist">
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
            className={`min-h-10 flex-1 items-center justify-center rounded-full px-3 py-2 ${
              isActive ? "bg-brand-subtle" : "bg-field active:opacity-70"
            }`}
          >
            <Text className={`text-body-sm ${isActive ? "font-semibold text-brand-strong" : "font-medium text-fg-soft"}`}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
