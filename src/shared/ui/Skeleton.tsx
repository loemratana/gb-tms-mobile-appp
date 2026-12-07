import { LinearGradient } from "expo-linear-gradient";
import { useEffect, type ReactNode } from "react";
import { StyleSheet, Text, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  makeMutable,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { colors, isDarkMode, withAlpha } from "@/shared/ui/theme";

/** How long one highlight sweep takes, left to right. */
const SHIMMER_DURATION_MS = 1300;
/** Width of the moving highlight band, in points. */
const SHIMMER_BAND_WIDTH = 120;

/**
 * One sweep shared by every skeleton on screen, so all blocks shimmer in step (a single wave)
 * instead of each running its own animation out of sync.
 */
const shimmerProgress = makeMutable(0);
let mountedSkeletonCount = 0;

function useSharedShimmer(isEnabled: boolean): void {
  useEffect(() => {
    if (!isEnabled) return;
    mountedSkeletonCount += 1;
    if (mountedSkeletonCount === 1) {
      shimmerProgress.value = 0;
      shimmerProgress.value = withRepeat(
        withTiming(1, { duration: SHIMMER_DURATION_MS, easing: Easing.inOut(Easing.quad) }),
        -1,
        false,
      );
    }
    return () => {
      mountedSkeletonCount -= 1;
      if (mountedSkeletonCount === 0) cancelAnimation(shimmerProgress);
    };
  }, [isEnabled]);
}

type SkeletonBlockProps = {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  className?: string;
};

/**
 * Base placeholder rectangle: a muted block with a soft highlight sweeping across it.
 * The sweep stops when the phone's "Reduce motion" setting is on.
 */
export function SkeletonBlock({ width, height = 12, radius = 6, style, className }: SkeletonBlockProps) {
  const isReducedMotion = useReducedMotion();
  useSharedShimmer(!isReducedMotion);
  const blockWidth = useSharedValue(0);

  const bandStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: -SHIMMER_BAND_WIDTH + shimmerProgress.value * (blockWidth.value + SHIMMER_BAND_WIDTH) },
    ],
  }));

  const handleLayout = (event: LayoutChangeEvent) => {
    blockWidth.value = event.nativeEvent.layout.width;
  };

  // A light band on the light theme; a faint one on dark, where a white band would glare.
  const highlight = isDarkMode() ? withAlpha("#FFFFFF", 0.07) : withAlpha("#FFFFFF", 0.65);

  return (
    <View
      className={className}
      onLayout={handleLayout}
      style={[
        {
          height,
          borderRadius: radius,
          backgroundColor: colors.mutedBg,
          overflow: "hidden",
          // Unset when not given, so a className width (e.g. `w-2/3`) isn't overridden.
          ...(width !== undefined ? { width } : {}),
        },
        style,
      ]}
    >
      {isReducedMotion ? null : (
        <Animated.View style={[styles.band, bandStyle]}>
          <LinearGradient
            colors={["transparent", highlight, "transparent"]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
    </View>
  );
}

/** Placeholder circle — avatars, icon bubbles. */
export function SkeletonCircle({ size, style, className }: { size: number; style?: StyleProp<ViewStyle>; className?: string }) {
  return <SkeletonBlock width={size} height={size} radius={size / 2} style={style} className={className} />;
}

type SkeletonTextProps = {
  /**
   * The same type classes as the real text (e.g. "text-headline font-semibold"), so each line is
   * exactly as tall as the text it stands in for — Kantumruy's tall Khmer line box included.
   */
  className: string;
  /** Width of the (last) line. */
  width?: number | `${number}%`;
  /** Lines of text; all but the last run full width. */
  lines?: number;
};

/**
 * Placeholder for a line (or lines) of text. Measures an invisible line in the real type style,
 * then draws the bar over its middle, so a skeleton and the loaded card have the same height.
 */
export function SkeletonText({ className, width = "100%", lines = 1 }: SkeletonTextProps) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: lines }).map((_, index) => {
        const isLast = index === lines - 1;
        return (
          <View key={index} style={{ width: isLast ? width : "100%", justifyContent: "center" }}>
            <Text className={className} style={styles.hiddenText} numberOfLines={1}>
              Ag
            </Text>
            <SkeletonBlock radius={4} style={styles.textBar} />
          </View>
        );
      })}
    </View>
  );
}

type SkeletonShapeProps = {
  /** The real element (badge, button, chip…) with placeholder content. Rendered invisibly. */
  children: ReactNode;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Placeholder exactly the size of a real component: renders `children` invisibly and covers them
 * with a skeleton block. Use it for badges, buttons and chips so the sizes always match.
 *
 * `<SkeletonShape radius={999}><StatusBadge status="in_progress" /></SkeletonShape>`
 */
export function SkeletonShape({ children, radius = 8, style }: SkeletonShapeProps) {
  return (
    <View style={[styles.shape, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.invisible} pointerEvents="none">
        {children}
      </View>
      <SkeletonBlock radius={radius} style={styles.fill} />
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: SHIMMER_BAND_WIDTH,
  },
  // Keeps the line's height but takes no visible space.
  hiddenText: { opacity: 0 },
  // The bar covers ~60% of the line height, centred, like the visual body of the text.
  textBar: { position: "absolute", left: 0, right: 0, top: "20%", bottom: "20%", height: undefined },
  shape: { alignSelf: "flex-start" },
  // Covers the measured element; height comes from it, not the block default.
  fill: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, height: undefined },
  invisible: { opacity: 0 },
});
