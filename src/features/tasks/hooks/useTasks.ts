import { keepPreviousData, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";

import { listTaskAttachments } from "@/features/tasks/services/attachments.service";
import {
  getManagerAssignedKpi,
  getTaskById,
  getTaskCounts,
  getTaskReminderSettings,
  searchAllTasks,
  searchTasks,
} from "@/features/tasks/services/tasks.service";
import type { PageResponse, TaskResponse, TaskSearchParams } from "@/features/tasks/types/task.types";
import type { ReportFilter } from "@/features/team/types/reportFilter.types";

export const taskKeys = {
  all: ["tasks"] as const,
  lists: () => [...taskKeys.all, "list"] as const,
  list: (params: TaskSearchParams) => [...taskKeys.lists(), params] as const,
  /** Under `lists()` so task mutations refresh it too; holds one merged page. */
  allPages: (params: TaskSearchParams) => [...taskKeys.lists(), "all-pages", params] as const,
  details: () => [...taskKeys.all, "detail"] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
  attachments: (id: string) => [...taskKeys.detail(id), "attachments"] as const,
  submissions: (id: string) => [...taskKeys.detail(id), "submissions"] as const,
  reminderSettings: (id: string) =>
    [...taskKeys.detail(id), "reminder-settings"] as const,
  /** Aggregates (dashboards). Grouped so one invalidation refreshes them all. */
  summaries: () => [...taskKeys.all, "summary"] as const,
  counts: (params: TaskSearchParams) => [...taskKeys.summaries(), "counts", params] as const,
  managerAssignedKpi: (dates?: { from: string; to: string }, filter?: ReportFilter) =>
    [...taskKeys.summaries(), "assigned-kpi", dates ?? "all", filter ?? {}] as const,
};

/** A task was created/changed/deleted: refresh every list and every dashboard number. */
export function invalidateTaskListsAndSummaries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: taskKeys.summaries() });
}

/** Exact server-side task counts — use instead of counting a fetched page, which caps out. */
export function useTaskCounts(params: TaskSearchParams, enabled = true) {
  return useQuery({
    queryKey: taskKeys.counts(params),
    queryFn: () => getTaskCounts(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useTasks(params: TaskSearchParams = {}, enabled = true) {
  return useQuery({
    queryKey: taskKeys.list(params),
    queryFn: () => searchTasks(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** Every matching task across all pages — for client-side grouping that can't miss rows (calendar). */
export function useAllTasks(params: Omit<TaskSearchParams, "page"> = {}, enabled = true) {
  return useQuery({
    queryKey: taskKeys.allPages(params),
    queryFn: () => searchAllTasks(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** The task as it appears in any already-loaded task list, if there is one. */
function findTaskInCachedLists(queryClient: QueryClient, id: string): TaskResponse | undefined {
  const pages = queryClient.getQueriesData<PageResponse<TaskResponse>>({ queryKey: taskKeys.lists() });
  for (const [, page] of pages) {
    const match = page?.content.find((task) => task.id === id);
    if (match) return match;
  }
  return undefined;
}

export function useTask(id: string | undefined) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: taskKeys.detail(id ?? ""),
    queryFn: () => getTaskById(id as string),
    enabled: Boolean(id),
    // Opening a task from a list: show the list's copy at once instead of a
    // skeleton, while the full task loads in the background.
    placeholderData: () => (id ? findTaskInCachedLists(queryClient, id) : undefined),
  });
}

export function useTaskAttachments(id: string | undefined) {
  return useQuery({
    queryKey: taskKeys.attachments(id ?? ""),
    queryFn: () => listTaskAttachments(id as string),
    enabled: Boolean(id),
  });
}

export function useTaskReminderSettings(id: string | undefined) {
  return useQuery({
    queryKey: taskKeys.reminderSettings(id ?? ""),
    queryFn: () => getTaskReminderSettings(id as string),
    enabled: Boolean(id),
  });
}

/**
 * KPIs for tasks the user assigned; pass a due-date range to count only tasks due in it, and a filter
 * to narrow them to a department and/or position.
 */
export function useManagerAssignedKpi(dates?: { from: string; to: string }, filter?: ReportFilter) {
  return useQuery({
    queryKey: taskKeys.managerAssignedKpi(dates, filter),
    queryFn: () => getManagerAssignedKpi(dates, filter),
    // Keep the numbers on screen while a new period or filter loads.
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
