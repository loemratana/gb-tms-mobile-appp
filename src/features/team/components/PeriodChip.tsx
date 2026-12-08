import { Pressable, Text } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import { colors } from "@/shared/ui/theme";

type PeriodChipProps = {
  label: string;
  /** Spoken with the label, e.g. the exact dates. */
  accessibilityHint?: string;
  onPress: () => void;
};

/** White pill showing the chosen date range; opens the range picker. */
export function PeriodChip({ label, accessibilityHint, onPress }: PeriodChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Period: ${label}`}
      accessibilityHint={accessibilityHint ?? "Choose the dates"}
      hitSlop={6}
      className="flex-row items-center gap-1.5 self-start rounded-full bg-surface px-3 py-1.5 active:bg-field"
    >
      <Icon name="calendar-outline" size={14} color={colors.brandStrong} />
      <Text className="text-label font-semibold text-brand-strong" numberOfLines={1}>
        {label}
      </Text>
      <Icon name="chevron-down" size={14} color={colors.brandStrong} />
    </Pressable>
  );
}
