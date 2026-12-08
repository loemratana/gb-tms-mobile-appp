import { Pressable, Text, View } from "react-native";

import { Icon, type IconName } from "@/shared/ui/Icon";
import {
  colors as themeColors,
  iconSize,
  isDarkMode,
  toneColors,
  type Tone,
  withAlpha,
} from "@/shared/ui/theme";

import { SkeletonBlock, SkeletonText } from "./Skeleton";

const WHITE_INK = "#FFFFFF";

/**
 * Stat cards keep their own bright fills (the app's original status colours) so the dashboard
 * stays as it was when the status tokens were darkened for text and tags.
 */
const CARD_FILLS: Partial<Record<Tone, { light: string; dark: string }>> = {
  info: { light: "#2563EB", dark: "#3B82F6" },
  success: { light: "#16A34A", dark: "#22C55E" },
  warning: { light: "#D97706", dark: "#F59E0B" },
  error: { light: "#DC2626", dark: "#EF4444" },
  violet: { light: "#7C3AED", dark: "#8B5CF6" },
  /** A calm slate card for totals that sit beside every status colour. */
  faint: { light: "#334155", dark: "#48484A" },
};

function getCardFill(tone: Tone): string {
  const fill = CARD_FILLS[tone];
  if (!fill) return toneColors[tone].color;
  return isDarkMode() ? fill.dark : fill.light;
}

export type StatCardProps = {
  title: string;
  value: string | number;
  icon: IconName;
  /** Fills the whole card with the tone's solid colour. */
  tone?: Tone;
  onPress?: () => void;
};

/** One headline number with its label. Solid tone background, WCAG-checked ink, small radius. */
export function StatCard({ title, value, icon, tone = "neutral", onPress }: StatCardProps) {
  const background = tone === "neutral" ? themeColors.card : getCardFill(tone);
  // Coloured cards always use white ink so the dashboard reads as one consistent set.
  const ink = tone === "neutral" ? themeColors.text : WHITE_INK;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={`${title}: ${value}`}
      className="flex-1"
    >
      {/* Colour lives on an inner View with a plain style object: NativeWind drops a
          function `style` on Pressable when `className` is also set, which left the card blank. */}
      {({ pressed }) => (
        <View
          className="min-h-32 flex-1 justify-between rounded-lg p-4"
          style={{ backgroundColor: background, opacity: pressed && onPress ? 0.9 : 1 }}
        >
          <View className="flex-row items-center justify-between">
            <Text className="flex-1 pr-2 text-caption font-medium" style={{ color: ink, opacity: 0.9 }} numberOfLines={1}>
              {title}
            </Text>
            <View
              className="h-8 w-8 items-center justify-center rounded-lg"
              style={{ backgroundColor: withAlpha(ink, 0.2) }}
            >
              <Icon name={icon} size={iconSize.inline} color={ink} />
            </View>
          </View>
          <Text className="mt-2 text-display font-bold" style={{ color: ink }}>
            {typeof value === "number" ? value.toLocaleString() : value}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

/** Loading placeholder with StatCard's exact layout: title, icon chip, value. */
export function StatCardSkeleton() {
  return (
    <View className="min-h-32 flex-1 justify-between rounded-lg bg-surface p-4">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-2">
          <SkeletonText className="text-caption font-medium" width="60%" />
        </View>
        <SkeletonBlock width={32} height={32} radius={8} />
      </View>
      <View className="mt-2">
        <SkeletonText className="text-display font-bold" width="35%" />
      </View>
    </View>
  );
}
