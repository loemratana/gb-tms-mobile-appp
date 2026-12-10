import { useMemo } from "react";

import { useCapabilities } from "@/features/auth/hooks/useCapabilities";
import { useAllTasks } from "@/features/tasks/hooks/useTasks";
import type { TaskResponse, TaskSearchParams } from "@/features/tasks/types/task.types";
import { useCurrentUser } from "@/features/users/hooks/useUsers";
import { useRefetchOnFocus } from "@/shared/hooks/useRefetchOnFocus";

/**
 * The task search has no due-date range filter, so the calendar loads every page and groups by day
 * client-side. Loading only the first page would silently drop later months once there are many tasks.
 */
const CALENDAR_TASKS_PAGE_SIZE = 200;

type CalendarTasks = {
  tasks: TaskResponse[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => Promise<unknown>;
};

/**
 * Tasks with a due date for the calendar. People allowed to see others' tasks (team, department or
 * all, by permission) get every task the API lets them see; everyone else only tasks assigned to them.
 */
export function useCalendarTasks(): CalendarTasks {
  const { data: currentUser } = useCurrentUser();
  const { canViewTeamTasks, isLoaded } = useCapabilities();

  const params: Omit<TaskSearchParams, "page"> = canViewTeamTasks
    ? { size: CALENDAR_TASKS_PAGE_SIZE, sort: "dueDate,asc" }
    : { assigneeId: currentUser?.id, size: CALENDAR_TASKS_PAGE_SIZE, sort: "dueDate,asc" };
  // Wait for the permissions, so the calendar doesn't load one list and then swap to the other.
  const isEnabled = isLoaded && (canViewTeamTasks || Boolean(currentUser?.id));

  const { data, isLoading, isError, refetch } = useAllTasks(params, isEnabled);
  useRefetchOnFocus(refetch);

  const tasks = useMemo(
    () => (data?.content ?? []).filter((task) => task.dueDate),
    [data],
  );

  return {
    tasks,
    // A disabled query (employee profile still loading) isn't "loading" to React Query.
    isLoading: isLoading || !isEnabled,
    isError,
    refetch: () => refetch(),
  };
}
