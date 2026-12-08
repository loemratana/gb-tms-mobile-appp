import { View } from "react-native";

import { Button } from "@/shared/ui/Button";

type FilterActionsProps = {
  onClear: () => void;
  onApply: () => void;
};

/** Clear all secondary text action + primary Apply Filters button. */
export function FilterActions({ onClear, onApply }: FilterActionsProps) {
  return (
    <View className="flex-row items-center justify-between pt-1">
      <Button
        label="Clear all"
        variant="ghost"
        size="sm"
        isFullWidth={false}
        onPress={onClear}
        accessibilityLabel="Clear all filters"
      />

      <Button
        label="Apply filters"
        size="md"
        isFullWidth={false}
        onPress={onApply}
      />
    </View>
  );
}
