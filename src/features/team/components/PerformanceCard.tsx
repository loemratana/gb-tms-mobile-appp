import { Text, View } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import { PerformanceChart } from "@/features/team/components/PerformanceChart";
import { StarRating } from "@/features/team/components/StarRating";
import { RATING_DISPLAY, formatAvgDays, getAssignedSlices } from "@/features/team/utils/performanceDisplay";
import type { UserPerformanceResponse } from "@/features/users/types/user.types";
import { colors, toneColors } from "@/shared/ui/theme";

type PerformanceCardProps = {
  performance: UserPerformanceResponse;
};

/** One person's performance for the chosen period: score and rating, then what happened to their assigned tasks. */
export function PerformanceCard({ performance }: PerformanceCardProps) {
  const { tasks } = performance;

  if (tasks.total === 0) {
    return (
      <View className="items-center rounded-2xl bg-surface px-4 py-6">
        <Icon name="analytics-outline" size={28} color={colors.textSubtle} />
        <Text className="mt-2 text-body-sm font-semibold text-fg">No tasks in this period</Text>
        <Text className="mt-1 text-center text-caption text-fg-soft">Choose a wider date range to see performance.</Text>
      </View>
    );
  }

  const rating = RATING_DISPLAY[performance.rating];
  const score = Math.max(0, Math.min(100, Math.round(performance.performanceScore)));

  return (
    <View className="rounded-2xl bg-surface p-4">
      <View
        className="flex-row items-center justify-between"
        accessible
        accessibilityLabel={`Score ${score} out of 100, ${rating.label}`}
      >
        <View>
          <View className="flex-row items-baseline gap-1">
            <Text className="text-display font-bold text-fg">{score}</Text>
            <Text className="text-caption text-fg-soft">/ 100</Text>
          </View>
          <Text className="text-caption font-semibold" style={{ color: toneColors[rating.tone].fg }}>
            {rating.label}
          </Text>
        </View>
        {performance.stars !== null ? <StarRating value={performance.stars} size={16} /> : null}
      </View>

      <View className="my-4 h-px" style={{ backgroundColor: colors.divider }} />

      <PerformanceChart
        title="Assigned tasks"
        slices={getAssignedSlices(performance)}
        centerValue={tasks.total}
        centerCaption="assigned"
      />

      <View className="mt-4 flex-row items-center justify-between rounded-xl bg-field px-3 py-2.5">
        <Text className="text-caption text-fg-soft">Average time to finish</Text>
        <Text className="text-caption font-semibold text-fg">{formatAvgDays(performance.effort.avgCompletionDays)}</Text>
      </View>
    </View>
  );
}
