import { useMemo, type ReactNode } from "react";
import { Pressable, View, type GestureResponderEvent } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { hitTestDonut, layoutDonutArcs } from "@/shared/lib/donut";
import { selectionFeedback } from "@/shared/lib/haptics";
import { colors } from "@/shared/ui/theme";

export type SpacedDonutSegment<K extends string> = {
  key: K;
  value: number;
  color: string;
};

type SpacedDonutProps<K extends string> = {
  segments: SpacedDonutSegment<K>[];
  size?: number;
  strokeWidth?: number;
  /** Visible space between segments, in px. */
  gap?: number;
  /** The highlighted segment; the others fade. */
  selectedKey?: K | null;
  /** Tapping a segment selects it, tapping it again or the middle clears. Leave out for a static chart. */
  onSelect?: (key: K | null) => void;
  /** Read by screen readers in place of the chart (e.g. "12 tasks: 8 on time, 2 late…"). */
  accessibilityLabel: string;
  /** Centred in the hole, e.g. the total or the selected segment's value. */
  children?: ReactNode;
};

/** The selected segment grows by this much, so the ring leaves room for it. */
const SELECTED_GROWTH = 4;
const FADED_OPACITY = 0.3;

/**
 * Donut chart with rounded segment ends and even gaps between them. Tap a segment to select it.
 * An empty chart (all zero) shows a plain track.
 */
export function SpacedDonut<K extends string>({
  segments,
  size = 168,
  strokeWidth = 16,
  gap = 6,
  selectedKey = null,
  onSelect,
  accessibilityLabel,
  children,
}: SpacedDonutProps<K>) {
  const outerStroke = strokeWidth + SELECTED_GROWTH;
  const radius = (size - outerStroke) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;

  const arcs = useMemo(
    () => layoutDonutArcs(segments.map((segment) => segment.value), { circumference, strokeWidth, gap }),
    [segments, circumference, strokeWidth, gap],
  );
  const isSingle = arcs.length === 1;

  const handlePress = (event: GestureResponderEvent) => {
    if (!onSelect) return;
    const { locationX, locationY } = event.nativeEvent;
    const hit = hitTestDonut(locationX, locationY, arcs, { size, strokeWidth: outerStroke });
    if (hit.kind === "none") return;
    const key = hit.kind === "segment" ? segments[hit.index].key : null;
    const next = key === selectedKey ? null : key;
    if (next !== selectedKey) selectionFeedback();
    onSelect(next);
  };

  return (
    <Pressable
      onPress={onSelect ? handlePress : undefined}
      disabled={!onSelect}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={{ width: size, height: size }}
      className="items-center justify-center"
    >
      {/* No touches on the drawing or the label, so the tap position is always relative to this box. */}
      <Svg width={size} height={size} pointerEvents="none" style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        {arcs.length === 0 ? (
          <Circle cx={center} cy={center} r={radius} stroke={colors.divider} strokeWidth={strokeWidth} fill="none" />
        ) : null}
        {arcs.map((arc) => {
          const segment = segments[arc.index];
          const isSelected = segment.key === selectedKey;
          const isFaded = selectedKey !== null && !isSelected;
          return (
            <Circle
              key={segment.key}
              cx={center}
              cy={center}
              r={radius}
              stroke={segment.color}
              strokeOpacity={isFaded ? FADED_OPACITY : 1}
              strokeWidth={isSelected ? outerStroke : strokeWidth}
              strokeLinecap={isSingle ? "butt" : "round"}
              strokeDasharray={`${arc.strokeLength} ${circumference}`}
              strokeDashoffset={-arc.strokeStart}
              fill="none"
            />
          );
        })}
      </Svg>
      <View pointerEvents="none" className="items-center px-6">
        {children}
      </View>
    </Pressable>
  );
}
