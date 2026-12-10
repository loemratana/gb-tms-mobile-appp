import type { LeaderboardComponents, LeaderboardWeights } from "@/features/team/types/leaderboard.types";

export type ScorePartKey = keyof LeaderboardComponents;
/** A score part, or the points not earned (the grey rest of the ring). */
export type ScoreSliceKey = ScorePartKey | "missed";

/**
 * The server's default weights, for older servers that don't send `weights`. They are relative: the raw
 * score is the weighted average of the parts that have a value, so weights are re-shared over those.
 */
export const SCORE_PART_WEIGHTS: LeaderboardWeights = {
  onTime: 30,
  quality: 25,
  completion: 20,
  overdue: 15,
  speed: 10,
};

const SCORE_PART_LABELS: Record<ScoreSliceKey, string> = {
  onTime: "On time",
  quality: "Quality",
  completion: "Completion",
  overdue: "No overdue",
  speed: "Speed",
  missed: "Not earned",
};

const SCORE_PART_HINTS: Record<ScoreSliceKey, string> = {
  onTime: "Work delivered by the due date",
  quality: "Approved without being sent back",
  completion: "Tasks finished out of those decided",
  overdue: "No tasks left past their due date",
  speed: "How early work was delivered",
  missed: "Points still open to earn",
};

export type ScoreSlice = {
  key: ScoreSliceKey;
  label: string;
  hint: string;
  /** The part's own 0–100 score; null when there was nothing to measure (and for "missed"). */
  value: number | null;
  /** Points this slice holds out of 100: what the part adds to the raw score. */
  points: number;
  /** Most points the part could add, given which parts were measured; 0 for unmeasured parts. */
  maxPoints: number;
};

const round1 = (value: number) => Math.round(value * 10) / 10;

/**
 * The raw score split into what each part adds (weight × part score, over the measured parts' weights),
 * plus the points not earned, so the slices fill a 100-point ring.
 */
export function getScoreSlices(
  components: LeaderboardComponents,
  weights: LeaderboardWeights = SCORE_PART_WEIGHTS,
): ScoreSlice[] {
  const keys = Object.keys(SCORE_PART_WEIGHTS) as ScorePartKey[];
  const measuredWeight = keys.reduce((sum, key) => sum + (components[key] === null ? 0 : weights[key]), 0);

  const parts: ScoreSlice[] = keys.map((key) => {
    const value = components[key];
    const share = measuredWeight > 0 && value !== null ? weights[key] / measuredWeight : 0;
    return {
      key,
      label: SCORE_PART_LABELS[key],
      hint: SCORE_PART_HINTS[key],
      value: value === null ? null : Math.round(value),
      points: round1(share * (value ?? 0)),
      maxPoints: round1(share * 100),
    };
  });
  const earned = parts.reduce((sum, part) => sum + part.points, 0);

  return [
    ...parts,
    {
      key: "missed",
      label: SCORE_PART_LABELS.missed,
      hint: SCORE_PART_HINTS.missed,
      value: null,
      points: measuredWeight > 0 ? round1(Math.max(100 - earned, 0)) : 0,
      maxPoints: 0,
    },
  ];
}

/** Points earned across the parts: the raw score before the few-tasks adjustment. */
export function getEarnedPoints(slices: readonly ScoreSlice[]): number {
  return Math.round(slices.filter((slice) => slice.key !== "missed").reduce((sum, slice) => sum + slice.points, 0));
}

/** "Score parts: On time 90, Quality 75, …" for screen readers. */
export function describeScoreSlices(slices: readonly ScoreSlice[]): string {
  const parts = slices
    .filter((slice) => slice.key !== "missed")
    .map((slice) => `${slice.label} ${slice.value === null ? "not measured" : slice.value}`);
  return `Score parts: ${parts.join(", ")}`;
}
