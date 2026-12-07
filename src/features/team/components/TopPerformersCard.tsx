import { LinearGradient } from "expo-linear-gradient";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import { Avatar } from "@/features/users/components/Avatar";
import { SkeletonBlock } from "@/shared/ui/Skeleton";
import { StateView } from "@/shared/ui/StateView";
import { AwardGoldPill, AwardLaurelWreath } from "@/features/team/components/AwardLaurelWreath";
import { LeaderboardPeriodPicker } from "@/features/team/components/LeaderboardPeriodPicker";
import { StarRating } from "@/features/team/components/StarRating";
import { useLeaderboard } from "@/features/team/hooks/useLeaderboard";
import type { LeaderboardEntry } from "@/features/team/types/leaderboard.types";
import {
  currentSelection,
  formatScore,
  formatSelection,
  toLeaderboardParams,
  type LeaderboardSelection,
} from "@/features/team/utils/leaderboardPeriod";
import { colors, palette } from "@/shared/ui/theme";

const COLLAPSED_COUNT = 5;

/** Gold, silver and bronze rank circles; plain after third place. */
const RANK_STYLES: Record<number, string> = {
  1: "bg-warning-subtle border-warning-border",
  2: "bg-subtle border-line",
  3: "bg-brand-subtle border-brand-border",
};

type TopPerformersCardProps = {
  /** Highlights this person as "You". */
  currentUserId?: string;
  onPressMember?: (userId: string) => void;
};

function WinnerSpotlight({
  entry,
  isMe,
  periodLabel,
  onPress,
}: {
  entry: LeaderboardEntry;
  isMe: boolean;
  periodLabel: string;
  onPress?: (userId: string) => void;
}) {
  return (
    <Pressable
      onPress={onPress ? () => onPress(entry.userId) : undefined}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={`Rank 1, ${entry.fullName}${isMe ? " (you)" : ""}, ${entry.stars} stars, score ${formatScore(entry.score)}`}
      className="mb-3 overflow-hidden rounded-2xl active:opacity-90"
    >
      <LinearGradient
        colors={[palette.slate[900], palette.slate[800]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="items-center px-3 py-5"
      >
        <AwardLaurelWreath wreathHeight={156} tone="gold">
          <AwardGoldPill label="GOLD" />

          <LinearGradient
            colors={["#FDE68A", "#F59E0B", "#B45309"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: 999, padding: 2.5, marginTop: 10 }}
          >
            <View className="rounded-full p-[2px]" style={{ backgroundColor: palette.slate[900] }}>
              <Avatar name={entry.fullName} imageUrl={entry.avatarUrl} size={52} />
            </View>
          </LinearGradient>

          <Text className="mt-2.5 text-center text-body font-extrabold uppercase tracking-wide text-white" numberOfLines={1}>
            {entry.fullName}
          </Text>
          {isMe ? <Text className="text-micro font-semibold text-amber-300">You · #1</Text> : null}

          <View className="my-2 h-px w-20 bg-white/20" />

          <View className="flex-row items-center gap-1.5">
            <StarRating value={entry.stars ?? 0} size={11} />
            <Text className="text-caption font-bold text-amber-300">{formatScore(entry.score)}</Text>
          </View>
          <Text className="mt-0.5 text-micro font-semibold text-white/70" numberOfLines={1}>
            {periodLabel} · {entry.counts.tasks} tasks
          </Text>
        </AwardLaurelWreath>
      </LinearGradient>
    </Pressable>
  );
}

function LeaderboardRow({
  entry,
  isMe,
  onPress,
}: {
  entry: LeaderboardEntry;
  isMe: boolean;
  onPress?: (userId: string) => void;
}) {
  const rank = entry.rank ?? 0;
  return (
    <Pressable
      onPress={onPress ? () => onPress(entry.userId) : undefined}
      accessibilityRole="button"
      accessibilityLabel={`Rank ${rank}, ${entry.fullName}${isMe ? " (you)" : ""}, ${entry.stars} stars, score ${formatScore(entry.score)}`}
      className={`flex-row items-center gap-3 rounded-xl px-2.5 py-2 active:bg-field ${isMe ? "bg-brand-subtle" : ""}`}
    >
      <View
        className={`h-7 w-7 items-center justify-center rounded-full border ${RANK_STYLES[rank] ?? "border-transparent"}`}
      >
        <Text className="text-caption font-bold text-fg">{rank}</Text>
      </View>
      <Avatar name={entry.fullName} imageUrl={entry.avatarUrl} size={36} />
      <View className="min-w-0 flex-1">
        <Text className="text-body-sm font-semibold text-fg" numberOfLines={1}>
          {entry.fullName}
          {isMe ? <Text className="font-normal text-brand-strong"> · You</Text> : null}
        </Text>
        <View className="mt-0.5 flex-row items-center gap-1.5">
          <StarRating value={entry.stars ?? 0} size={12} />
          <Text className="text-micro text-fg-faint" numberOfLines={1}>
            {entry.counts.tasks} tasks
          </Text>
        </View>
      </View>
      <View className="items-end">
        <Text className="text-body font-bold text-fg">{formatScore(entry.score)}</Text>
        <Text className="text-micro text-fg-faint">score</Text>
      </View>
    </Pressable>
  );
}

/**
 * The viewer's department ranked for a month or quarter (GET /performance/leaderboard).
 * Shows the top five, expandable to everyone rated; the unrated are summarised underneath.
 */
export function TopPerformersCard({ currentUserId, onPressMember }: TopPerformersCardProps) {
  const [selection, setSelection] = useState<LeaderboardSelection>(() => currentSelection("MONTHLY"));
  const [isExpanded, setIsExpanded] = useState(false);
  const params = useMemo(() => toLeaderboardParams(selection), [selection]);
  const leaderboardQuery = useLeaderboard(params);
  const leaderboard = leaderboardQuery.data;

  const rated = leaderboard?.entries.filter((entry) => entry.rated) ?? [];
  const unratedCount = (leaderboard?.entries.length ?? 0) - rated.length;
  const visible = isExpanded ? rated : rated.slice(0, COLLAPSED_COUNT);
  const winner = visible[0]?.rank === 1 ? visible[0] : undefined;
  const remaining = winner ? visible.slice(1) : visible;
  const periodLabel = formatSelection(selection);
  const myEntry = leaderboard?.entries.find((entry) => entry.userId === currentUserId);
  const isMeHidden = myEntry?.rated === true && !visible.some((entry) => entry.userId === currentUserId);

  const renderBody = () => {
    if (leaderboardQuery.isLoading) {
      return (
        <View className="gap-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <SkeletonBlock key={index} height={48} radius={12} className="w-full" />
          ))}
        </View>
      );
    }
    if (leaderboardQuery.isError || !leaderboard) {
      return (
        <StateView
          variant="error"
          icon="cloud-offline-outline"
          title="Couldn't load top performers"
          message="Check your connection and try again."
          actionLabel="Try again"
          onPressAction={() => void leaderboardQuery.refetch()}
          isCompact
        />
      );
    }
    if (rated.length === 0) {
      return (
        <View className="items-center py-4">
          <Icon name="trophy-outline" size={26} color={colors.textSubtle} />
          <Text className="mt-2 text-body-sm font-semibold text-fg">Nobody rated yet</Text>
          <Text className="mt-1 text-center text-caption text-fg-soft">
            People get stars once they have{" "}
            {leaderboard.minTasksForRating === 1 ? "a task" : `${leaderboard.minTasksForRating} tasks`} due or
            delivered in the period.
          </Text>
        </View>
      );
    }
    return (
      <View style={{ opacity: leaderboardQuery.isPlaceholderData ? 0.5 : 1 }}>
        {winner ? (
          <WinnerSpotlight
            entry={winner}
            isMe={winner.userId === currentUserId}
            periodLabel={periodLabel}
            onPress={onPressMember}
          />
        ) : null}

        <View className="gap-1">
          {remaining.map((entry) => (
            <LeaderboardRow
              key={entry.userId}
              entry={entry}
              isMe={entry.userId === currentUserId}
              onPress={onPressMember}
            />
          ))}
          {isMeHidden && myEntry ? (
            <>
              <Text className="py-0.5 text-center text-micro text-fg-faint">• • •</Text>
              <LeaderboardRow entry={myEntry} isMe onPress={onPressMember} />
            </>
          ) : null}
        </View>

        {rated.length > COLLAPSED_COUNT ? (
          <Pressable
            onPress={() => setIsExpanded((value) => !value)}
            accessibilityRole="button"
            className="mt-2 items-center rounded-xl py-2 active:bg-field"
          >
            <Text className="text-label font-semibold text-brand-strong">
              {isExpanded ? "Show top 5" : `Show all ${rated.length}`}
            </Text>
          </Pressable>
        ) : null}

        {unratedCount > 0 ? (
          <Text className="mt-2 text-center text-micro text-fg-faint">
            {unratedCount} {unratedCount === 1 ? "person isn't" : "people aren't"} rated yet (
            {leaderboard.minTasksForRating === 1 ? "no tasks" : `fewer than ${leaderboard.minTasksForRating} tasks`})
          </Text>
        ) : null}
      </View>
    );
  };

  return (
    <View className="mx-4 rounded-2xl bg-surface p-4">
      <View className="mb-3 flex-row items-center gap-3">
        <LinearGradient
          colors={[palette.slate[900], palette.slate[800]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" }}
        >
          <Icon name="trophy" size={19} color={palette.amber[500]} />
        </LinearGradient>
        <View className="min-w-0 flex-1">
          <Text className="text-title font-bold text-fg" accessibilityRole="header">
            Top performers
          </Text>
          <Text className="text-caption text-fg-soft" numberOfLines={1}>
            {leaderboard?.departmentName ?? "Your department"}
          </Text>
        </View>
      </View>

      <LeaderboardPeriodPicker
        value={selection}
        onChange={(next) => {
          setSelection(next);
          setIsExpanded(false);
        }}
      />

      <View className="mt-3">{renderBody()}</View>
    </View>
  );
}
