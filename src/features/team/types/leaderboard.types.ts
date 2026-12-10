export type LeaderboardPeriod = "MONTHLY" | "QUARTERLY";

/**
 * GET /performance/leaderboard query: a date range, both ends inclusive. With neither departmentId nor
 * positionId, callers with `reports:view:all` (or ADMIN) get the whole company, everyone else their own
 * department — so pass the department whenever "my department" is meant.
 */
export type LeaderboardParams = {
  departmentId?: string;
  /** Only people holding this position. */
  positionId?: string;
  /** yyyy-MM-dd */
  from: string;
  /** yyyy-MM-dd */
  to: string;
  limit?: number;
};

export type LeaderboardCounts = {
  tasks: number;
  completed: number;
  onTime: number;
  late: number;
  rejections: number;
  overdue: number;
};

/** Relative weight of each component in the raw score (server config); they need not add up to 100. */
export type LeaderboardWeights = {
  onTime: number;
  quality: number;
  completion: number;
  overdue: number;
  speed: number;
};

/** Each 0-100; null when there was nothing to measure. */
export type LeaderboardComponents = {
  onTime: number | null;
  quality: number | null;
  completion: number | null;
  overdue: number | null;
  speed: number | null;
};

export type LeaderboardEntry = {
  /** 1-based; null while the person is not rated yet. */
  rank: number | null;
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  positionName: string | null;
  rated: boolean;
  /** Final 0-100 score; null with no counted tasks. */
  score: number | null;
  /** 1 to 5 in half steps; null while not rated yet. */
  stars: number | null;
  rawScore: number | null;
  counts: LeaderboardCounts;
  components: LeaderboardComponents;
};

export type LeaderboardResponse = {
  /** null when not limited to one department. */
  departmentId: string | null;
  departmentName: string | null;
  /** null when not limited to one position. */
  positionId: string | null;
  positionName: string | null;
  /** null: the ranking was asked for by date range (which is how the app asks). */
  period: LeaderboardPeriod | null;
  /** "YYYY-MM-DD", inclusive. */
  from: string;
  to: string;
  departmentAverage: number | null;
  minTasksForRating: number;
  /** Older servers don't send it; the app then uses the default weights. */
  weights?: LeaderboardWeights;
  /** Rated people by rank, then the unrated by name. */
  entries: LeaderboardEntry[];
};
