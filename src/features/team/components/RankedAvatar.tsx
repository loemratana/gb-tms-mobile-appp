import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";

import { medalForRank } from "@/features/team/utils/medals";
import { Avatar, type AvatarSize } from "@/features/users/components/Avatar";
import { colors, palette } from "@/shared/ui/theme";

type RankedAvatarProps = {
  name: string;
  avatarUrl?: string | null;
  size: AvatarSize;
  /** Their place; null or undefined while not rated (no ring colour, no badge). */
  rank: number | null | undefined;
  /** Brand ring for ranks after third place; off in lists, where only medals stand out. */
  hasRingWhenUnranked?: boolean;
};

/**
 * Avatar in a medal ring (gold, silver, bronze for the top three) with a "#1" badge on its bottom
 * edge. Shared by the member profile and the Teammates list so both rank the same way.
 */
export function RankedAvatar({ name, avatarUrl, size, rank, hasRingWhenUnranked = false }: RankedAvatarProps) {
  const medal = medalForRank(rank);
  const isRanked = rank !== null && rank !== undefined;
  const ring = medal?.ring ?? (hasRingWhenUnranked && isRanked ? ([colors.brandBorder, colors.brand] as const) : undefined);
  const isLarge = size >= 64;
  const ringWidth = isLarge ? 3 : 2;

  const avatar = ring ? (
    <LinearGradient colors={ring} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 999, padding: ringWidth }}>
      <View className="rounded-full bg-surface" style={{ padding: ringWidth }}>
        <Avatar name={name} imageUrl={avatarUrl} size={size} />
      </View>
    </LinearGradient>
  ) : (
    // Same footprint as a ringed avatar, so names line up in lists.
    <View style={{ padding: ringWidth * 2 }}>
      <Avatar name={name} imageUrl={avatarUrl} size={size} />
    </View>
  );

  // In lists only medals get a badge; the profile shows every place.
  const showsBadge = isRanked && (medal || hasRingWhenUnranked);

  return (
    <View>
      {avatar}
      {showsBadge ? (
        <View
          className={`absolute self-center flex-row items-center rounded-full border-2 border-surface ${
            isLarge ? "-bottom-2 gap-1 px-2.5 py-0.5" : "-bottom-1.5 px-1.5"
          }`}
          style={{ backgroundColor: medal?.badge ?? colors.brand }}
          accessible
          accessibilityLabel={`Rank ${rank}${medal ? `, ${medal.label}` : ""}`}
        >
          {medal && isLarge ? <Text style={{ fontSize: 12 }}>{medal.emoji}</Text> : null}
          <Text
            className={isLarge ? "text-caption font-bold" : "text-micro font-bold"}
            style={{ color: medal?.badgeText ?? palette.white }}
          >
            #{rank}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
