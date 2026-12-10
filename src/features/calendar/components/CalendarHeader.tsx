import { Pressable, Text, View } from "react-native";

import { IconButton } from "@/shared/ui/IconButton";
import { ScreenHeader } from "@/shared/ui/layout/ScreenHeader";
import { SegmentedControl } from "@/shared/ui/SegmentedControl";
import { Icon } from "@/shared/ui/Icon";
import { colors } from "@/shared/ui/theme";

export type CalendarViewMode = "timeline" | "month";

const VIEW_OPTIONS: { value: CalendarViewMode; label: string }[] = [
  { value: "month", label: "Month" },
  { value: "timeline", label: "Timeline" },
];

type CalendarHeaderProps = {
  viewMode: CalendarViewMode;
  /** Month name, shown large. */
  title: string;
  /** Empty for the current year, so the title stays a single word. */
  year: string;
  hasActiveFilter: boolean;
  onViewModeChange: (mode: CalendarViewMode) => void;
  onToday: () => void;
  /** What the arrows step through: months in Month view, weeks in Timeline. */
  stepUnit: "month" | "week";
  onPrevious: () => void;
  onNext: () => void;
  onOpenOptions: () => void;
};

/**
 * Month title with previous / next, Today and calendar options on the right, the Month / Timeline
 * switch.
 */
export function CalendarHeader({
  viewMode,
  title,
  year,
  hasActiveFilter,
  onViewModeChange,
  onToday,
  stepUnit,
  onPrevious,
  onNext,
  onOpenOptions,
}: CalendarHeaderProps) {
  return (
    <ScreenHeader
      title={title}
      titleSize="heading"
      subtitle={year || undefined}
      actions={
        <View className="flex-row items-center gap-1.5">
          <View className="h-10 flex-row items-center rounded-full bg-surface">
            <Pressable onPress={onPrevious} hitSlop={4} accessibilityRole="button" accessibilityLabel={`Previous ${stepUnit}`} className="h-10 w-9 items-center justify-center rounded-l-full active:bg-line">
              <Icon name="chevron-back" size={18} color={colors.text} />
            </Pressable>
            <View className="h-4 w-px bg-line" />
            <Pressable onPress={onNext} hitSlop={4} accessibilityRole="button" accessibilityLabel={`Next ${stepUnit}`} className="h-10 w-9 items-center justify-center rounded-r-full active:bg-line">
              <Icon name="chevron-forward" size={18} color={colors.text} />
            </Pressable>
          </View>
          <Pressable
            onPress={onToday}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Go to today"
            className="h-10 items-center justify-center rounded-full bg-brand-subtle px-3.5 active:opacity-70"
          >
            <Text className="text-caption font-semibold text-brand-strong">Today</Text>
          </Pressable>
          <IconButton
            icon="options-outline"
            variant="surface"
            hasIndicator={hasActiveFilter}
            accessibilityLabel={hasActiveFilter ? "Calendar options, filter applied" : "Calendar options"}
            onPress={onOpenOptions}
          />
        </View>
      }
    >
      <SegmentedControl options={VIEW_OPTIONS} value={viewMode} onChange={onViewModeChange} />
    </ScreenHeader>
  );
}
