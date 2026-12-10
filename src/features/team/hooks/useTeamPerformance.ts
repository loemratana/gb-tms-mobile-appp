import { useMemo } from "react";

import { useCurrentLeaderboard } from "@/features/team/hooks/useCurrentLeaderboard";
import { useLeaderboard } from "@/features/team/hooks/useLeaderboard";
import type { LeaderboardEntry, LeaderboardParams } from "@/features/team/types/leaderboard.types";
import type { ReportFilter } from "@/features/team/types/reportFilter.types";
import type { LeaderboardSelection } from "@/features/team/utils/leaderboardPeriod";
import { toLeaderboardDates, type PerformanceRange } from "@/features/team/utils/performancePeriod";

type TeamPerformance = {
  /** Each teammate's rank, stars and score for the period, by user id. */
  entriesByUserId: ReadonlyMap<string, LeaderboardEntry>;
  /** The month shown when no range is chosen: this month, or last month while nobody is rated yet. */
  selection: LeaderboardSelection;
  /** True only without a chosen range, while falling back to last month. */
  isLastMonth: boolean;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
};

/**
 * A department's ranking, keyed by person so the roster can show each teammate's performance on
 * their own row. With no `range` it's "now" (this month, or last month while nobody is rated yet);
 * with a range, exactly those days. Rankings are per department, so pass `enabled` false for viewers
 * who don't belong to one.
 *
 * @param filter the department to rank (always pass it: with none the server ranks the whole company
 *   for viewers with reports:view:all) and, optionally, one position in it
 */
export function useTeamPerformance(
  enabled: boolean,
  range: PerformanceRange | null = null,
  filter: ReportFilter = {},
): TeamPerformance {
  const dates = toLeaderboardDates(range);
  const rangeParams: LeaderboardParams | undefined = dates
    ? {
        ...dates,
        ...(filter.departmentId ? { departmentId: filter.departmentId } : {}),
        ...(filter.positionId ? { positionId: filter.positionId } : {}),
      }
    : undefined;
  const hasRange = Boolean(rangeParams);

  const current = useCurrentLeaderboard(filter.departmentId, enabled && !hasRange, filter.positionId);
  // Both hooks always run (rules of hooks); only the one in use is enabled.
  const ranged = useLeaderboard(rangeParams ?? { from: "", to: "" }, enabled && hasRange);
  const data = hasRange ? ranged.data : current.data;

  const entriesByUserId = useMemo(
    () => new Map((data?.entries ?? []).map((entry) => [entry.userId, entry])),
    [data],
  );

  return {
    entriesByUserId,
    selection: current.selection,
    isLastMonth: !hasRange && current.isLastMonth,
    isLoading: enabled && (hasRange ? ranged.isLoading : current.isLoading),
    isError: enabled && (hasRange ? ranged.isError : current.isError),
    refetch: () => {
      if (hasRange) void ranged.refetch();
      else current.refetch();
    },
  };
}
