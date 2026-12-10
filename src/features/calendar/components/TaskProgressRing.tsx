import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { Icon } from "@/shared/ui/Icon";
import { colors, palette, withAlpha } from "@/shared/ui/theme";

const SIZE = 22;
const STROKE = 2.5;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type TaskProgressRingProps = {
  /** 0–100. */
  progress: number;
  color: string;
  isDone?: boolean;
  /** Cancelled: an empty grey ring. */
  isMuted?: boolean;
};

/** A task's status circle that fills clockwise with its progress; a filled tick once it's done. */
export function TaskProgressRing({ progress, color, isDone = false, isMuted = false }: TaskProgressRingProps) {
  if (isDone) {
    return (
      <View
        className="items-center justify-center rounded-full"
        style={{ height: SIZE, width: SIZE, backgroundColor: color }}
      >
        <Icon name="checkmark" size={13} color={palette.white} />
      </View>
    );
  }

  const ringColor = isMuted ? colors.textSubtle : color;
  const filled = isMuted ? 0 : Math.max(0, Math.min(100, progress)) / 100;

  return (
    <Svg width={SIZE} height={SIZE}>
      <Circle
        cx={SIZE / 2}
        cy={SIZE / 2}
        r={RADIUS}
        stroke={isMuted ? ringColor : withAlpha(ringColor, 0.25)}
        strokeWidth={STROKE}
        fill={colors.surface}
      />
      {filled > 0 ? (
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={ringColor}
          strokeWidth={STROKE}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${CIRCUMFERENCE * filled} ${CIRCUMFERENCE}`}
          // Start at 12 o'clock and fill clockwise.
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      ) : null}
    </Svg>
  );
}
