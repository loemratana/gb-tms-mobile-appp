import type { ProgressStreak, WeekRecap } from "@/features/progress/types/progress.types";

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** The line under the streak number. */
export function streakMessage(streak: ProgressStreak): string {
  if (streak.current === 0 && streak.best === 0) return "Deliver a task on time to start your streak.";
  if (streak.current === 0) return "Your last task was late. Deliver the next one on time to start again.";
  if (streak.current >= streak.best && streak.current > 1) return "Your best run yet. Keep it going!";
  const toBest = streak.best - streak.current;
  if (toBest > 0) return `${plural(toBest, "more on-time task", "more on-time tasks")} to match your best.`;
  return "Nice start. Keep delivering on time.";
}

/** On-time share of the week's deliveries, 0–100; null when nothing was delivered. */
export function onTimePercent(week: WeekRecap): number | null {
  return week.delivered === 0 ? null : Math.round((week.onTime / week.delivered) * 100);
}

/** "+2 vs last week", "Same as last week" or "−1 vs last week". */
export function compareWeeks(thisWeek: number, lastWeek: number): { label: string; trend: "up" | "down" | "same" } {
  const diff = thisWeek - lastWeek;
  if (diff === 0) return { label: "Same as last week", trend: "same" };
  return { label: `${diff > 0 ? "+" : "−"}${Math.abs(diff)} vs last week`, trend: diff > 0 ? "up" : "down" };
}

/** One plain sentence about the week, for the top of the recap. */
export function weekSummary(thisWeek: WeekRecap, lastWeek: WeekRecap): string {
  if (thisWeek.delivered === 0) {
    return lastWeek.delivered > 0
      ? `Nothing delivered yet this week. Last week you delivered ${plural(lastWeek.delivered, "task", "tasks")}.`
      : "Nothing delivered yet this week.";
  }
  const delivered = `You delivered ${plural(thisWeek.delivered, "task", "tasks")}`;
  const onTime = thisWeek.late === 0 ? ", all on time" : `, ${thisWeek.onTime} on time`;
  const diff = thisWeek.delivered - lastWeek.delivered;
  const versus = diff > 0 ? ` — ${diff} more than last week` : "";
  return `${delivered}${onTime}${versus}.`;
}
