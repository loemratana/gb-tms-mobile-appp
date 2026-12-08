import { useMemo } from "react";

import { useCurrentLeaderboard } from "@/features/team/hooks/useCurrentLeaderboard";
import { useLeaderboard } from "@/features/team/hooks/useLeaderboard";
import type { LeaderboardEntry, LeaderboardParams } from "@/features/team/types/leaderboard.types";
import type { LeaderboardSelection } from "@/features/team/utils/leaderboardPeriod";
import { toPerformanceParams, type PerformanceRange } from "@/features/team/utils/performancePeriod";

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

/** Leaderboard query for a chosen range; undefined for "All time", which the ranking can't do. */
function toRangeParams(range: PerformanceRange | null): LeaderboardParams | undefined {
  if (!range) return undefined;
  const { from, to } = toPerformanceParams(range);
  return from && to ? { from, to } : undefined;
}

/**
 * The viewer's department ranking, keyed by person so the roster can show each teammate's
 * performance on their own row. With no `range` it's "now" (this month, or last month while nobody
 * is rated yet); with a range, exactly those days. Rankings are per department, so pass `enabled`
 * false for viewers who don't belong to one.
 */
export function useTeamPerformance(enabled: boolean, range: PerformanceRange | null = null): TeamPerformance {
  const rangeParams = toRangeParams(range);
  const hasRange = Boolean(rangeParams);

  const current = useCurrentLeaderboard(undefined, enabled && !hasRange);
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
