import { Text, View } from "react-native";

import { colors, toneColors, type Tone } from "@/shared/ui/theme";

type ProgressBarProps = {
  /** 0–100; clamped and rounded. */
  value: number;
  tone?: Tone | "brand";
  /** Track thickness in px. */
  height?: 4 | 6 | 8 | 10 | 12;
  /** Show the percentage to the right of the track. */
  showValue?: boolean;
  accessibilityLabel?: string;
};

/**
 * Slim, flat progress track: a solid rounded fill on a light grey track, with an optional quiet
 * percentage. Brand colour by default; pass a tone to match a status. A value above 0 always shows a sliver of fill, so "just started" doesn't look
 * like "not started".
 *
 * The fill is a plain View with plain styles on purpose: NativeWind wraps Animated.View, and that
 * wrapper froze an animated width at its first value (0), so bars rendered empty.
 */
export function ProgressBar({
  value,
  tone = "brand",
  height = 6,
  showValue = false,
  accessibilityLabel = "Progress",
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const fillColor = tone === "brand" ? colors.brand : toneColors[tone].color;

  return (
    <View
      className="w-full flex-row items-center gap-2"
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: clamped, text: `${clamped}%` }}
    >
      <View className="flex-1 overflow-hidden rounded-full bg-line" style={{ height }}>
        {clamped > 0 ? (
          <View
            style={{
              width: `${clamped}%`,
              // Never thinner than the bar is tall, so small values still read as a rounded pill.
              minWidth: height,
              height: "100%",
              borderRadius: height,
              backgroundColor: fillColor,
            }}
          />
        ) : null}
      </View>
      {showValue ? (
        <Text className="text-label font-medium text-fg-soft" style={{ minWidth: 34, textAlign: "right" }}>
          {clamped}%
        </Text>
      ) : null}
    </View>
  );
}
