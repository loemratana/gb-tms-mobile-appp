import { addDays, toDateKey } from "@/features/calendar/utils/calendarDates";
import type { PerformanceRange } from "@/features/team/utils/performancePeriod";

/** What Team analytics opens with. */
export const DEFAULT_ANALYTICS_RANGE: PerformanceRange = { kind: "month" };

export type AnalyticsDates = { from: string; to: string };

/**
 * The due-date range sent to GET /tasks/me/assigned-kpi. "This month" and "This year" cover the
 * whole month or year, so tasks due later still count; "Last 30/90 days" end today. All time sends
 * no dates.
 */
export function toAnalyticsDates(range: PerformanceRange, today: Date = new Date()): AnalyticsDates | undefined {
  const year = today.getFullYear();
  switch (range.kind) {
    case "all":
      return undefined;
    case "custom":
      return { from: range.from, to: range.to };
    case "month":
      return {
        from: toDateKey(new Date(year, today.getMonth(), 1)),
        to: toDateKey(new Date(year, today.getMonth() + 1, 0)),
      };
    case "30d":
      return { from: toDateKey(addDays(today, -29)), to: toDateKey(today) };
    case "90d":
      return { from: toDateKey(addDays(today, -89)), to: toDateKey(today) };
    case "year":
      return { from: toDateKey(new Date(year, 0, 1)), to: toDateKey(new Date(year, 11, 31)) };
  }
}
