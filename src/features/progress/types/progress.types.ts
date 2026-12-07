/** GET /users/me/progress (`UserProgressResponse`). Dates are "yyyy-MM-dd" in the business timezone. */
export type ProgressStreak = {
  /** On-time deliveries in a row, ending at the latest one; 0 when the latest was late. */
  current: number;
  best: number;
  lastDeliveredOn: string | null;
};

/** One Monday–Sunday week. */
export type WeekRecap = {
  from: string;
  to: string;
  /** Tasks first delivered this week. */
  delivered: number;
  onTime: number;
  late: number;
  /** Submissions approved this week. */
  approved: number;
  /** Submissions sent back for changes this week. */
  rejected: number;
  /** Deliveries per day, Monday first (7 values). */
  deliveredPerDay: number[];
};

export type UserProgressResponse = {
  streak: ProgressStreak;
  thisWeek: WeekRecap;
  lastWeek: WeekRecap;
};
