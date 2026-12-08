import { Platform, Pressable, Text, View } from "react-native";

import { selectionFeedback } from "@/shared/lib/haptics";
import { shadows } from "@/shared/ui/theme";

export type SegmentOption<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Single-select switch between 2–4 views (e.g. Schedule / Month, Today / Upcoming / Done). */
export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <View className="flex-row rounded-xl bg-line p-1" accessibilityRole="tablist">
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
            className={`h-9 flex-1 items-center justify-center rounded-lg ${isActive ? "bg-surface" : ""}`}
            style={isActive ? Platform.select(shadows.sm) : undefined}
          >
            <Text className={`text-body-sm ${isActive ? "font-semibold text-fg" : "font-medium text-fg-soft"}`}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
