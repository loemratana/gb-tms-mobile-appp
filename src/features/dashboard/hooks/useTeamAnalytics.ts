import { useMemo, useState } from "react";

import { DEFAULT_ANALYTICS_RANGE, toAnalyticsDates } from "@/features/dashboard/utils/analyticsPeriod";
import { useManagerAssignedKpi } from "@/features/tasks/hooks/useTasks";
import type { ManagerAssignedKpiResponse } from "@/features/tasks/types/task.types";
import type { ReportFilter } from "@/features/team/types/reportFilter.types";
import { formatPerformanceRange, type PerformanceRange } from "@/features/team/utils/performancePeriod";

type TeamAnalytics = {
  range: PerformanceRange;
  setRange: (range: PerformanceRange) => void;
  /** e.g. "This month", or "Nov 3 – Nov 20" for a custom range. */
  periodLabel: string;
  hasRange: boolean;
  /** Department (the task's) and position (the assignee's); empty = every assigned task. */
  filter: ReportFilter;
  setFilter: (filter: ReportFilter) => void;
  hasFilter: boolean;
  kpi: ManagerAssignedKpiResponse | undefined;
  isLoading: boolean;
  isError: boolean;
  /** Settles when the reload finishes, for pull-to-refresh. */
  refetch: () => Promise<unknown>;
};

/**
 * Team analytics for the chosen period: the KPIs for tasks the user assigned that fall due in it,
 * narrowed to a department and/or position when one is picked.
 */
export function useTeamAnalytics(): TeamAnalytics {
  const [range, setRange] = useState<PerformanceRange>(DEFAULT_ANALYTICS_RANGE);
  const [filter, setFilter] = useState<ReportFilter>({});
  // Recomputed only when the range changes, so the query key stays stable between renders.
  const dates = useMemo(() => toAnalyticsDates(range), [range]);
  const query = useManagerAssignedKpi(dates, filter);

  return {
    range,
    setRange,
    periodLabel: formatPerformanceRange(range),
    hasRange: dates !== undefined,
    filter,
    setFilter,
    hasFilter: Boolean(filter.departmentId || filter.positionId),
    kpi: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
