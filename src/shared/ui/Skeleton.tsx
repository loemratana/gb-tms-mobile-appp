import { useEffect } from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  makeMutable,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { colors } from "@/shared/ui/theme";

const PULSE_MIN_OPACITY = 0.45;
const PULSE_DURATION_MS = 900;

/**
 * One pulse shared by every skeleton on screen. Each block running its own animation made the
 * blocks pulse out of step (a flickering patchwork) and cost one native animation per block.
 */
const pulseOpacity = makeMutable(1);
let mountedSkeletonCount = 0;

/** Pulsing opacity every skeleton placeholder uses, in step with all the others. */
export function useSkeletonPulse() {
  useEffect(() => {
    mountedSkeletonCount += 1;
    if (mountedSkeletonCount === 1) {
      pulseOpacity.value = 1;
      pulseOpacity.value = withRepeat(
        withTiming(PULSE_MIN_OPACITY, { duration: PULSE_DURATION_MS, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );
    }
    return () => {
      mountedSkeletonCount -= 1;
      if (mountedSkeletonCount === 0) cancelAnimation(pulseOpacity);
    };
  }, []);

  return useAnimatedStyle(() => ({ opacity: pulseOpacity.value }));
}

type SkeletonBlockProps = {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  backgroundColor?: string;
  style?: StyleProp<ViewStyle>;
  className?: string;
};

/** Base shimmering rectangle every skeleton layout is built from. */
export function SkeletonBlock({
  width,
  height = 12,
  radius = 6,
  backgroundColor = colors.mutedBg,
  style,
  className,
}: SkeletonBlockProps) {
  const shimmerStyle = useSkeletonPulse();
  // `width` stays out of this object when unset so a className width utility
  // (e.g. `w-2/3`) isn't clobbered by an explicit `undefined` in the style array.
  const dimensionStyle: ViewStyle = {
    height,
    borderRadius: radius,
    backgroundColor,
    ...(width !== undefined ? { width } : {}),
  };

  return (
    <Animated.View
      className={className}
      style={[dimensionStyle, shimmerStyle, style]}
    />
  );
}

/** Shimmering circle — avatars, icon bubbles. */
export function SkeletonCircle({
  size,
  backgroundColor = colors.mutedBg,
  style,
  className,
}: {
  size: number;
  backgroundColor?: string;
  style?: StyleProp<ViewStyle>;
  className?: string;
}) {
  return (
    <SkeletonBlock
      width={size}
      height={size}
      radius={size / 2}
      backgroundColor={backgroundColor}
      style={style}
      className={className}
    />
  );
}
