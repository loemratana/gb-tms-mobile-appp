import { Pressable, Text, View } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import { SegmentedControl } from "@/shared/ui/SegmentedControl";
import { Tabs } from "@/shared/ui/Tabs";
import {
  LEADERBOARD_PERIOD_OPTIONS,
  currentSelection,
  formatSelection,
  formatSelectionHint,
  isCurrentSelection,
  shiftSelection,
  type LeaderboardSelection,
} from "@/features/team/utils/leaderboardPeriod";
import { colors } from "@/shared/ui/theme";

type LeaderboardPeriodPickerProps = {
  value: LeaderboardSelection;
  onChange: (selection: LeaderboardSelection) => void;
  /** "tabs" shows Monthly / Quarterly as separate rounded tabs instead of the sliding switch. */
  appearance?: "segmented" | "tabs";
};

/** Monthly / Quarterly switch, then ‹ November 2026 › to step through periods (never past the current one). */
export function LeaderboardPeriodPicker({ value, onChange, appearance = "segmented" }: LeaderboardPeriodPickerProps) {
  const isLatest = isCurrentSelection(value);
  const hint = formatSelectionHint(value);
  const PeriodSwitch = appearance === "tabs" ? Tabs : SegmentedControl;

  return (
    <View className="gap-3">
      <PeriodSwitch
        options={LEADERBOARD_PERIOD_OPTIONS}
        value={value.period}
        onChange={(period) => onChange(currentSelection(period))}
      />
      <View className="flex-row items-center justify-between">
        <Pressable
          onPress={() => onChange(shiftSelection(value, -1))}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Previous period"
          className="h-8 w-8 items-center justify-center rounded-full bg-field active:opacity-70"
        >
          <Icon name="chevron-back" size={16} color={colors.textMuted} />
        </Pressable>
        <View className="items-center">
          <Text className="text-body-sm font-semibold text-fg">{formatSelection(value)}</Text>
          {hint ? <Text className="text-micro text-fg-faint">{hint}</Text> : null}
        </View>
        <Pressable
          onPress={isLatest ? undefined : () => onChange(shiftSelection(value, 1))}
          disabled={isLatest}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Next period"
          accessibilityState={{ disabled: isLatest }}
          className={`h-8 w-8 items-center justify-center rounded-full bg-field ${isLatest ? "opacity-40" : "active:opacity-70"}`}
        >
          <Icon name="chevron-forward" size={16} color={colors.textMuted} />
        </Pressable>
      </View>
    </View>
  );
}
