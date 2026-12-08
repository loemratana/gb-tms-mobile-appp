import { useMemo } from "react";

import { useTaskCounts, useTasks } from "@/features/tasks/hooks/useTasks";
import type { Task } from "@/features/tasks/types/taskView.types";
import { mapTaskResponseToEmployeeTask } from "@/features/tasks/utils/taskResponseAdapter";
import { useUser } from "@/features/users/hooks/useUsers";
import type { UserResponse } from "@/features/users/types/user.types";
import { isManager } from "@/features/users/utils/userRoles";
import { toPerformanceParams, type PerformanceRange } from "@/features/team/utils/performancePeriod";

/** The member's tasks are fetched in one page; nobody carries more than this many at once. */
const MEMBER_TASKS_PAGE_SIZE = 200;

type TeamMemberDetail = {
  member: UserResponse | undefined;
  isMemberManager: boolean;
  isLoadingMember: boolean;
  isMemberError: boolean;
  refetchMember: () => void;
  /** Reloads the profile and the task list; resolves when both are done. */
  refresh: () => Promise<unknown>;
  /** Their tasks due inside `range` (all of them for "All time"). */
  tasks: Task[];
  /** How many tasks match the period on the server (can exceed the one page loaded). */
  matchingCount: number;
  /** How many tasks they have in total, across all dates. */
  totalTaskCount: number;
  isLoadingTasks: boolean;
};

/** One teammate's profile and their assigned tasks. Performance is loaded separately by PerformanceOverview. */
/** The period is sent to GET /tasks as dueFrom / dueTo, so the server filters by due date. */
export function useTeamMemberDetail(id: string | undefined, range?: PerformanceRange): TeamMemberDetail {
  const memberQuery = useUser(id);
  const { from: dueFrom, to: dueTo } = range ? toPerformanceParams(range) : {};
  const hasRange = Boolean(dueFrom || dueTo);
  const tasksQuery = useTasks({ assigneeId: id, dueFrom, dueTo, size: MEMBER_TASKS_PAGE_SIZE }, Boolean(id));
  // Their total across all dates, for "4 of 12"; only needed while a period is chosen.
  const totalQuery = useTaskCounts({ assigneeId: id }, Boolean(id) && hasRange);

  const tasks = useMemo(
    () => (tasksQuery.data?.content ?? []).map(mapTaskResponseToEmployeeTask),
    [tasksQuery.data],
  );
  const matchingCount = tasksQuery.data?.totalElements ?? tasks.length;
  const member = memberQuery.data;

  return {
    member,
    isMemberManager: member ? isManager(member) : false,
    isLoadingMember: memberQuery.isLoading,
    isMemberError: memberQuery.isError,
    refetchMember: () => void memberQuery.refetch(),
    refresh: () => Promise.all([memberQuery.refetch(), tasksQuery.refetch()]),
    tasks,
    matchingCount,
    totalTaskCount: hasRange ? (totalQuery.data?.total ?? matchingCount) : matchingCount,
    isLoadingTasks: tasksQuery.isLoading,
  };
}
