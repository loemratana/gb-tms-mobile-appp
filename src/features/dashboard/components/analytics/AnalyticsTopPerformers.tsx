import { LinearGradient } from "expo-linear-gradient";
import { Pressable, Text, View } from "react-native";

import type { TopPerformer } from "@/features/dashboard/utils/topPerformers";
import { AwardGoldPill, AwardLaurelWreath } from "@/features/team/components/AwardLaurelWreath";
import { Avatar, type AvatarSize } from "@/features/users/components/Avatar";
import { Icon } from "@/shared/ui/Icon";
import { colors, getAndroidRipple, palette, pressFeedback } from "@/shared/ui/theme";

import { ChartSection } from "./ChartSection";

type PodiumRank = 1 | 2 | 3;

const PODIUM_STYLE: Record<
  PodiumRank,
  {
    ringColors: readonly [string, string];
    badgeBg: string;
    badgeTextColor: string;
    avatar: AvatarSize;
    blockHeight: number;
    blockBg: string;
    blockBorderColor: string;
    rankColor: string;
    scoreBg: string;
    scoreTextColor: string;
  }
> = {
  1: {
    ringColors: ["#FDE68A", "#D97706"] as const,
    badgeBg: "#F59E0B",
    badgeTextColor: palette.white,
    avatar: 64,
    blockHeight: 72,
    blockBg: "rgba(245, 158, 11, 0.22)",
    blockBorderColor: "#F59E0B",
    rankColor: "#FDE68A",
    scoreBg: "rgba(245, 158, 11, 0.25)",
    scoreTextColor: "#FDE68A",
  },
  2: {
    ringColors: ["#E5E7EB", "#9CA3AF"] as const,
    badgeBg: "#E5E7EB",
    badgeTextColor: palette.slate[900],
    avatar: 52,
    blockHeight: 52,
    blockBg: "rgba(255, 255, 255, 0.12)",
    blockBorderColor: "rgba(255, 255, 255, 0.35)",
    rankColor: "rgba(255, 255, 255, 0.9)",
    scoreBg: "rgba(255, 255, 255, 0.14)",
    scoreTextColor: palette.white,
  },
  3: {
    ringColors: ["#F59E0B", "#92400E"] as const,
    badgeBg: "#B45309",
    badgeTextColor: palette.white,
    avatar: 52,
    blockHeight: 38,
    blockBg: "rgba(255, 255, 255, 0.08)",
    blockBorderColor: "rgba(217, 119, 6, 0.55)",
    rankColor: "rgba(255, 255, 255, 0.72)",
    scoreBg: "rgba(255, 255, 255, 0.10)",
    scoreTextColor: "rgba(255, 255, 255, 0.88)",
  },
};

function PodiumColumn({
  item,
  onPress,
}: {
  item: TopPerformer;
  onPress?: () => void;
}) {
  const rank = item.rank as PodiumRank;
  const style = PODIUM_STYLE[rank];

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={`${rank === 1 ? "First" : rank === 2 ? "Second" : "Third"} place, ${item.name}, completion rate ${item.score}%`}
      className="flex-1 items-center active:opacity-80"
    >
      <View>
        <LinearGradient
          colors={[...style.ringColors]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 999, padding: 2.5 }}
        >
          <View className="rounded-full p-[2px]" style={{ backgroundColor: palette.slate[900] }}>
            <Avatar name={item.name} imageUrl={item.avatarUrl} size={style.avatar} />
          </View>
        </LinearGradient>
        <View
          className="absolute -bottom-2 h-5 min-w-5 items-center justify-center self-center rounded-full px-1.5"
          style={{ backgroundColor: style.badgeBg, borderWidth: 2, borderColor: palette.slate[900] }}
        >
          <Text className="text-micro font-bold" style={{ color: style.badgeTextColor }}>
            {rank}
          </Text>
        </View>
      </View>

      <Text className="mt-3 px-1 text-center text-label font-semibold text-white" numberOfLines={1}>
        {item.name}
      </Text>
      <Text className="mt-0.5 text-center text-micro text-white/60" numberOfLines={1}>
        {item.tasksCompleted} done
      </Text>
      <View className="mb-2 mt-1.5 rounded-full px-2.5 py-0.5" style={{ backgroundColor: style.scoreBg }}>
        <Text className="text-micro font-bold" style={{ color: style.scoreTextColor }}>
          {item.score}%
        </Text>
      </View>

      <View
        className="w-full items-center justify-start rounded-t-2xl pt-2"
        style={{
          height: style.blockHeight,
          backgroundColor: style.blockBg,
          borderTopWidth: 2,
          borderTopColor: style.blockBorderColor,
        }}
      >
        <Text className="text-headline font-extrabold" style={{ color: style.rankColor }}>
          {rank}
        </Text>
      </View>
    </Pressable>
  );
}

type AnalyticsTopPerformersProps = {
  performers: TopPerformer[];
  onPressMember?: (memberId: string) => void;
};

/** Championship podium and ranked breakdown for the Analyze sheet, replacing the separate modal popup. */
export function AnalyticsTopPerformers({ performers, onPressMember }: AnalyticsTopPerformersProps) {
  if (performers.length === 0) return null;

  const podiumOrder = [2, 1, 3]
    .map((rank) => performers.find((item) => item.rank === rank))
    .filter((item): item is TopPerformer => Boolean(item));
  const runnersUp = performers.slice(3);

  return (
    <ChartSection
      title="Top performers"
      subtitle="Ranked by completion & on-time delivery"
      meta={`${performers.length} ranked`}
    >
      <View className="overflow-hidden rounded-2xl">
        <LinearGradient colors={[palette.slate[900], palette.slate[800]]} start={{ x: 0, y: 0 }} end={{ x: 0.4, y: 1 }}>
          <View className="items-center px-3 pt-5">
            <AwardLaurelWreath wreathHeight={112} tone="gold">
              <AwardGoldPill label="GOLD" />
              <Text className="mt-2 text-center text-body font-extrabold uppercase tracking-wider text-white">
                Top performers
              </Text>
              <View className="my-1.5 h-px w-16 bg-white/20" />
              <Text className="text-center text-micro font-medium text-white/75" numberOfLines={1}>
                Team excellence
              </Text>
            </AwardLaurelWreath>
          </View>

          <View className="mt-5 flex-row items-end gap-2 px-3">
            {podiumOrder.map((item) => (
              <PodiumColumn
                key={item.id}
                item={item}
                onPress={onPressMember ? () => onPressMember(item.id) : undefined}
              />
            ))}
          </View>
        </LinearGradient>
      </View>

      {runnersUp.length > 0 ? (
        <View className="mt-3 gap-1 rounded-2xl border border-line-soft bg-surface p-2">
          {runnersUp.map((member) => (
            <Pressable
              key={member.id}
              onPress={onPressMember ? () => onPressMember(member.id) : undefined}
              disabled={!onPressMember}
              android_ripple={onPressMember ? getAndroidRipple() : undefined}
              accessibilityRole={onPressMember ? "button" : undefined}
              accessibilityLabel={`Rank ${member.rank}, ${member.name}, ${member.score}% completion rate`}
              className={`flex-row items-center gap-3 rounded-xl px-2.5 py-2 ${
                onPressMember && pressFeedback.showsPressedHighlight ? "active:bg-subtle" : ""
              }`}
            >
              <View className="h-7 w-7 items-center justify-center rounded-full bg-surface">
                <Text className="text-caption font-bold text-fg-sub">{member.rank}</Text>
              </View>
              <Avatar name={member.name} imageUrl={member.avatarUrl} size={36} />
              <View className="min-w-0 flex-1">
                <Text className="text-body-sm font-semibold text-fg" numberOfLines={1}>
                  {member.name}
                </Text>
                <Text className="text-micro text-fg-soft" numberOfLines={1}>
                  {member.tasksCompleted} done · {member.onTimeRate}% on time
                </Text>
              </View>
              <Text className="text-body-sm font-bold text-fg">{member.score}%</Text>
              {onPressMember ? <Icon name="chevron-forward" size={16} color={colors.textSubtle} /> : null}
            </Pressable>
          ))}
        </View>
      ) : null}
    </ChartSection>
  );
}
