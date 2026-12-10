import { addDays, parseDateKey, toDateKey } from "@/features/calendar/utils/calendarDates";
import type { UserPerformanceParams } from "@/features/users/types/user.types";

export type PerformancePreset = "all" | "month" | "30d" | "90d" | "year";

/** A quick preset, or a custom range picked on the calendar ("YYYY-MM-DD", inclusive). */
export type PerformanceRange =
  | { kind: PerformancePreset }
  | { kind: "custom"; from: string; to: string };

export const PERFORMANCE_PRESETS: { value: PerformancePreset; label: string }[] = [
  { value: "all", label: "All time" },
  { value: "month", label: "This month" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "year", label: "This year" },
];

export const DEFAULT_PERFORMANCE_RANGE: PerformanceRange = { kind: "all" };

/** The team ranking needs both ends of a range, so it has no "All time". */
export const TEAM_PERFORMANCE_PRESETS = PERFORMANCE_PRESETS.filter((preset) => preset.value !== "all");

/** Date range sent to GET /users/{id}/performance; presets end today. Filters by task creation date. */
export function toPerformanceParams(range: PerformanceRange, today: Date = new Date()): UserPerformanceParams {
  const to = toDateKey(today);
  switch (range.kind) {
    case "custom":
      return { from: range.from, to: range.to };
    case "month":
      return { from: toDateKey(new Date(today.getFullYear(), today.getMonth(), 1)), to };
    case "30d":
      return { from: toDateKey(addDays(today, -29)), to };
    case "90d":
      return { from: toDateKey(addDays(today, -89)), to };
    case "year":
      return { from: toDateKey(new Date(today.getFullYear(), 0, 1)), to };
    default:
      return {};
  }
}

function formatDay(dateKey: string, withYear: boolean): string {
  return parseDateKey(dateKey).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
  });
}

/** Button label: "Last 30 days", or "14 Oct – 12 Nov 2026" / "3 Nov 2026" for a custom range. */
export function formatPerformanceRange(range: PerformanceRange): string {
  if (range.kind !== "custom") {
    return PERFORMANCE_PRESETS.find((preset) => preset.value === range.kind)?.label ?? "All time";
  }
  if (range.from === range.to) return formatDay(range.from, true);
  const isSameYear = range.from.slice(0, 4) === range.to.slice(0, 4);
  return `${formatDay(range.from, !isSameYear)} – ${formatDay(range.to, true)}`;
}

/**
 * The period's actual dates, short and without the current year: "1–9 Dec", "10 Nov – 9 Dec",
 * "3 Nov 2025 – 9 Dec". "All time" has no dates, so it reads "Every task".
 */
export function formatPeriodDates(range: PerformanceRange, today: Date = new Date()): string {
  const { from, to } = toPerformanceParams(range, today);
  if (!from || !to) return "Every task";
  const currentYear = String(today.getFullYear());
  const showYear = (dateKey: string) => dateKey.slice(0, 4) !== currentYear;
  if (from === to) return formatDay(from, showYear(from));
  if (from.slice(0, 7) === to.slice(0, 7)) {
    return `${Number(from.slice(8))}–${formatDay(to, showYear(to))}`;
  }
  const isSameYear = from.slice(0, 4) === to.slice(0, 4);
  return `${formatDay(from, !isSameYear || showYear(from))} – ${formatDay(to, showYear(to))}`;
}

type PeriodMarking = {
  startingDay?: boolean;
  endingDay?: boolean;
  color: string;
  textColor: string;
};

/** react-native-calendars "period" marks for every day from `from` to `to` (or just `from`). */
export function buildRangeMarks(
  from: string,
  to: string | null,
  colors: { edge: string; edgeText: string; middle: string; middleText: string },
): Record<string, PeriodMarking> {
  const end = to ?? from;
  const marks: Record<string, PeriodMarking> = {};
  for (let day = parseDateKey(from); toDateKey(day) <= end; day = addDays(day, 1)) {
    const key = toDateKey(day);
    const isEdge = key === from || key === end;
    marks[key] = {
      startingDay: key === from,
      endingDay: key === end,
      color: isEdge ? colors.edge : colors.middle,
      textColor: isEdge ? colors.edgeText : colors.middleText,
    };
  }
  return marks;
}

/**
 * The range as leaderboard dates, or undefined when it has no start ("All time"): the ranking needs
 * both ends, so callers fall back to the current month.
 */
export function toLeaderboardDates(
  range: PerformanceRange | null | undefined,
  today: Date = new Date(),
): { from: string; to: string } | undefined {
  if (!range) return undefined;
  const { from, to } = toPerformanceParams(range, today);
  return from && to ? { from, to } : undefined;
}
