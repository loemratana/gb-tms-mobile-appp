import { useMemo, useState } from "react";
import { Text, View } from "react-native";

import { SkeletonBlock } from "@/shared/ui/Skeleton";
import { StateView } from "@/shared/ui/StateView";
import { LeaderboardPeriodPicker } from "@/features/team/components/LeaderboardPeriodPicker";
import { RatingScoreDonut } from "@/features/team/components/RatingScoreDonut";
import { StarRating } from "@/features/team/components/StarRating";
import { useCurrentLeaderboard } from "@/features/team/hooks/useCurrentLeaderboard";
import { useLeaderboard } from "@/features/team/hooks/useLeaderboard";
import { toLeaderboardParams, type LeaderboardSelection } from "@/features/team/utils/leaderboardPeriod";

type MemberRatingCardProps = {
  userId: string;
  /** The person's department; the rating is their place in its ranking. */
  departmentId: string;
};

/** One person's stars, rank and score breakdown for a month or quarter (from the department leaderboard). */
export function MemberRatingCard({ userId, departmentId }: MemberRatingCardProps) {
  // Until the viewer picks a period, show "now": this month, or last month while nobody is rated yet.
  const now = useCurrentLeaderboard(departmentId);
  const [pickedSelection, setSelection] = useState<LeaderboardSelection | null>(null);
  const selection = pickedSelection ?? now.selection;
  const params = useMemo(() => toLeaderboardParams(selection, departmentId), [selection, departmentId]);
  const leaderboardQuery = useLeaderboard(params, !now.isLoading);
  const leaderboard = leaderboardQuery.data;
  const entry = leaderboard?.entries.find((candidate) => candidate.userId === userId);
  const ratedCount = leaderboard?.entries.filter((candidate) => candidate.rated).length ?? 0;

  const renderBody = () => {
    if (now.isLoading || leaderboardQuery.isLoading) return <SkeletonBlock height={180} radius={12} className="w-full" />;
    if (leaderboardQuery.isError || !leaderboard) {
      return (
        <StateView
          variant="error"
          icon="cloud-offline-outline"
          title="Couldn't load the rating"
          message="Check your connection and try again."
          actionLabel="Try again"
          onPressAction={() => void leaderboardQuery.refetch()}
          isCompact
        />
      );
    }
    if (!entry || !entry.rated) {
      const tasks = entry?.counts.tasks ?? 0;
      return (
        <View className="items-center py-3">
          <StarRating value={0} size={20} />
          <Text className="mt-2 text-body-sm font-semibold text-fg">{tasks === 0 ? "No tasks yet" : "Not rated yet"}</Text>
          <Text className="mt-1 text-center text-caption text-fg-soft">
            {tasks === 0
              ? "Stars appear once they deliver a task, or one passes its due date, in this period."
              : `${tasks} of ${leaderboard.minTasksForRating} tasks needed in this period.`}
          </Text>
        </View>
      );
    }
    return (
      <View style={{ opacity: leaderboardQuery.isPlaceholderData ? 0.5 : 1 }}>
        <View className="items-center">
          <StarRating value={entry.stars ?? 0} size={22} />
          <Text className="mt-1 text-caption text-fg-soft">
            Rank <Text className="font-bold text-fg">{entry.rank}</Text> of {ratedCount} in{" "}
            {leaderboard.departmentName}
          </Text>
        </View>

        <View className="mt-5">
          <RatingScoreDonut
            components={entry.components}
            weights={leaderboard.weights}
            score={entry.score}
            taskCount={entry.counts.tasks}
          />
        </View>
      </View>
    );
  };

  // Shown in the member page's "Star rating" section, which supplies the title and card.
  return (
    <View>
      <LeaderboardPeriodPicker value={selection} onChange={setSelection} />
      <View className="mt-5">{renderBody()}</View>
    </View>
  );
}
