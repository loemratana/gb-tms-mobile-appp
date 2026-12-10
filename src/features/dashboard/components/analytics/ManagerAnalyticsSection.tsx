import type { ReactNode } from "react";
import { View } from "react-native";

import { StateView } from "@/shared/ui/StateView";
import {
  getAverageWorkload,
  toManagerAssignedEmployeeWorkloadData,
  toManagerAssignedWeeklyProductivityData,
  toPersonProgressData,
} from "@/features/dashboard/utils/analytics";
import { toTopPerformers } from "@/features/dashboard/utils/topPerformers";
import type { ManagerAssignedKpiResponse } from "@/features/tasks/types/task.types";

import { AnalyticsTopPerformers } from "./AnalyticsTopPerformers";
import { ManagerAnalyticsSkeleton } from "./ManagerAnalyticsSkeleton";
import { PersonProgressCard } from "./PersonProgressCard";
import { ProductivityCard } from "./ProductivityCard";
import { WorkloadCard } from "./WorkloadCard";

type ManagerAnalyticsSectionProps = {
  assignedKpi: ManagerAssignedKpiResponse | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry?: () => void;
  onPressMember?: (memberId: string) => void;
  /** Opens the full ranking from Top performers. */
  onOpenTeam?: () => void;
  /** A period is chosen: changes the empty text and the productivity caption. */
  hasRange?: boolean;
  /** A department or position is picked: changes the empty text. */
  hasFilter?: boolean;
};

/**
 * The cards under the overview, for tasks the user assigned: top performers, progress by person,
 * productivity and workload.
 */
export function ManagerAnalyticsSection({
  assignedKpi,
  isLoading,
  isError,
  onRetry,
  onPressMember,
  onOpenTeam,
  hasRange = false,
  hasFilter = false,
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

  if (assignedKpi.totalTasks === 0 && hasFilter) {
    return (
      <StateView
        variant="empty"
        icon="bar-chart-outline"
        title="No tasks for this department or position"
        message="Pick another department or position, or show all."
        isCompact
      />
    );
  }

  if (assignedKpi.totalTasks === 0) {
    return (
      <StateView
        variant="empty"
        icon="bar-chart-outline"
        title={hasRange ? "No tasks due in this period" : "No assigned tasks yet"}
        message={hasRange ? "Pick another period to see your team's numbers." : "Tasks you assign to your team will show up here."}
        isCompact
      />
    );
  }

  const topPerformers = toTopPerformers(assignedKpi.topPerformers);
  const cards: ReactNode[] = [];
  if (topPerformers.length > 0) {
    cards.push(
      <AnalyticsTopPerformers
        key="performers"
        performers={topPerformers}
        onPressMember={onPressMember}
        onPressSeeAll={onOpenTeam}
      />,
    );
  }
  cards.push(
    <PersonProgressCard key="progress" data={toPersonProgressData(assignedKpi)} onPressMember={onPressMember} />,
    <ProductivityCard key="productivity" data={toManagerAssignedWeeklyProductivityData(assignedKpi)} hasRange={hasRange} />,
    <WorkloadCard
      key="workload"
      data={toManagerAssignedEmployeeWorkloadData(assignedKpi)}
      totalMembers={assignedKpi.memberWorkload.length}
      averageWorkload={getAverageWorkload(assignedKpi)}
    />,
  );

  return <View className="gap-4">{cards}</View>;
}
