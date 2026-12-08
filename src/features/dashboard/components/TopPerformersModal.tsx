import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Dimensions,
  Easing,
  Modal,
  Platform,
  Pressable,
  Animated as RNAnimated,
  Text,
  View,
} from "react-native";
import ConfettiCannon from "react-native-confetti-cannon";

import { Icon } from "@/shared/ui/Icon";
import { Avatar, type AvatarSize } from "@/features/users/components/Avatar";
import { type TopPerformer } from "@/features/dashboard/utils/topPerformers";
import { AwardGoldPill, AwardLaurelWreath } from "@/features/team/components/AwardLaurelWreath";
import { StarRating } from "@/features/team/components/StarRating";
import { colors, palette } from "@/shared/ui/theme";

/**
 * What the podium needs. With `stars`, a place shows the star rating and a 0-100 score
 * (performance awards); without, the score is a completion percentage (manager KPI).
 */
export type PodiumPerformer = Pick<TopPerformer, "id" | "rank" | "name" | "avatarUrl" | "score"> & {
  stars?: number;
};

type TopPerformersModalProps<T extends PodiumPerformer> = {
  visible: boolean;
  performers: T[];
  onClose: () => void;
  onViewDetails?: (performer: T) => void;
  /** Defaults to "Top Performers". */
  title?: string;
  /** Defaults to "This month's best". */
  subtitle?: string;
  /** Under the podium, e.g. the viewer's own place and a "See full ranking" button. */
  footer?: ReactNode;
};

type PodiumRank = 1 | 2 | 3;

const SCREEN_WIDTH = Dimensions.get("window").width;

const getStageGradient = () => [palette.slate[900], palette.slate[800]] as const;

/** Gold, silver, bronze on the obsidian championship stage. 1st stands tallest in the middle. */
const PLACE_STYLE: Record<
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
    blockHeight: 78,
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
    blockHeight: 56,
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
    blockHeight: 42,
    blockBg: "rgba(255, 255, 255, 0.08)",
    blockBorderColor: "rgba(217, 119, 6, 0.55)",
    rankColor: "rgba(255, 255, 255, 0.72)",
    scoreBg: "rgba(255, 255, 255, 0.10)",
    scoreTextColor: "rgba(255, 255, 255, 0.88)",
  },
};

/** Each place rises in turn — 3rd, then 2nd, then 1st last — as fractions of one animation. */
const RISE_WINDOW: Record<PodiumRank, [number, number]> = {
  3: [0, 0.55],
  2: [0.2, 0.75],
  1: [0.45, 1],
};

const MODAL_SHADOW = Platform.select({
  ios: {
    get shadowColor() { return palette.black; },
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.25,
    shadowRadius: 32,
  },
  android: { elevation: 12 },
});

function CelebrationOverlay({ burstKey }: { burstKey: number }) {
  if (burstKey === 0) return null;

  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 50 }}>
      <ConfettiCannon
        key={`center-${burstKey}`}
        count={180}
        origin={{ x: SCREEN_WIDTH / 2, y: -20 }}
        autoStart
        autoStartDelay={450}
        fadeOut
        colors={[palette.amber[500], colors.warning, colors.brand, palette.violet[500], palette.white]}
      />
    </View>
  );
}

function PodiumPlace({
  item,
  progress,
  onPress,
}: {
  item: PodiumPerformer;
  progress: RNAnimated.Value;
  onPress?: () => void;
}) {
  const rank = item.rank as PodiumRank;
  const style = PLACE_STYLE[rank];
  const scoreLabel = item.stars !== undefined ? String(item.score) : `${item.score}%`;

  const opacity = progress.interpolate({ inputRange: RISE_WINDOW[rank], outputRange: [0, 1], extrapolate: "clamp" });
  const translateY = progress.interpolate({
    inputRange: RISE_WINDOW[rank],
    outputRange: [36, 0],
    extrapolate: "clamp",
  });

  return (
    <RNAnimated.View style={{ flex: 1, opacity, transform: [{ translateY }] }}>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole="button"
        accessibilityLabel={`${rank === 1 ? "First" : rank === 2 ? "Second" : "Third"} place, ${item.name}, score ${scoreLabel}`}
        className="items-center active:opacity-80"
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
        {item.stars !== undefined ? (
          <View className="mt-1">
            <StarRating value={item.stars} size={10} />
          </View>
        ) : null}
        <View className="mb-2 mt-1.5 rounded-full px-2.5 py-0.5" style={{ backgroundColor: style.scoreBg }}>
          <Text className="text-micro font-bold" style={{ color: style.scoreTextColor }}>
            {scoreLabel}
          </Text>
        </View>

        {/* The podium block this person stands on. */}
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
    </RNAnimated.View>
  );
}

export function TopPerformersModal<T extends PodiumPerformer>({
  visible,
  performers,
  onClose,
  onViewDetails,
  title = "Top Performers",
  subtitle = "This month's best",
  footer,
}: TopPerformersModalProps<T>) {
  const [celebrationBurst, setCelebrationBurst] = useState(0);
  const [cardScale] = useState(() => new RNAnimated.Value(0.92));
  const [podiumProgress] = useState(() => new RNAnimated.Value(0));

  const podiumOrder = useMemo(
    () =>
      [2, 1, 3]
        .map((rank) => performers.find((item) => item.rank === rank))
        .filter((item): item is T => Boolean(item)),
    [performers],
  );

  // Bump the burst counter during render (not in the effect below) so opening
  // the modal doesn't cost an extra commit just to retrigger the confetti.
  const [prevVisible, setPrevVisible] = useState(visible);
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) setCelebrationBurst((prev) => prev + 1);
  }

  useEffect(() => {
    if (!visible) return;
    cardScale.setValue(0.92);
    podiumProgress.setValue(0);
    RNAnimated.parallel([
      RNAnimated.spring(cardScale, { toValue: 1, damping: 15, stiffness: 180, useNativeDriver: true }),
      RNAnimated.timing(podiumProgress, {
        toValue: 1,
        duration: 900,
        delay: 150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, cardScale, podiumProgress]);

  const canOpenPerson = Boolean(onViewDetails) && podiumOrder.length > 0;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View className="flex-1 items-center justify-center bg-overlay px-5">
        <Pressable
          className="absolute inset-0"
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close top performers"
        />
        <CelebrationOverlay burstKey={celebrationBurst} />

        <RNAnimated.View
          style={{ transform: [{ scale: cardScale }], width: "100%", maxWidth: 360, zIndex: 10, ...MODAL_SHADOW }}
          className="overflow-hidden rounded-3xl bg-surface"
        >
          <LinearGradient colors={getStageGradient()} start={{ x: 0, y: 0 }} end={{ x: 0.3, y: 1 }}>
            <View className="items-center px-4 pt-6">
              <Pressable
                onPress={onClose}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close"
                className="absolute right-4 top-4 h-9 w-9 items-center justify-center rounded-full bg-white/15 active:bg-white/25"
              >
                <Icon name="close" size={18} color={palette.white} />
              </Pressable>

              <AwardLaurelWreath wreathHeight={128} tone="gold">
                <AwardGoldPill label="GOLD" />
                <Text
                  className="mt-2.5 text-center text-headline font-extrabold uppercase tracking-wider text-white"
                  accessibilityRole="header"
                  numberOfLines={2}
                >
                  {title}
                </Text>
                <View className="my-2 h-px w-20 bg-white/20" />
                <Text className="text-center text-caption font-medium text-white/75" numberOfLines={2}>
                  {subtitle}
                </Text>
              </AwardLaurelWreath>
            </View>

            {podiumOrder.length === 0 ? (
              <View className="items-center px-6 pb-8 pt-6">
                <Icon name="podium-outline" size={30} color={palette.white} style={{ opacity: 0.7 }} />
                <Text className="mt-2 text-center text-caption text-white/75">Nobody ranked yet for this period.</Text>
              </View>
            ) : (
              <View className="mt-5 flex-row items-end gap-2 px-4">
                {podiumOrder.map((item) => (
                  <PodiumPlace
                    key={item.id}
                    item={item}
                    progress={podiumProgress}
                    onPress={onViewDetails ? () => onViewDetails(item) : undefined}
                  />
                ))}
              </View>
            )}
          </LinearGradient>

          {footer ? (
            <View className="p-5">{footer}</View>
          ) : canOpenPerson ? (
            <View className="px-5 py-4">
              <Text className="text-center text-caption text-fg-soft">Tap someone to see their details.</Text>
            </View>
          ) : null}
        </RNAnimated.View>
      </View>
    </Modal>
  );
}
