import type { Priority, TaskResponse } from "@/features/tasks/types/task.types";

/** Why a task is in today's focus, most urgent first. */
export type FocusReason = "overdue" | "rework" | "dueToday" | "dueTomorrow" | "inProgress" | "blocked";

/** The one button a focus card offers. */
export type FocusAction = "start" | "submit" | "resubmit" | "open";

export type FocusItem = {
  task: TaskResponse;
  reason: FocusReason;
  action: FocusAction;
  /** Whole days past the due date; 0 unless overdue. */
  daysOverdue: number;
};

export type MyDay = {
  /** The top tasks to work on, best first (at most `limit`). */
  items: FocusItem[];
  /** Every task that is overdue, needs rework or is due today, not just the ones shown. */
  urgentCount: number;
  /** Submitted and waiting for a reviewer: nothing for the person to do. */
  inReviewCount: number;
};

export const MY_DAY_LIMIT = 3;

const REASON_ORDER: Record<FocusReason, number> = {
  overdue: 0,
  rework: 1,
  dueToday: 2,
  dueTomorrow: 3,
  inProgress: 4,
  blocked: 5,
};

const PRIORITY_ORDER: Record<Priority, number> = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

const URGENT_REASONS: ReadonlySet<FocusReason> = new Set(["overdue", "rework", "dueToday"]);

/** Statuses where the person still owes work, as on the server (TaskStatus.OWES_WORK). */
const OWES_WORK = new Set(["TODO", "IN_PROGRESS", "REJECTED", "BLOCKED"]);

/** "yyyy-MM-dd" for a local date. */
export function toDateKey(date: Date): string {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function addDays(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  return toDateKey(new Date(year, month - 1, day + days));
}

function daysBetween(fromKey: string, toKey: string): number {
  const toUtc = (key: string) => {
    const [year, month, day] = key.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return Math.round((toUtc(toKey) - toUtc(fromKey)) / 86_400_000);
}

function actionFor(status: TaskResponse["status"]): FocusAction {
  switch (status) {
    case "TODO":
      return "start";
    case "IN_PROGRESS":
      return "submit";
    case "REJECTED":
      return "resubmit";
    default:
      // BLOCKED: needs someone else first, so open it rather than offer a step the server refuses.
      return "open";
  }
}

function reasonFor(task: TaskResponse, today: string): FocusReason | null {
  const due = task.dueDate?.slice(0, 10) ?? null;
  // The server's flag uses the business timezone; fall back to the device date for older servers.
  const isOverdue = task.overdue ?? (due !== null && due < today);
  if (isOverdue) return "overdue";
  if (task.status === "REJECTED") return "rework";
  if (due === today) return "dueToday";
  if (task.status === "TODO" && due === addDays(today, 1)) return "dueTomorrow";
  if (task.status === "IN_PROGRESS") return "inProgress";
  if (task.status === "BLOCKED") return "blocked";
  // A to-do due later isn't today's business; it stays in My work → Upcoming.
  return null;
}

/**
 * Picks what the person should work on today from their own tasks: overdue first, then work sent
 * back for changes, due today, not-started work due tomorrow, then work under way. Ties go to the
 * higher priority, then the earlier due date. Group parents are skipped: each member works on
 * their own copy (a subtask), which is in the list itself.
 */
export function buildMyDay(tasks: TaskResponse[], now: Date = new Date(), limit = MY_DAY_LIMIT): MyDay {
  const today = toDateKey(now);
  const candidates: FocusItem[] = [];
  let inReviewCount = 0;

  for (const task of tasks) {
    if (task.groupTask) continue;
    if (task.status === "IN_REVIEW") inReviewCount += 1;
    if (!OWES_WORK.has(task.status)) continue;

    const reason = reasonFor(task, today);
    if (!reason) continue;
    const due = task.dueDate?.slice(0, 10);
    candidates.push({
      task,
      reason,
      action: actionFor(task.status),
      daysOverdue: reason === "overdue" && due ? Math.max(0, daysBetween(due, today)) : 0,
    });
  }

  candidates.sort(
    (a, b) =>
      REASON_ORDER[a.reason] - REASON_ORDER[b.reason] ||
      PRIORITY_ORDER[a.task.priority] - PRIORITY_ORDER[b.task.priority] ||
      (a.task.dueDate ?? "9999").localeCompare(b.task.dueDate ?? "9999"),
  );

  return {
    items: candidates.slice(0, limit),
    urgentCount: candidates.filter((item) => URGENT_REASONS.has(item.reason)).length,
    inReviewCount,
  };
}

/** The line under "My day". */
export function summarizeMyDay(day: MyDay): string {
  const review = day.inReviewCount > 0 ? ` · ${day.inReviewCount} waiting for review` : "";
  if (day.urgentCount > 0) {
    return `${day.urgentCount} ${day.urgentCount === 1 ? "thing needs" : "things need"} you today${review}`;
  }
  if (day.items.length > 0) return `Nothing urgent. Keep your work moving${review}`;
  return `All clear for today${review}`;
}
