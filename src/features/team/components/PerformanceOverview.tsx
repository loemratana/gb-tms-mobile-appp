import { useMemo, useState } from "react";
import { Text, View } from "react-native";

import { SkeletonBlock } from "@/shared/ui/Skeleton";
import { StateView } from "@/shared/ui/StateView";
import { PerformanceCard } from "@/features/team/components/PerformanceCard";
import { PerformanceRangeSheet } from "@/features/team/components/PerformanceRangeSheet";
import { PeriodChip } from "@/features/team/components/PeriodChip";
import {
  DEFAULT_PERFORMANCE_RANGE,
  formatPerformanceRange,
  formatPeriodDates,
  toPerformanceParams,
  type PerformanceRange,
} from "@/features/team/utils/performancePeriod";
import { useUserPerformance } from "@/features/users/hooks/useUsers";

type PerformanceOverviewProps = {
  /** Section heading, e.g. "Performance" or "My performance". */
  title: string;
  userId: string | undefined;
  /** Set when the screen owns the period (one chip for the whole screen); hides this card's own chip. */
  range?: PerformanceRange;
};

/** Heading with a period chip, then one user's performance card (GET /users/{id}/performance). */
export function PerformanceOverview({ title, userId, range: controlledRange }: PerformanceOverviewProps) {
  const [ownRange, setRange] = useState<PerformanceRange>(DEFAULT_PERFORMANCE_RANGE);
  const range = controlledRange ?? ownRange;
  const hasOwnPicker = !controlledRange;
  const [isRangeSheetOpen, setIsRangeSheetOpen] = useState(false);
  const params = useMemo(() => toPerformanceParams(range), [range]);
  const performanceQuery = useUserPerformance(userId, params);
  const performance = performanceQuery.data;

  const chipLabel = range.kind === "custom" ? "Custom" : formatPerformanceRange(range);
  const datesLabel = formatPeriodDates(range);

  const handleApplyRange = (next: PerformanceRange) => {
    setRange(next);
    setIsRangeSheetOpen(false);
  };

  return (
    <View>
      <View className="mb-3 flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-1">
          <Text className="text-title font-semibold text-fg" accessibilityRole="header" numberOfLines={1}>
            {title}
          </Text>
          {hasOwnPicker ? (
            <Text className="mt-0.5 text-caption text-fg-soft" numberOfLines={1}>
              {datesLabel}
            </Text>
          ) : null}
        </View>
        {hasOwnPicker ? (
          <PeriodChip
            label={chipLabel}
            accessibilityHint={`${datesLabel}. Choose the dates for these numbers`}
            onPress={() => setIsRangeSheetOpen(true)}
          />
        ) : null}
      </View>

      {performanceQuery.isLoading || !userId ? (
        <SkeletonBlock height={300} radius={16} className="w-full" />
      ) : performanceQuery.isError || !performance ? (
        <StateView
          variant="error"
          icon="cloud-offline-outline"
          title="Couldn't load performance"
          message="Check your connection and try again."
          actionLabel="Try again"
          onPressAction={() => void performanceQuery.refetch()}
          isCompact
        />
      ) : (
        // Previous period's numbers stay visible, dimmed, while the newly selected period loads.
        <View style={{ opacity: performanceQuery.isPlaceholderData ? 0.5 : 1 }}>
          <PerformanceCard performance={performance} />
        </View>
      )}

      <PerformanceRangeSheet
        visible={hasOwnPicker && isRangeSheetOpen}
        value={range}
        onClose={() => setIsRangeSheetOpen(false)}
        onApply={handleApplyRange}
      />
    </View>
  );
}
