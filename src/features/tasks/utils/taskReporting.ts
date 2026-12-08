import type { TaskParticipant, TaskResponse } from "@/features/tasks/types/task.types";

type ReportingFields = Pick<TaskResponse, "creator"> & {
  reviewer?: TaskResponse["reviewer"];
  reportsTo?: TaskResponse["reportsTo"];
};

/**
 * Who the task's work is reported to: its creator and the reviewer the creator named, whatever their
 * role or department. The server's list wins: it also knows when the department manager has taken
 * over because neither account is active. Older servers don't send it.
 */
export function getReportsTo(task: ReportingFields): TaskParticipant[] {
  if (task.reportsTo) return task.reportsTo;
  const people = [task.creator, task.reviewer].filter((person): person is TaskParticipant => Boolean(person));
  return people.filter((person, index) => people.findIndex((other) => other.id === person.id) === index);
}

/** True when the user approves or rejects this task's submitted work. */
export function isReportedTo(task: ReportingFields | undefined, userId: string | undefined): boolean {
  if (!task || !userId) return false;
  return getReportsTo(task).some((person) => person.id === userId);
}

/**
 * The work is reported to the user and nobody else (their own task with no active reviewer, or a
 * department manager's own work while standing in for a creator who left): submitting completes it
 * straight away. False when nobody can review, as the server then keeps it waiting.
 */
export function isSelfReviewed(task: ReportingFields | undefined, userId: string | undefined): boolean {
  if (!task || !userId) return false;
  const people = getReportsTo(task);
  return people.length > 0 && people.every((person) => person.id === userId);
}

/**
 * Set when the department manager has taken over because the creator (and any reviewer) is no longer
 * active: says whose place they took. Null otherwise.
 */
export function standInNote(task: ReportingFields): string | null {
  const people = getReportsTo(task);
  const isStandIn =
    people.length > 0 && people.every((person) => person.id !== task.creator?.id && person.id !== task.reviewer?.id);
  return isStandIn && task.creator ? `Standing in for ${task.creator.name}` : null;
}

/** "Reports to Sokha" / "Reports to Sokha and Dara" for the detail screen; null when unknown. */
export function reportsToLabel(task: ReportingFields): string | null {
  const names = getReportsTo(task).map((person) => person.name);
  if (names.length === 0) return null;
  return `Reports to ${names.join(" and ")}`;
}
