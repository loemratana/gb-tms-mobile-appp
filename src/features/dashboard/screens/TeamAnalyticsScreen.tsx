import { useRouter } from "expo-router";
import { useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useCapabilities } from "@/features/auth/hooks/useCapabilities";
import { getTasksTabPath, getTeamMemberPath, getTeamPath } from "@/features/auth/utils/navigation";
import { StackHeader } from "@/shared/ui/layout/StackHeader";
import { usePullToRefresh } from "@/shared/hooks/usePullToRefresh";
import { AnalyticsOverviewCard } from "@/features/dashboard/components/analytics/AnalyticsOverviewCard";
import { ManagerAnalyticsSection } from "@/features/dashboard/components/analytics/ManagerAnalyticsSection";
import { useTeamAnalytics } from "@/features/dashboard/hooks/useTeamAnalytics";
import { PerformanceRangeSheet } from "@/features/team/components/PerformanceRangeSheet";
import { ReportFilterBar } from "@/features/team/components/ReportFilterBar";
import { PERFORMANCE_PRESETS } from "@/features/team/utils/performancePeriod";
import type { StatusFilter } from "@/features/tasks/types/taskView.types";

/**
 * Team analytics (from the dashboard header, for anyone who can assign tasks): how the tasks they assigned are going, filtered by
 * department, position and due-date period.
 */
export default function TeamAnalyticsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const analytics = useTeamAnalytics();
  const [isPeriodOpen, setIsPeriodOpen] = useState(false);
  const pullToRefresh = usePullToRefresh(analytics.refetch);
  const { kpi, isLoading, isError, refetch } = analytics;
  const { canAssignTasks } = useCapabilities();

  const openMember = (memberId: string) => router.push(getTeamMemberPath(memberId));
  // Each number opens the Tasks tab on the filter that lists exactly those tasks; that tab lists what
  // the user handed out only when they can assign, so otherwise the numbers are plain.
  const openTasks = canAssignTasks ? (status: StatusFilter) => router.push(getTasksTabPath({ status })) : undefined;
  const openTeam = () => router.push(getTeamPath());

  return (
    <View className="flex-1 bg-screen">
      <StackHeader title="Team analytics" onBack={() => router.back()} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: insets.bottom + 24 }}
        refreshControl={<RefreshControl refreshing={pullToRefresh.isRefreshing} onRefresh={pullToRefresh.onRefresh} />}
      >
        <Text className="mb-3 text-caption text-fg-soft">Tasks you&apos;ve assigned, by due date</Text>

        {/* Any department or position: these are the user's own assigned tasks. */}
        <ReportFilterBar
          value={analytics.filter}
          onChange={analytics.setFilter}
          showDepartment
          allowAllDepartments
          period={{
            label: analytics.periodLabel,
            accessibilityHint: "Choose which due dates to count",
            onPress: () => setIsPeriodOpen(true),
          }}
        />

        {/* The headline numbers first, then the charts behind them. */}
        <View className="mt-4">
          {kpi && kpi.totalTasks > 0 ? (
            <View className="mb-4">
              <AnalyticsOverviewCard kpi={kpi} onOpenTasks={openTasks} />
            </View>
          ) : null}
          <ManagerAnalyticsSection
            assignedKpi={kpi}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => void refetch()}
            hasRange={analytics.hasRange}
            hasFilter={analytics.hasFilter}
            onPressMember={openMember}
            onOpenTeam={openTeam}
          />
        </View>
      </ScrollView>

      <PerformanceRangeSheet
        visible={isPeriodOpen}
        title="Analytics period"
        presets={PERFORMANCE_PRESETS}
        value={analytics.range}
        onClose={() => setIsPeriodOpen(false)}
        onApply={(range) => {
          analytics.setRange(range);
          setIsPeriodOpen(false);
        }}
      />
    </View>
  );
}
