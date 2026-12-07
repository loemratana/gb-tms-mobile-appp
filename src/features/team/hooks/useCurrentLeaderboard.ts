import { useMemo } from "react";

import { useLeaderboard } from "@/features/team/hooks/useLeaderboard";
import {
  currentSelection,
  shiftSelection,
  toLeaderboardParams,
  type LeaderboardSelection,
} from "@/features/team/utils/leaderboardPeriod";

/**
 * The department's ranking for "now": this month, or last month while nobody is rated yet this
 * month (early in a month nobody has a task due or delivered yet, and every row would be empty).
 *
 * @param departmentId omit for the viewer's own department
 */
export function useCurrentLeaderboard(departmentId: string | undefined, enabled = true) {
  const thisMonth = useMemo(() => currentSelection("MONTHLY"), []);
  const lastMonth = useMemo(() => shiftSelection(thisMonth, -1), [thisMonth]);

  const current = useLeaderboard(toLeaderboardParams(thisMonth, departmentId), enabled);
  const nobodyRatedYet = Boolean(current.data && !current.data.entries.some((entry) => entry.rated));
  const previous = useLeaderboard(toLeaderboardParams(lastMonth, departmentId), enabled && nobodyRatedYet);

  // Fall back only when last month actually has someone rated; otherwise this month (all unrated) is the truth.
  const useLastMonth = nobodyRatedYet && Boolean(previous.data?.entries.some((entry) => entry.rated));
  const query = useLastMonth ? previous : current;
  const selection: LeaderboardSelection = useLastMonth ? lastMonth : thisMonth;

  return {
    data: query.data,
    /** The month `data` is for. */
    selection,
    /** True while showing last month because this month has no ratings yet. */
    isLastMonth: useLastMonth,
    isLoading: current.isLoading || (nobodyRatedYet && previous.isLoading),
    isError: current.isError,
    refetch: () => {
      void current.refetch();
      if (nobodyRatedYet) void previous.refetch();
    },
  };
}
