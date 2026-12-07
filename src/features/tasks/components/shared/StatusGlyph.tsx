import Svg, { Circle, Path } from "react-native-svg";

import type { TaskStatus } from "@/features/tasks/types/taskView.types";
import { getStatusLabel } from "@/features/tasks/utils/task.utils";
import { colors, iconSize, toneColors } from "@/shared/ui/theme";

type StatusGlyphProps = {
  status: TaskStatus;
  size?: number;
};

/**
 * A task's status as one small circle, the way task lists show it at a glance:
 * empty ring (to do), half-filled (in progress), ring with a dot (in review), filled tick (done),
 * filled cross (cancelled). The status name is read out for screen readers.
 */
export function StatusGlyph({ status, size = iconSize.row }: StatusGlyphProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" accessibilityLabel={getStatusLabel(status)} accessible>
      {status === "todo" ? <Circle cx={10} cy={10} r={8} fill="none" stroke={colors.textSubtle} strokeWidth={1.8} /> : null}

      {status === "in_progress" ? (
        <>
          <Circle cx={10} cy={10} r={8} fill="none" stroke={toneColors.info.color} strokeWidth={1.8} />
          {/* Right half filled: work has started. */}
          <Path d="M10 4.5 A5.5 5.5 0 0 1 10 15.5 Z" fill={toneColors.info.color} />
        </>
      ) : null}

      {status === "review" ? (
        <>
          <Circle cx={10} cy={10} r={8} fill="none" stroke={toneColors.violet.color} strokeWidth={1.8} />
          <Circle cx={10} cy={10} r={3.2} fill={toneColors.violet.color} />
        </>
      ) : null}

      {status === "done" ? (
        <>
          <Circle cx={10} cy={10} r={9} fill={toneColors.success.color} />
          <Path d="M6 10.5 L8.6 13.1 L14 7.5" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}

      {status === "cancelled" ? (
        <>
          <Circle cx={10} cy={10} r={9} fill={colors.textSubtle} />
          <Path d="M7 7 L13 13 M13 7 L7 13" fill="none" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" />
        </>
      ) : null}
    </Svg>
  );
}
