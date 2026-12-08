import { LinearGradient } from "expo-linear-gradient";
import { Pressable, Text, View } from "react-native";

import type { Celebration } from "@/features/celebrations/types/celebration.types";
import { rankTopPerformers, topPerformersSubtitle } from "@/features/celebrations/utils/celebration.utils";
import { AwardGoldPill, AwardLaurelWreath } from "@/features/team/components/AwardLaurelWreath";
import { Avatar } from "@/features/users/components/Avatar";
import { Button } from "@/shared/ui/Button";
import { Icon } from "@/shared/ui/Icon";
import { colors, palette } from "@/shared/ui/theme";

const STAGE_GRADIENT = [palette.slate[900], palette.slate[800]] as const;

const RANK_STYLE: Record<
  number,
  {
    ringColors: readonly [string, string];
    badgeBg: string;
    badgeText: string;
  }
> = {
  1: {
    ringColors: ["#FDE68A", "#D97706"] as const,
    badgeBg: "#F59E0B",
    badgeText: palette.white,
  },
  2: {
    ringColors: ["#E5E7EB", "#9CA3AF"] as const,
    badgeBg: "#E5E7EB",
    badgeText: palette.slate[900],
  },
  3: {
    ringColors: ["#F59E0B", "#92400E"] as const,
    badgeBg: "#B45309",
    badgeText: palette.white,
  },
};

type TopPerformersCelebrationCardProps = {
  celebrations: Celebration[];
  onWish?: (celebration: Celebration) => void;
  onShowWishes?: (celebration: Celebration) => void;
};

function WishCount({ celebration, onShowWishes }: { celebration: Celebration; onShowWishes?: (celebration: Celebration) => void }) {
  const count = celebration.wishCount;
  return (
    <Pressable
      onPress={() => onShowWishes?.(celebration)}
      disabled={count === 0}
      accessibilityRole={count > 0 ? "button" : undefined}
      accessibilityLabel={`${count} ${count === 1 ? "wish" : "wishes"}`}
      hitSlop={8}
      className="flex-row items-center gap-1 active:opacity-70"
    >
      <Icon name="mail" size={14} color={colors.brand} />
      <Text className="text-caption font-semibold text-fg-soft">{count}</Text>
    </Pressable>
  );
}

/** What the viewer can do on a row: congratulate, see it was sent, or (their own row) open their wishes. */
function RowAction({
  celebration,
  onWish,
  onShowWishes,
}: Pick<TopPerformersCelebrationCardProps, "onWish" | "onShowWishes"> & { celebration: Celebration }) {
  if (celebration.mine) return <WishCount celebration={celebration} onShowWishes={onShowWishes} />;
  if (celebration.myWish) {
    return (
      <Pressable
        onPress={() => onShowWishes?.(celebration)}
        accessibilityRole="button"
        accessibilityLabel="Congrats sent. See everyone's wishes"
        hitSlop={8}
        className="flex-row items-center gap-1 active:opacity-70"
      >
        <Icon name="checkmark-circle" size={16} color={colors.success} />
        <Text className="text-caption font-semibold text-success">Sent</Text>
      </Pressable>
    );
  }
  return (
    <Button
      label="Congrats"
      icon="send"
      size="sm"
      variant="secondary"
      isFullWidth={false}
      onPress={() => onWish?.(celebration)}
    />
  );
}

/**
 * Top performers championship celebration card: obsidian & metallic gold laurel crest above the
 * ranked top performers list with congrats/wish actions.
 */
export function TopPerformersCelebrationCard({ celebrations, onWish, onShowWishes }: TopPerformersCelebrationCardProps) {
  const ranked = rankTopPerformers(celebrations);

  return (
    <View>
      <LinearGradient
        colors={[...STAGE_GRADIENT]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.4, y: 1 }}
        style={{ alignItems: "center", paddingTop: 24, paddingBottom: 22, paddingHorizontal: 16 }}
      >
        <AwardLaurelWreath wreathHeight={116} tone="gold">
          <AwardGoldPill label="GOLD" />
          <Text
            className="mt-2.5 text-center text-headline font-extrabold uppercase tracking-wider text-white"
            accessibilityRole="header"
          >
            Top performers
          </Text>
          <View className="my-2 h-px w-16 bg-white/20" />
          <Text className="text-center text-caption font-medium text-white/75" numberOfLines={2}>
            {topPerformersSubtitle(ranked)}
          </Text>
        </AwardLaurelWreath>
      </LinearGradient>

      <View className="gap-2.5 px-4 py-3.5">
        {ranked.map((celebration, index) => {
          const rank = celebration.rank ?? index + 1;
          const rankStyle = RANK_STYLE[rank];
          const isChampion = rank === 1;

          return (
            <View
              key={`${celebration.occasionKey}:${celebration.person.id}`}
              className={`flex-row items-center gap-3 rounded-2xl px-3.5 py-3 ${
                celebration.mine ? "bg-brand-subtle" : isChampion ? "bg-warning-subtle" : "bg-field"
              }`}
              accessible={false}
            >
              <View>
                {rankStyle ? (
                  <LinearGradient
                    colors={[...rankStyle.ringColors]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ borderRadius: 999, padding: 2 }}
                  >
                    <View className="rounded-full bg-surface p-[1.5px]">
                      <Avatar name={celebration.person.fullName} imageUrl={celebration.person.avatarUrl} size={44} />
                    </View>
                  </LinearGradient>
                ) : (
                  <Avatar name={celebration.person.fullName} imageUrl={celebration.person.avatarUrl} size={44} />
                )}
                <View
                  className="absolute -bottom-1.5 h-5 min-w-5 items-center justify-center self-center rounded-full border-2 border-surface px-1"
                  style={{ backgroundColor: rankStyle?.badgeBg ?? colors.mutedBg }}
                >
                  <Text
                    className="text-micro font-bold"
                    style={{ color: rankStyle?.badgeText ?? colors.textSecondary }}
                    accessibilityLabel={`Place ${rank}`}
                  >
                    {rank}
                  </Text>
                </View>
              </View>

              <View className="min-w-0 flex-1">
                <Text className="text-body-sm font-semibold text-fg" numberOfLines={1}>
                  {celebration.person.fullName}
                  {celebration.mine ? <Text className="font-normal text-brand-strong"> · You</Text> : null}
                </Text>
                {celebration.person.positionName ? (
                  <Text className="mt-0.5 text-caption text-fg-soft" numberOfLines={1}>
                    {celebration.person.positionName}
                  </Text>
                ) : null}
              </View>

              <RowAction celebration={celebration} onWish={onWish} onShowWishes={onShowWishes} />
            </View>
          );
        })}
      </View>
    </View>
  );
}
