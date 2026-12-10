import { Text, View } from "react-native";
import { PieChart } from "react-native-gifted-charts";

import type { ChartSlice } from "@/features/team/utils/performanceDisplay";
import { colors } from "@/shared/ui/theme";

const RADIUS = 56;
const INNER_RADIUS = 40;

type PerformanceChartProps = {
  /** Names the chart for screen readers. */
  title: string;
  slices: ChartSlice[];
  /** Big number in the hole (e.g. the task total) and its caption. */
  centerValue: number;
  centerCaption?: string;
};

/** Doughnut chart with a plain legend of counts. */
export function PerformanceChart({ title, slices, centerValue, centerCaption }: PerformanceChartProps) {
  const summary = slices.map((slice) => `${slice.label} ${slice.value}, ${slice.percent}%`).join("; ");

  return (
    <View className="flex-row items-center gap-5">
      <View accessible accessibilityLabel={`${title}: ${centerValue}. ${summary}`}>
        <PieChart
          data={slices.map((slice) => ({ value: slice.value, color: slice.color }))}
          donut
          radius={RADIUS}
          innerRadius={INNER_RADIUS}
          innerCircleColor={colors.surface}
          // Thin gaps between slices so neighbouring colours stay readable.
          strokeWidth={slices.length > 1 ? 2 : 0}
          strokeColor={colors.surface}
          isAnimated
          animationDuration={600}
          centerLabelComponent={() => (
            <View className="items-center">
              <Text className="text-title font-bold text-fg">{centerValue}</Text>
              {centerCaption ? <Text className="text-micro text-fg-faint">{centerCaption}</Text> : null}
            </View>
          )}
        />
      </View>

      <View className="min-w-0 flex-1 gap-2.5">
        {slices.map((slice) => (
          <View key={slice.key} className="flex-row items-center">
            <View className="h-2 w-2 rounded-full" style={{ backgroundColor: slice.color }} />
            <Text className="ml-2 flex-1 text-caption text-fg-soft" numberOfLines={1}>
              {slice.label}
            </Text>
            <Text className="text-caption font-semibold text-fg">{slice.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
