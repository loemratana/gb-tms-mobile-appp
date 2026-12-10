import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";

import type { LeaderboardComponents, LeaderboardWeights } from "@/features/team/types/leaderboard.types";
import { formatScore } from "@/features/team/utils/leaderboardPeriod";
import {
  describeScoreSlices,
  getEarnedPoints,
  getScoreSlices,
  type ScoreSliceKey,
} from "@/features/team/utils/ratingBreakdown";
import { selectionFeedback } from "@/shared/lib/haptics";
import { SpacedDonut } from "@/shared/ui/SpacedDonut";
import { colors, palette } from "@/shared/ui/theme";

/** One colour per part; the points not earned stay a quiet grey. Read at render so dark mode applies. */
function sliceColor(key: ScoreSliceKey): string {
  switch (key) {
    case "onTime":
      return palette.green[500];
    case "quality":
      return colors.brand;
    case "completion":
      return palette.violet[500];
    case "overdue":
      return palette.amber[500];
    case "speed":
      return palette.slate[700];
    case "missed":
      return colors.divider;
  }
}

type RatingScoreDonutProps = {
  components: LeaderboardComponents;
  /** From the leaderboard response; the defaults are used when an older server leaves it out. */
  weights?: LeaderboardWeights;
  /** The final score (adjusted for few tasks); shown in the middle. */
  score: number | null;
  /** Tasks counted, to explain when the final score differs from the points earned. */
  taskCount: number;
};

/** The score as a tappable ring of its parts (on time, quality, completion, no overdue, speed) with a legend. */
export function RatingScoreDonut({ components, weights, score, taskCount }: RatingScoreDonutProps) {
  const [selectedKey, setSelectedKey] = useState<ScoreSliceKey | null>(null);
  const slices = useMemo(() => getScoreSlices(components, weights), [components, weights]);
  const segments = useMemo(
    () => slices.map((slice) => ({ key: slice.key, value: slice.points, color: sliceColor(slice.key) })),
    [slices],
  );
  const selected = slices.find((slice) => slice.key === selectedKey);
  const earned = getEarnedPoints(slices);
  const isAdjusted = score !== null && Math.round(score) !== earned;

  const toggle = (key: ScoreSliceKey) => {
    selectionFeedback();
    setSelectedKey((current) => (current === key ? null : key));
  };

  const renderCenter = () => {
    if (!selected) {
      return (
        <>
          <Text className="text-display font-bold text-fg">{formatScore(score)}</Text>
          <Text className="text-micro text-fg-faint">score / 100</Text>
          <Text className="mt-0.5 text-micro text-fg-faint">Tap a part</Text>
        </>
      );
    }
    if (selected.key === "missed") {
      return (
        <>
          <Text className="text-display font-bold text-fg-soft">{Math.round(selected.points)}</Text>
          <Text className="text-caption font-semibold text-fg">Not earned</Text>
          <Text className="text-micro text-fg-faint">points</Text>
        </>
      );
    }
    return (
      <>
        <Text className="text-display font-bold" style={{ color: sliceColor(selected.key) }}>
          {selected.value ?? "—"}
        </Text>
        <Text className="text-caption font-semibold text-fg" numberOfLines={1}>
          {selected.label}
        </Text>
        <Text className="text-micro text-fg-faint">
          {selected.value === null ? "not measured" : `+${formatScore(selected.points)} of ${formatScore(selected.maxPoints)} pts`}
        </Text>
      </>
    );
  };

  return (
    <View className="items-center">
      <SpacedDonut
        segments={segments}
        selectedKey={selectedKey}
        onSelect={setSelectedKey}
        accessibilityLabel={`Score ${formatScore(score)} out of 100. ${describeScoreSlices(slices)}`}
      >
        {renderCenter()}
      </SpacedDonut>

      <View className="mt-4 w-full gap-1">
        {slices.map((slice) => {
          const isSelected = slice.key === selectedKey;
          const isFaded = selectedKey !== null && !isSelected;
          const isMissed = slice.key === "missed";
          return (
            <Pressable
              key={slice.key}
              onPress={() => toggle(slice.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={
                isMissed
                  ? `Not earned: ${Math.round(slice.points)} points`
                  : `${slice.label}: ${slice.value === null ? "not measured" : `${slice.value} out of 100, adds ${formatScore(slice.points)} points`}`
              }
              accessibilityHint={slice.hint}
              className={`rounded-xl px-3 py-2 ${isSelected ? "bg-field" : "active:bg-field"}`}
              style={{ opacity: isFaded ? 0.5 : 1 }}
            >
              <View className="flex-row items-center gap-2.5">
                <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: sliceColor(slice.key) }} />
                <Text className="min-w-0 flex-1 text-caption text-fg-sub" numberOfLines={1}>
                  {slice.label}
                </Text>
                {isMissed ? null : (
                  <Text className="text-caption font-semibold text-fg">{slice.value ?? "—"}</Text>
                )}
                <Text className="w-14 text-right text-micro text-fg-faint">
                  {isMissed ? `${Math.round(slice.points)} pts` : `+${formatScore(slice.points)} pts`}
                </Text>
              </View>
              {isSelected ? <Text className="mt-0.5 pl-5 text-micro text-fg-soft">{slice.hint}</Text> : null}
            </Pressable>
          );
        })}
      </View>

      {isAdjusted ? (
        <Text className="mt-2 self-start px-3 text-micro text-fg-faint">
          {earned} points earned. The score is evened out for the number of tasks ({taskCount}), so a few
          tasks can&apos;t swing it.
        </Text>
      ) : null}
    </View>
  );
}
