import { api, type ApiEnvelope } from "@/shared/api";
import type {
  AssignMultipleUsersRequest,
  AssignTaskRequest,
  CreateTaskCommentRequest,
  CreateTaskRequest,
  ManagerAssignedKpiResponse,
  PageResponse,
  TaskAssignmentResponse,
  TaskCommentResponse,
  TaskCountsResponse,
  TaskReminderSettingsResponse,
  TaskResponse,
  TaskSearchParams,
  TaskStatus,
  UpdateTaskReminderSettingsRequest,
  UpdateTaskRequest,
} from "@/features/tasks/types/task.types";

/** Pagination/sort don't apply; `taskStatus` and `overdue` are ignored (they're the breakdown). */
export async function getTaskCounts(
  params: Omit<TaskSearchParams, "page" | "size" | "sort"> = {}
): Promise<TaskCountsResponse> {
  const { data } = await api.get<ApiEnvelope<TaskCountsResponse>>("/tasks/counts", { params });
  return data.data;
}

/** Soft delete (archive): the task and its subtasks disappear from lists and dashboards. */
export async function deleteTask(id: string): Promise<void> {
  await api.delete(`/tasks/${id}`);
}

export async function createTask(input: CreateTaskRequest): Promise<TaskResponse> {
  const { data } = await api.post<ApiEnvelope<TaskResponse>>("/tasks", input);
  return data.data;
}

export async function searchTasks(
  params: TaskSearchParams = {}
): Promise<PageResponse<TaskResponse>> {
  const { data } = await api.get<ApiEnvelope<PageResponse<TaskResponse>>>("/tasks", {
    params,
  });
  return data.data;
}

/** Safety cap for `searchAllTasks`: 20 pages of 200 is far more than any one person's calendar holds. */
const MAX_PAGES = 20;

/**
 * Every task matching `params`, fetched page by page. For screens that must not silently drop rows
 * past the first page (the calendar groups by due date client-side). Returns one merged page so it
 * sits in the task-list cache next to ordinary pages.
 */
export async function searchAllTasks(
  params: Omit<TaskSearchParams, "page"> = {}
): Promise<PageResponse<TaskResponse>> {
  const first = await searchTasks({ ...params, page: 0 });
  const content = [...first.content];
  let last = first;
  for (let page = 1; !last.last && page < Math.min(first.totalPages, MAX_PAGES); page += 1) {
    last = await searchTasks({ ...params, page });
    content.push(...last.content);
  }
  return { ...first, content, page: 0, size: content.length, totalPages: 1, first: true, last: true, empty: content.length === 0 };
}

export async function getTaskById(id: string): Promise<TaskResponse> {
  const { data } = await api.get<ApiEnvelope<TaskResponse>>(`/tasks/${id}`);
  return data.data;
}

export async function updateTask(
  id: string,
  input: UpdateTaskRequest
): Promise<TaskResponse> {
  const { data } = await api.put<ApiEnvelope<TaskResponse>>(`/tasks/${id}`, input);
  return data.data;
}

export async function assignTask(
  id: string,
  input: AssignTaskRequest
): Promise<TaskResponse> {
  const { data } = await api.patch<ApiEnvelope<TaskResponse>>(
    `/tasks/${id}/assignee`,
    input
  );
  return data.data;
}

/**
 * Chooses who besides the creator may approve the task's work, or clears it with null. Only the
 * creator may call this.
 */
export async function setTaskReviewer(id: string, reviewerId: string | null): Promise<TaskResponse> {
  const { data } = await api.patch<ApiEnvelope<TaskResponse>>(`/tasks/${id}/reviewer`, { reviewerId });
  return data.data;
}

/** Adds one or more additional collaborators to a task beyond its primary assignee. */
export async function assignAdditionalUsers(
  id: string,
  input: AssignMultipleUsersRequest
): Promise<TaskAssignmentResponse[]> {
  const { data } = await api.post<ApiEnvelope<TaskAssignmentResponse[]>>(
    `/tasks/${id}/assignees`,
    input
  );
  return data.data;
}

export async function changeTaskStatus(
  id: string,
  status: TaskStatus
): Promise<TaskResponse> {
  const { data } = await api.patch<ApiEnvelope<TaskResponse>>(`/tasks/${id}/status`, {
    status,
  });
  return data.data;
}

export async function getTaskReminderSettings(
  id: string
): Promise<TaskReminderSettingsResponse> {
  const { data } = await api.get<ApiEnvelope<TaskReminderSettingsResponse>>(
    `/tasks/${id}/reminder-settings`
  );
  return data.data;
}

export async function updateTaskReminderSettings(
  id: string,
  input: UpdateTaskReminderSettingsRequest
): Promise<TaskReminderSettingsResponse> {
  const { data } = await api.patch<ApiEnvelope<TaskReminderSettingsResponse>>(
    `/tasks/${id}/reminder-settings`,
    input
  );
  return data.data;
}

export async function addTaskComment(
  taskId: string,
  input: CreateTaskCommentRequest
): Promise<TaskCommentResponse> {
  const { data } = await api.post<ApiEnvelope<TaskCommentResponse>>(
    `/tasks/${taskId}/comments`,
    input
  );
  return data.data;
}

export async function listTaskComments(
  taskId: string
): Promise<TaskCommentResponse[]> {
  const { data } = await api.get<ApiEnvelope<TaskCommentResponse[]>>(
    `/tasks/${taskId}/comments`
  );
  return data.data;
}

export async function getManagerAssignedKpi(): Promise<ManagerAssignedKpiResponse> {
  const { data } = await api.get<ApiEnvelope<ManagerAssignedKpiResponse>>(
    "/tasks/me/assigned-kpi"
  );
  // The server omits `data` when it's null; React Query rejects undefined, so surface it as an error state.
  if (data?.data == null) {
    throw new Error("Assigned-task KPIs are unavailable right now.");
  }
  return data.data;
}
