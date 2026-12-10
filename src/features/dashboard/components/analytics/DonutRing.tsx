import type { ReactNode } from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { colors } from "@/shared/ui/theme";

type DonutSegment = { value: number; color: string };

type DonutRingProps = {
  size: number;
  strokeWidth: number;
  /** Drawn clockwise from the top, in order. */
  segments: DonutSegment[];
  /** What a full ring stands for; the rest stays as a light track. */
  total: number;
  accessibilityLabel: string;
  /** Centred inside the ring, e.g. the percentage. */
  children?: ReactNode;
};

/** A ring split into coloured arcs on a light track, with content in the middle. */
export function DonutRing({ size, strokeWidth, segments, total, accessibilityLabel, children }: DonutRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  // A small gap between arcs keeps neighbouring colours apart; none when there's only one arc.
  const visible = segments.filter((segment) => segment.value > 0);
  const gap = visible.length > 1 ? 3 : 0;

  let offset = 0;
  const arcs = visible.map((segment) => {
    const length = total > 0 ? (segment.value / total) * circumference : 0;
    const arc = { color: segment.color, length: Math.max(length - gap, 0), offset };
    offset += length;
    return arc;
  });

  return (
    <View
      style={{ width: size, height: size }}
      className="items-center justify-center"
      accessible
      accessibilityLabel={accessibilityLabel}
    >
      <Svg width={size} height={size} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={center} cy={center} r={radius} stroke={colors.divider} strokeWidth={strokeWidth} fill="none" />
        {arcs.map((arc, index) => (
          <Circle
            key={index}
            cx={center}
            cy={center}
            r={radius}
            stroke={arc.color}
            strokeWidth={strokeWidth}
            strokeLinecap={visible.length > 1 ? "butt" : "round"}
            strokeDasharray={`${arc.length} ${circumference}`}
            strokeDashoffset={-arc.offset}
            fill="none"
          />
        ))}
      </Svg>
      {children}
    </View>
  );
}
