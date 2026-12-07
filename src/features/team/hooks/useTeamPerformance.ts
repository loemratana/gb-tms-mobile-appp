import { useMemo } from "react";

import { useCurrentLeaderboard } from "@/features/team/hooks/useCurrentLeaderboard";
import type { LeaderboardEntry } from "@/features/team/types/leaderboard.types";
import type { LeaderboardSelection } from "@/features/team/utils/leaderboardPeriod";

type TeamPerformance = {
  /** Each teammate's rank, stars and score for `selection`, by user id. */
  entriesByUserId: ReadonlyMap<string, LeaderboardEntry>;
  /** The month shown: this month, or last month while nobody is rated yet this month. */
  selection: LeaderboardSelection;
  isLastMonth: boolean;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
};

/**
 * The viewer's department ranking right now, keyed by person so the roster can show each
 * teammate's performance on their own row. Rankings are per department, so pass `enabled` false for
 * viewers who don't belong to one.
 */
export function useTeamPerformance(enabled: boolean): TeamPerformance {
  const leaderboard = useCurrentLeaderboard(undefined, enabled);
  const { data } = leaderboard;

  const entriesByUserId = useMemo(
    () => new Map((data?.entries ?? []).map((entry) => [entry.userId, entry])),
    [data],
  );

  return {
    entriesByUserId,
    selection: leaderboard.selection,
    isLastMonth: leaderboard.isLastMonth,
    isLoading: enabled && leaderboard.isLoading,
    isError: enabled && leaderboard.isError,
    refetch: leaderboard.refetch,
  };
}
