import { Text, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Line, Path, Stop } from "react-native-svg";

import type { WeeklyProductivityDatum } from "@/features/dashboard/utils/analytics";
import { colors, toneColors } from "@/shared/ui/theme";

import { ChartSection } from "./ChartSection";

const CHART_WIDTH = 320;
const CHART_HEIGHT = 110;
const CHART_PADDING = 8;

type ProductivityCardProps = {
  data: WeeklyProductivityDatum[];
  /** A period is chosen: the chart covers it instead of the last 7 days. */
  hasRange: boolean;
};

/** "Dec 1" from "2026-12-01". */
function shortDate(dateKey: string): string {
  return new Date(`${dateKey}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/**
 * Tasks completed per day as a green line with a soft fill. A week labels every day; a longer
 * period labels just its first and last date.
 */
export function ProductivityCard({ data, hasRange }: ProductivityCardProps) {
  const total = data.reduce((sum, item) => sum + item.completed, 0);
  const caption = hasRange ? "Completed in this period" : "Completed in the last 7 days";

  if (total === 0 || data.length < 2) {
    return (
      <ChartSection title="Productivity" icon="trending-up">
        <Text className="py-3 text-center text-caption text-fg-soft">Nothing completed yet</Text>
      </ChartSection>
    );
  }

  const isWeek = data.length <= 7;
  const highest = Math.max(...data.map((item) => item.completed), 1);
  const step = (CHART_WIDTH - CHART_PADDING * 2) / (data.length - 1);
  const baseline = CHART_HEIGHT - CHART_PADDING;
  const points = data.map((item, index) => ({
    x: CHART_PADDING + step * index,
    y: baseline - (item.completed / highest) * (CHART_HEIGHT - CHART_PADDING * 2),
  }));
  const line = points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`).join(" ");
  const area = `${line} L${points[points.length - 1].x},${baseline} L${points[0].x},${baseline} Z`;
  const green = toneColors.success.color;

  return (
    <ChartSection title="Productivity" icon="trending-up">
      <View className="flex-row items-baseline gap-1.5">
        <Text className="text-display font-bold text-fg">{total}</Text>
        <Text className="text-caption text-fg-soft">{caption.toLowerCase()}</Text>
      </View>

      <View
        className="mt-3"
        accessible
        accessibilityLabel={`${caption}: ${data.map((item) => `${shortDate(item.date)} ${item.completed}`).join(", ")}`}
      >
        <Svg width="100%" height={CHART_HEIGHT} viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="productivityFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={green} stopOpacity={0.22} />
              <Stop offset="100%" stopColor={green} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Line x1={0} x2={CHART_WIDTH} y1={baseline} y2={baseline} stroke={colors.divider} strokeWidth={1} />
          <Path d={area} fill="url(#productivityFill)" />
          <Path d={line} stroke={green} strokeWidth={2.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {isWeek
            ? points.map((point, index) => <Circle key={index} cx={point.x} cy={point.y} r={3.5} fill={green} />)
            : null}
        </Svg>
        <View className="mt-1.5 flex-row justify-between">
          {isWeek ? (
            data.map((item, index) => (
              <Text key={`${item.date}-${index}`} className="text-micro text-fg-faint">
                {item.day}
              </Text>
            ))
          ) : (
            <>
              <Text className="text-micro text-fg-faint">{shortDate(data[0].date)}</Text>
              <Text className="text-micro text-fg-faint">{shortDate(data[data.length - 1].date)}</Text>
            </>
          )}
        </View>
      </View>
    </ChartSection>
  );
}
