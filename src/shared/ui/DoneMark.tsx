import { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";

import { colors } from "@/shared/ui/theme";

/** Corner radius as a share of the tile (same as assets/images/splash-mark.png). */
const TILE_RADIUS = 26;

/** The full-length story in ms, as the launch splash plays it (docs: TMS Splash Concepts → Done Mark). */
const TIMELINE = {
  barStagger: 120,
  barGrow: 260,
  barsFoldAt: 520,
  barsFold: 160,
  checkAt: 460,
  checkDraw: 400,
} as const;

/** When the tick has finished drawing, at full speed. */
export const DONE_MARK_DURATION_MS = TIMELINE.checkAt + TIMELINE.checkDraw;

/** Three task bars of decreasing length, in the 100-unit tile grid. */
const BARS = [
  { y: 31, width: 44 },
  { y: 46, width: 34 },
  { y: 61, width: 24 },
] as const;
const BAR_X = 28;
const BAR_HEIGHT = 8;

const CHECK_PATH = "M30 52 L44 66 L71 36";
/** Length of CHECK_PATH in tile units (14√2 + √(27² + 30²)). */
const CHECK_LENGTH = 60.16;

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedPath = Animated.createAnimatedComponent(Path);

const easeOut = Easing.out(Easing.cubic);
const easeInOut = Easing.inOut(Easing.cubic);

function TaskBar({ y, width, grow, fold }: { y: number; width: number; grow: SharedValue<number>; fold: SharedValue<number> }) {
  const animatedProps = useAnimatedProps(() => ({
    // Bars extend left → right, then contract back toward their start as they fade.
    width: Math.max(0.01, width * grow.value * (1 - 0.8 * fold.value)),
    opacity: 1 - fold.value,
  }));
  return <AnimatedRect x={BAR_X} y={y} height={BAR_HEIGHT} rx={BAR_HEIGHT / 2} fill="#FFFFFF" animatedProps={animatedProps} />;
}

type DoneMarkProps = {
  /** Tile size in points. */
  size: number;
  /** Tile colour; defaults to the brand blue. */
  color?: string;
  /**
   * Playback speed: 1 is the launch splash's full story; smaller is faster (0.6 ≈ 0.5 s) for
   * feedback after an action.
   */
  timeScale?: number;
};

/**
 * The brand mark, animated: a short list of tasks folds away into a checkmark. Plays once when it
 * mounts — remount it (e.g. with a `key`) to play again. With "Reduce motion" on it shows the
 * finished tick straight away. Used by the launch splash and by success toasts.
 */
export function DoneMark({ size, color = colors.brand, timeScale = 1 }: DoneMarkProps) {
  const isReducedMotion = useReducedMotion();
  const bar1 = useSharedValue(0);
  const bar2 = useSharedValue(0);
  const bar3 = useSharedValue(0);
  const barsFold = useSharedValue(isReducedMotion ? 1 : 0);
  const checkProgress = useSharedValue(isReducedMotion ? 1 : 0);

  useEffect(() => {
    if (isReducedMotion) return;
    const at = (ms: number) => ms * timeScale;
    [bar1, bar2, bar3].forEach((bar, index) => {
      bar.value = withDelay(at(index * TIMELINE.barStagger), withTiming(1, { duration: at(TIMELINE.barGrow), easing: easeOut }));
    });
    barsFold.value = withDelay(at(TIMELINE.barsFoldAt), withTiming(1, { duration: at(TIMELINE.barsFold), easing: easeInOut }));
    checkProgress.value = withDelay(at(TIMELINE.checkAt), withTiming(1, { duration: at(TIMELINE.checkDraw), easing: easeInOut }));
  }, [isReducedMotion, timeScale, bar1, bar2, bar3, barsFold, checkProgress]);

  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - checkProgress.value),
    // Hidden until it starts drawing, so the round cap doesn't show as a dot.
    strokeOpacity: checkProgress.value > 0.01 ? 1 : 0,
  }));

  const bars = [bar1, bar2, bar3];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Rect width={100} height={100} rx={TILE_RADIUS} fill={color} />
      {BARS.map((bar, index) => (
        <TaskBar key={bar.y} y={bar.y} width={bar.width} grow={bars[index]} fold={barsFold} />
      ))}
      <AnimatedPath
        d={CHECK_PATH}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={[CHECK_LENGTH, CHECK_LENGTH]}
        animatedProps={checkProps}
      />
    </Svg>
  );
}
