import type { ManagerAssignedKpiResponse } from "@/features/tasks/types/task.types";

export type WeeklyProductivityDatum = {
  /** "YYYY-MM-DD". */
  date: string;
  /** Short weekday, e.g. "Wed". */
  day: string;
  completed: number;
};

export type EmployeeWorkloadDatum = {
  id: string;
  /** Full name: the workload list has room for it (the old bar chart cut it to a first name). */
  name: string;
  avatarUrl: string | null;
  tasks: number;
};

/** Day-of-week label per ISO date, e.g. "2026-09-02" -> "Wed". */
function dayLabel(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

/** Weekly completions for tasks THIS manager assigned (from the assigned-KPI response). */
export function toManagerAssignedWeeklyProductivityData(
  kpi: ManagerAssignedKpiResponse,
): WeeklyProductivityDatum[] {
  return kpi.weeklyCompletions.map((item) => ({
    date: item.date,
    day: dayLabel(item.date),
    completed: item.count,
  }));
}

/** Per-assignee workload among tasks THIS manager assigned (from the assigned-KPI response). */
export function toManagerAssignedEmployeeWorkloadData(
  kpi: ManagerAssignedKpiResponse,
): EmployeeWorkloadDatum[] {
  return kpi.memberWorkload.slice(0, 5).map((member) => ({
    id: member.memberId,
    name: member.memberName,
    avatarUrl: member.avatarUrl ?? null,
    tasks: member.taskCount,
  }));
}

/** Open tasks per person across everyone with assigned work, rounded; 0 when nobody has any. */
export function getAverageWorkload(kpi: ManagerAssignedKpiResponse): number {
  const members = kpi.memberWorkload;
  if (members.length === 0) return 0;
  return Math.round(members.reduce((sum, member) => sum + member.taskCount, 0) / members.length);
}

export type PersonProgressDatum = {
  id: string;
  name: string;
  avatarUrl: string | null;
  done: number;
  overdue: number;
  /** Not done and not overdue. */
  open: number;
  total: number;
};

/** People with the most assigned tasks first, each split into done, overdue and still open. */
export function toPersonProgressData(kpi: ManagerAssignedKpiResponse, limit = 5): PersonProgressDatum[] {
  return kpi.topPerformers
    .filter((member) => member.totalTasks > 0)
    .map((member) => ({
      id: member.memberId,
      name: member.memberName,
      avatarUrl: member.avatarUrl,
      done: member.completedTasks,
      overdue: member.overdueTasks,
      open: Math.max(member.totalTasks - member.completedTasks - member.overdueTasks, 0),
      total: member.totalTasks,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}
