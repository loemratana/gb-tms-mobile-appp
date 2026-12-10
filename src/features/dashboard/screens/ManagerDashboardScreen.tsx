import { useRouter } from "expo-router";
import { useCallback, useMemo } from "react";
import { View } from "react-native";

import { useCapabilities } from "@/features/auth/hooks/useCapabilities";
import { Screen } from "@/shared/ui/layout/Screen";
import { StateView } from "@/shared/ui/StateView";
import { TabHeader } from "@/features/dashboard/components/TabHeader";
import { SectionHeader } from "@/shared/ui/SectionHeader";
import { DashboardShortcuts } from "@/features/dashboard/components/DashboardShortcuts";
import { ManagerDashboardSkeleton } from "@/features/dashboard/components/ManagerDashboardSkeleton";
import { MyWorkSection } from "@/features/dashboard/components/MyWorkSection";
import { ReviewsWaitingCard } from "@/features/dashboard/components/ReviewsWaitingCard";
import { useMyWorkTasks } from "@/features/dashboard/hooks/useMyWorkTasks";
import { TaskStatusStats } from "@/features/tasks/components/shared/TaskStatusStats";
import { usePendingReviewCount } from "@/features/tasks/hooks/usePendingReviewCount";
import { useTaskCounts } from "@/features/tasks/hooks/useTasks";
import { toTaskStatusCounts } from "@/features/tasks/utils/taskStatusCounts";
import type { StatusFilter, Task } from "@/features/tasks/types/taskView.types";
import { useCurrentUser } from "@/features/users/hooks/useUsers";
import { useRefetchOnFocus } from "@/shared/hooks/useRefetchOnFocus";

/**
 * Dashboard for people who hand out tasks (`tasks:assign:*`, whatever their role is called): what they
 * assigned, reviews waiting, team analytics and their own work. `DashboardScreen` picks it by permission.
 */
export default function ManagerDashboardScreen() {
  const router = useRouter();

  const { data: currentUser, isLoading: isLoadingUser } = useCurrentUser();
  // Features follow permissions, not the role name: a manager role without assign rights has no analytics.
  const { canViewTeamAnalytics } = useCapabilities();
  const assignedById = currentUser?.id;

  // Overview numbers come from the server: counting the fetched page would stop at its 200-row cap.
  const {
    data: taskCounts,
    isLoading: isLoadingCounts,
    isError: isCountsError,
    refetch: refetchCounts,
  } = useTaskCounts({ assignedById, topLevelOnly: true }, Boolean(assignedById));
  const { count: pendingReviewCount, refetch: refetchPendingReviews } = usePendingReviewCount();
  // Managers get tasks too; their Tasks tab only lists what they handed out.
  const myWork = useMyWorkTasks(currentUser?.id);
  const { refetch: refetchMyWork } = myWork;
  // Resolves once everything has reloaded, so pull-to-refresh shows its spinner until then.
  const refetchDashboard = useCallback(
    () => Promise.all([refetchCounts(), refetchPendingReviews(), refetchMyWork()]),
    [refetchCounts, refetchPendingReviews, refetchMyWork],
  );
  useRefetchOnFocus(refetchDashboard);
  const statusCounts = useMemo(() => toTaskStatusCounts(taskCounts), [taskCounts]);

  const openReviewQueue = () => {
    router.push("/(main)/reviews");
  };

  const openTask = (task: Task) => {
    router.push({ pathname: "/(main)/tasks/[id]", params: { id: task.id } });
  };

  const openTeamScreen = () => {
    router.push("/(main)/team");
  };

  // Each card opens Tasks on the tab that lists exactly the tasks it counted.
  const openTasksScreen = (status: StatusFilter) => {
    router.push({ pathname: "/(main)/(tabs)/tasks", params: { status } });
  };

  const isLoadingDashboard = isLoadingUser || isLoadingCounts;

  return (
    <Screen
      onRefresh={refetchDashboard}
      floatingTabBar
      header={
        <TabHeader
          variant="profile"
          onAnalyzePress={canViewTeamAnalytics ? () => router.push("/(main)/team-analytics") : undefined}
        />
      }
    >
      {isLoadingDashboard ? (
        <ManagerDashboardSkeleton />
      ) : (
        <View className="gap-6">
          {isCountsError ? (
            <StateView
              variant="error"
              title="Couldn't load your tasks"
              message="Check your connection and try again."
              actionLabel="Try again"
              onPressAction={refetchDashboard}
              isCompact
            />
          ) : (
            <View>
              <SectionHeader title="Overview" />
              <TaskStatusStats counts={statusCounts} onPressStatus={openTasksScreen} />
            </View>
          )}
          {pendingReviewCount > 0 ? (
            <ReviewsWaitingCard count={pendingReviewCount} onPress={openReviewQueue} />
          ) : null}
          <DashboardShortcuts
            canReview
            onOpenReviewQueue={openReviewQueue}
            onOpenMySubmissions={() => router.push("/(main)/submissions")}
            onOpenTeam={openTeamScreen}
            teamSubtitle="Your direct reports and department"
          />
          {myWork.isError ? (
            <StateView
              variant="error"
              title="Couldn't load your own tasks"
              message="Check your connection and try again."
              actionLabel="Try again"
              onPressAction={myWork.refetch}
              isCompact
            />
          ) : myWork.total > 0 ? (
            <MyWorkSection
              tasks={myWork.tasks}
              onTaskPress={openTask}
              onSeeAll={() => router.push("/(main)/my-tasks")}
            />
          ) : null}
        </View>
      )}
    </Screen>
  );
}
