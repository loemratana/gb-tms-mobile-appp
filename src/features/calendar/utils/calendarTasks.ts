import type { BookingResponse } from "@/features/meetings/types/meeting.types";
import type { TaskResponse, TaskStatus } from "@/features/tasks/types/task.types";
import { apiTaskStatusTone, toneColors, type Tone } from "@/shared/ui/theme";

import { toDateKey } from "./calendarDates";

const CLOSED_STATUSES: readonly TaskStatus[] = ["DONE", "APPROVED", "CANCELLED"];

/**
 * Same rule as the Tasks screens (`isTaskOverdue` in task.utils): the server's `overdue` flag wins,
 * since it uses the business timezone; otherwise an open task whose due date has passed.
 */
export function isTaskOverdue(task: TaskResponse): boolean {
  if (task.overdue !== undefined) return task.overdue;
  if (!task.dueDate || CLOSED_STATUSES.includes(task.status)) return false;
  return task.dueDate < toDateKey(new Date());
}

/** Badge tone for a task: overdue open tasks read as an error whatever their status. */
export function getTaskTone(task: TaskResponse): Tone {
  return isTaskOverdue(task) ? "error" : apiTaskStatusTone[task.status];
}

/** A task's status colour (overdue open tasks are red). Read on render so it follows light/dark. */
export function getTaskColor(task: TaskResponse): string {
  return toneColors[getTaskTone(task)].color;
}

/**
 * Which status colours a day in the month grid when it has several tasks: the one that needs
 * attention first. Overdue, then not started, in progress, waiting for review, done, cancelled.
 */
const DAY_TONE_PRIORITY: readonly Tone[] = ["error", "warning", "info", "violet", "success", "neutral"];

/** The tone a calendar day shows for its tasks, or null when nothing is due that day. */
export function getDayStatusTone(tasks: readonly TaskResponse[]): Tone | null {
  let best: Tone | null = null;
  for (const task of tasks) {
    const tone = getTaskTone(task);
    if (best === null || DAY_TONE_PRIORITY.indexOf(tone) < DAY_TONE_PRIORITY.indexOf(best)) best = tone;
  }
  return best;
}

export function getTasksForDate(tasks: TaskResponse[], dateKey: string): TaskResponse[] {
  return tasks
    .filter((task) => task.dueDate === dateKey)
    .sort((a, b) => a.title.localeCompare(b.title));
}

/** Meetings on one day, earliest first. */
export function getMeetingsForDate(meetings: BookingResponse[], dateKey: string): BookingResponse[] {
  return meetings
    .filter((meeting) => meeting.date === dateKey)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
}

/** One small bar in a month-grid day: a task in its status colour, or a meeting. */
export type DayIndicator = { kind: "task"; tone: Tone } | { kind: "meeting" };

export type DayIndicators = { items: DayIndicator[]; extraCount: number; total: number };

/**
 * The bars a month-grid day shows: tasks most urgent first (same order as `getDayStatusTone`),
 * then meetings, capped at `max`; `extraCount` is what didn't fit, for a "+N".
 */
export function getDayIndicators(tasks: readonly TaskResponse[], meetingCount: number, max = 3): DayIndicators {
  const taskItems: DayIndicator[] = tasks
    .map((task) => getTaskTone(task))
    .sort((a, b) => DAY_TONE_PRIORITY.indexOf(a) - DAY_TONE_PRIORITY.indexOf(b))
    .map((tone) => ({ kind: "task", tone }));
  const meetingItems: DayIndicator[] = Array.from({ length: meetingCount }, () => ({ kind: "meeting" }));
  const all = [...taskItems, ...meetingItems];
  return { items: all.slice(0, max), extraCount: Math.max(0, all.length - max), total: all.length };
}

/** What the calendar shows, from the header's filter: everything, only due tasks, or only meetings. */
export type CalendarItemFilter = "all" | "tasks" | "meetings";

/** The tasks and meetings the calendar draws under `filter`. */
export function filterCalendarItems(
  tasks: TaskResponse[],
  meetings: BookingResponse[],
  filter: CalendarItemFilter,
): { tasks: TaskResponse[]; meetings: BookingResponse[] } {
  return {
    tasks: filter === "meetings" ? [] : tasks,
    meetings: filter === "tasks" ? [] : meetings,
  };
}

export type CalendarTaskGroupKey = "overdue" | "todo" | "inProgress" | "review" | "done";

export type CalendarTaskGroup = { key: CalendarTaskGroupKey; label: string; tone: Tone; tasks: TaskResponse[] };

const TASK_GROUPS: readonly Omit<CalendarTaskGroup, "tasks">[] = [
  { key: "overdue", label: "Overdue", tone: "error" },
  { key: "todo", label: "To do", tone: "warning" },
  { key: "inProgress", label: "In progress", tone: "info" },
  { key: "review", label: "In review", tone: "violet" },
  { key: "done", label: "Done", tone: "success" },
];

function getTaskGroupKey(task: TaskResponse): CalendarTaskGroupKey {
  if (isTaskOverdue(task)) return "overdue";
  switch (task.status) {
    case "IN_PROGRESS":
      return "inProgress";
    case "IN_REVIEW":
      return "review";
    case "DONE":
    case "APPROVED":
    case "CANCELLED":
      return "done";
    default:
      // To do, blocked, and work sent back for changes all still need starting (again).
      return "todo";
  }
}

/** A day's tasks under status headings, most urgent first (Overdue … Done); empty groups are left out. */
export function groupCalendarTasks(tasks: readonly TaskResponse[]): CalendarTaskGroup[] {
  return TASK_GROUPS.map((group) => ({ ...group, tasks: tasks.filter((task) => getTaskGroupKey(task) === group.key) })).filter(
    (group) => group.tasks.length > 0,
  );
}
