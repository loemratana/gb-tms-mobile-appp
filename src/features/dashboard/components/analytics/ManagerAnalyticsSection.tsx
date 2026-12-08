import { Fragment, type ReactNode } from "react";
import { View } from "react-native";

import { StateView } from "@/shared/ui/StateView";
import {
  toManagerAssignedEmployeeWorkloadData,
  toManagerAssignedStatusDonutData,
  toManagerAssignedWeeklyProductivityData,
} from "@/features/dashboard/utils/analytics";
import { toTopPerformers } from "@/features/dashboard/utils/topPerformers";
import type { ManagerAssignedKpiResponse } from "@/features/tasks/types/task.types";

import { AnalyticsTopPerformers } from "./AnalyticsTopPerformers";
import { ManagerAnalyticsSkeleton } from "./ManagerAnalyticsSkeleton";
import { ProductivityChart } from "./ProductivityChart";
import { StatusBreakdown } from "./StatusBreakdown";
import { WorkloadList } from "./WorkloadList";

type ManagerAnalyticsSectionProps = {
  assignedKpi: ManagerAssignedKpiResponse | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry?: () => void;
  onPressMember?: (memberId: string) => void;
};

/** The charts and top performers for tasks the user assigned, as one report split by thin dividers. */
export function ManagerAnalyticsSection({
  assignedKpi,
  isLoading,
  isError,
  onRetry,
  onPressMember,
}: ManagerAnalyticsSectionProps) {
  if (isLoading) {
    return <ManagerAnalyticsSkeleton />;
  }

  if (isError || !assignedKpi) {
    return (
      <StateView
        variant="error"
        title="Couldn't load analytics"
        message="Check your connection and try again."
        actionLabel={onRetry ? "Try again" : undefined}
        onPressAction={onRetry}
        isCompact
      />
    );
  }

  if (assignedKpi.totalTasks === 0) {
    return (
      <StateView
        variant="empty"
        icon="bar-chart-outline"
        title="No assigned tasks yet"
        message="Tasks you assign to your team will show up here."
        isCompact
      />
    );
  }

  const topPerformers = toTopPerformers(assignedKpi.topPerformers);
  const sections: ReactNode[] = [];
  if (topPerformers.length > 0) {
    sections.push(
      <AnalyticsTopPerformers
        key="performers"
        performers={topPerformers}
        onPressMember={onPressMember}
      />,
    );
  }
  sections.push(
    <StatusBreakdown key="status" data={toManagerAssignedStatusDonutData(assignedKpi)} />,
    <ProductivityChart key="productivity" data={toManagerAssignedWeeklyProductivityData(assignedKpi)} />,
  );
  if (assignedKpi.memberWorkload.length > 0) {
    sections.push(
      <WorkloadList
        key="workload"
        data={toManagerAssignedEmployeeWorkloadData(assignedKpi)}
        totalMembers={assignedKpi.memberWorkload.length}
      />,
    );
  }

  return (
    <View>
      {sections.map((section, index) => (
        <Fragment key={index}>
          {index > 0 ? <View className="my-6 h-px bg-line-soft" /> : null}
          {section}
        </Fragment>
      ))}
    </View>
  );
}
