import { Fragment } from "react";
import { Pressable, Text, View } from "react-native";

import type { ManagerAssignedKpiResponse } from "@/features/tasks/types/task.types";
import type { StatusFilter } from "@/features/tasks/types/taskView.types";
import { Icon } from "@/shared/ui/Icon";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { colors, toneColors } from "@/shared/ui/theme";

import { DonutRing } from "./DonutRing";

type AnalyticsOverviewCardProps = {
  kpi: ManagerAssignedKpiResponse;
  /** Opens the task list on a tab; makes In review and Overdue tappable. */
  onOpenTasks?: (status: StatusFilter) => void;
};

/**
 * The headline of the report: completion ring, "42 of 54 tasks" with a bar, then open, in review and
 * overdue. In review and Overdue open the matching task list, so a number leads straight to the work.
 */
export function AnalyticsOverviewCard({ kpi, onOpenTasks }: AnalyticsOverviewCardProps) {
  const completionRate = kpi.totalTasks > 0 ? Math.round((kpi.doneTasks / kpi.totalTasks) * 100) : 0;
  // The KPI already leaves out cancelled tasks, so "open" is everything not done.
  const openTasks = kpi.totalTasks - kpi.doneTasks;
  // Open has no single task-list tab (it spans to do, in progress and review), so it isn't a link.
  const stats: { label: string; value: number; color: string; status?: StatusFilter }[] = [
    { label: "Open", value: openTasks, color: toneColors.info.color },
    { label: "In review", value: kpi.reviewTasks, color: toneColors.violet.color, status: "review" },
    { label: "Overdue", value: kpi.overdueTasks, color: toneColors.error.color, status: "overdue" },
  ];

  return (
    <View className="flex-row items-center gap-4 rounded-2xl bg-surface p-4">
      <DonutRing
        size={104}
        strokeWidth={10}
        segments={[{ value: completionRate, color: toneColors.success.color }]}
        total={100}
        accessibilityLabel={`${completionRate}% completed`}
      >
        <Text className="text-title font-bold text-fg">{completionRate}%</Text>
        <Text className="text-micro text-fg-soft">completed</Text>
      </DonutRing>

      <View className="min-w-0 flex-1">
        <Text className="text-body text-fg-soft">
          <Text className="font-semibold text-fg">
            {kpi.doneTasks} of {kpi.totalTasks}
          </Text>{" "}
          tasks
        </Text>
        <View className="mt-2">
          <ProgressBar value={completionRate} tone="success" height={8} accessibilityLabel="Completion" />
        </View>

        <View className="mt-3 flex-row border-t border-line-soft pt-3">
          {stats.map(({ status, ...stat }, index) => (
            <Fragment key={stat.label}>
              {index > 0 ? <View className="mx-2 w-px bg-line-soft" /> : null}
              <Pressable
                onPress={status && onOpenTasks ? () => onOpenTasks(status) : undefined}
                disabled={!status || !onOpenTasks}
                accessibilityRole={status && onOpenTasks ? "button" : undefined}
                accessibilityLabel={`${stat.label}: ${stat.value}${status && onOpenTasks ? ", open list" : ""}`}
                className="min-w-0 flex-1 active:opacity-60"
              >
                <View className="flex-row items-center gap-0.5">
                  <Text className="text-headline font-bold text-fg">{stat.value}</Text>
                  {status && onOpenTasks ? <Icon name="chevron-forward" size={13} color={colors.textSubtle} /> : null}
                </View>
                <View className="mt-0.5 flex-row items-center gap-1">
                  <View className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: stat.color }} />
                  <Text className="text-micro text-fg-soft" numberOfLines={1}>
                    {stat.label}
                  </Text>
                </View>
              </Pressable>
            </Fragment>
          ))}
        </View>
      </View>
    </View>
  );
}
