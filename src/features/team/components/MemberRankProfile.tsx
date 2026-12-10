import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";

import { RankedAvatar } from "@/features/team/components/RankedAvatar";
import { StarRating } from "@/features/team/components/StarRating";
import type { LeaderboardEntry } from "@/features/team/types/leaderboard.types";
import { formatScore } from "@/features/team/utils/leaderboardPeriod";
import { medalForRank } from "@/features/team/utils/medals";
import { Badge } from "@/shared/ui/Badge";
import { SkeletonBlock } from "@/shared/ui/Skeleton";
import { colors, withAlpha } from "@/shared/ui/theme";

type MemberRankProfileProps = {
  name: string;
  avatarUrl?: string | null;
  position: string;
  /** Small tags under the name: manager, department, birthday. */
  tags: { label: string; tone?: "success" | "warning" | "neutral"; icon?: "business" }[];
  entry: LeaderboardEntry | undefined;
  ratedCount: number;
  periodLabel: string;
  isRankingLoading: boolean;
  /** Off when the person has no department, so there's no ranking to show. */
  hasRanking: boolean;
};

/**
 * Leaderboard-style profile: large avatar in a medal ring with the rank badge, name and position,
 * then score, place and stars for the period. Gold, silver and bronze accents for the top three.
 */
export function MemberRankProfile({
  name,
  avatarUrl,
  position,
  tags,
  entry,
  ratedCount,
  periodLabel,
  isRankingLoading,
  hasRanking,
}: MemberRankProfileProps) {
  const isRated = Boolean(entry?.rated && entry.rank !== null);
  const medal = isRated ? medalForRank(entry?.rank) : undefined;
  const accent = medal?.accent ?? colors.brand;

  return (
    <View className="overflow-hidden rounded-2xl bg-surface">
      {/* Soft metal (or brand) band behind the avatar. */}
      <LinearGradient
        colors={[withAlpha(accent, 0.16), withAlpha(accent, 0)]}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 120 }}
      />

      <View className="items-center px-4 pb-4 pt-5">
        <RankedAvatar
          name={name}
          avatarUrl={avatarUrl}
          size={88}
          rank={isRated ? entry?.rank : undefined}
          hasRingWhenUnranked
        />

        <Text className="mt-4 text-center text-heading font-bold text-fg" numberOfLines={2}>
          {name}
        </Text>
        <Text className="mt-0.5 text-center text-body-sm text-fg-soft" numberOfLines={1}>
          {position}
        </Text>

        {tags.length > 0 ? (
          <View className="mt-2.5 flex-row flex-wrap justify-center gap-1.5">
            {tags.map((tag) => (
              <Badge key={tag.label} label={tag.label} tone={tag.tone} icon={tag.icon} />
            ))}
          </View>
        ) : null}
      </View>

      {hasRanking ? (
        <View className="mx-4 mb-4 rounded-xl bg-subtle px-2 py-3">
          {isRankingLoading ? (
            <View className="items-center">
              <SkeletonBlock height={34} className="w-3/4" />
            </View>
          ) : isRated && entry ? (
            <View className="flex-row items-center">
              <Stat label="Score" value={formatScore(entry.score)} valueColor={accent} />
              <View className="h-8 w-px bg-line" />
              <Stat label="Place" value={`#${entry.rank}`} hint={ratedCount > 0 ? `of ${ratedCount}` : undefined} />
              <View className="h-8 w-px bg-line" />
              <View className="flex-1 items-center">
                {entry.stars !== null ? <StarRating value={entry.stars} size={14} /> : null}
                <Text className="mt-1 text-label text-fg-soft">Rating</Text>
              </View>
            </View>
          ) : (
            <Text className="text-center text-caption text-fg-soft">
              {(entry?.counts.tasks ?? 0) > 0 ? "Not rated yet for this period" : "No tasks to rate in this period"}
            </Text>
          )}
          <Text className="mt-2 text-center text-label text-fg-faint" numberOfLines={1}>
            {periodLabel}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function Stat({ label, value, hint, valueColor }: { label: string; value: string; hint?: string; valueColor?: string }) {
  return (
    <View className="flex-1 items-center">
      <View className="flex-row items-baseline gap-1">
        <Text className="text-title font-bold" style={{ color: valueColor ?? colors.text }}>
          {value}
        </Text>
        {hint ? <Text className="text-label text-fg-soft">{hint}</Text> : null}
      </View>
      <Text className="text-label text-fg-soft">{label}</Text>
    </View>
  );
}
