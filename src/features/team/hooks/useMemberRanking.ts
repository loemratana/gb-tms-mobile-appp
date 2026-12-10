import { useCurrentLeaderboard } from "@/features/team/hooks/useCurrentLeaderboard";
import { useLeaderboard } from "@/features/team/hooks/useLeaderboard";
import type { LeaderboardEntry } from "@/features/team/types/leaderboard.types";
import { formatSelection } from "@/features/team/utils/leaderboardPeriod";
import {
  formatPerformanceRange,
  toLeaderboardDates,
  type PerformanceRange,
} from "@/features/team/utils/performancePeriod";

type MemberRanking = {
  /** Their row in the department ranking; undefined while loading or when they aren't listed. */
  entry: LeaderboardEntry | undefined;
  /** How many people in the department are rated, for "#2 of 8". */
  ratedCount: number;
  /** The days the ranking covers, e.g. "December 2026" or "1 Nov – 30 Nov 2026". */
  periodLabel: string;
  isLoading: boolean;
};

/**
 * One teammate's place in their department's ranking for the screen's period. "All time" has no
 * start date, which the ranking needs, so it shows the current month (or last month while nobody is
 * rated yet) instead.
 */
export function useMemberRanking(
  memberId: string | undefined,
  departmentId: string | undefined,
  range: PerformanceRange,
): MemberRanking {
  const enabled = Boolean(memberId && departmentId);
  const dates = toLeaderboardDates(range);

  const current = useCurrentLeaderboard(departmentId, enabled && !dates);
  // Both hooks always run (rules of hooks); only the one in use is enabled.
  const ranged = useLeaderboard({ departmentId, from: dates?.from ?? "", to: dates?.to ?? "" }, enabled && Boolean(dates));
  const data = dates ? ranged.data : current.data;
  const entries = data?.entries ?? [];

  return {
    entry: entries.find((entry) => entry.userId === memberId),
    ratedCount: entries.filter((entry) => entry.rated).length,
    periodLabel: dates ? formatPerformanceRange(range) : formatSelection(current.selection),
    isLoading: enabled && (dates ? ranged.isLoading : current.isLoading),
  };
}
