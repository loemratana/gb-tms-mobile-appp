import { useEffect, useState } from "react";
import { Text, View, type LayoutChangeEvent } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { toneColors, withAlpha, type Tone } from "@/shared/ui/theme";

type ProgressBarProps = {
  /** 0–100; clamped and rounded. */
  value: number;
  tone?: Tone | "brand";
  /** Track thickness in px. */
  height?: 4 | 6 | 8 | 10;
  /** Show the percentage to the right of the track. */
  showValue?: boolean;
  /** Animate the fill when the value changes (skipped when the device asks for reduced motion). */
  animated?: boolean;
  accessibilityLabel?: string;
};

const FILL_DURATION_MS = 600;

/**
 * Rounded progress track with a smoothly animated fill and a soft highlight on top. Brand green by
 * default; pass a tone to match a status. A value above 0 always shows a sliver of fill, so "just
 * started" doesn't look like "not started".
 */
export function ProgressBar({
  value,
  tone = "brand",
  height = 6,
  showValue = false,
  animated = true,
  accessibilityLabel = "Progress",
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const fill = tone === "brand" ? undefined : toneColors[tone].color;
  const reduceMotion = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const width = useSharedValue(0);

  useEffect(() => {
    if (trackWidth === 0) return;
    // Never thinner than the bar is tall, so small values still read as a rounded pill.
    const target = clamped === 0 ? 0 : Math.max(height, (trackWidth * clamped) / 100);
    width.value =
      animated && !reduceMotion
        ? withTiming(target, { duration: FILL_DURATION_MS, easing: Easing.out(Easing.cubic) })
        : target;
  }, [animated, clamped, height, reduceMotion, trackWidth, width]);

  const fillStyle = useAnimatedStyle(() => ({ width: width.value }));
  const onLayout = (event: LayoutChangeEvent) => setTrackWidth(event.nativeEvent.layout.width);

  return (
    <View
      className="w-full flex-row items-center gap-2"
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: clamped, text: `${clamped}%` }}
    >
      <View
        className="flex-1 overflow-hidden rounded-full bg-subtle"
        style={{ height }}
        onLayout={onLayout}
      >
        <Animated.View
          className={`h-full overflow-hidden rounded-full ${fill ? "" : "bg-brand"}`}
          style={[fill ? { backgroundColor: fill } : null, fillStyle]}
        >
          {/* Soft top highlight: gives the fill a little depth without a gradient dependency. */}
          <View
            className="absolute left-0 right-0 top-0 rounded-full"
            style={{ height: height / 2, backgroundColor: withAlpha("#ffffff", 0.22) }}
          />
        </Animated.View>
      </View>
      {showValue ? (
        <Text className="text-label font-semibold text-fg" style={{ minWidth: 34, textAlign: "right" }}>
          {clamped}%
        </Text>
      ) : null}
    </View>
  );
}
