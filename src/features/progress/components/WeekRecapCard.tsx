import { Text, View } from "react-native";

import type { WeekRecap } from "@/features/progress/types/progress.types";
import { compareWeeks, onTimePercent, weekSummary } from "@/features/progress/utils/progressText";
import { Icon } from "@/shared/ui/Icon";
import type { IconName } from "@/shared/ui/iconMap";
import { colors, componentRadius, toneColors, type Tone } from "@/shared/ui/theme";

const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];
const CHART_HEIGHT = 72;

const TREND_STYLE = {
  up: { icon: "arrow-up", tone: "success" },
  down: { icon: "arrow-down", tone: "error" },
  same: { icon: "remove", tone: "neutral" },
} as const satisfies Record<string, { icon: IconName; tone: Tone }>;

/** Monday = 0 … Sunday = 6 for today, or -1 when today isn't in the week shown. */
function todayIndex(week: WeekRecap, now: Date): number {
  const [year, month, day] = week.from.split("-").map(Number);
  const monday = new Date(year, month - 1, day);
  const diff = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - monday.getTime()) / 86_400_000);
  return diff >= 0 && diff < 7 ? diff : -1;
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: Tone }) {
  return (
    <View className="flex-1 items-center">
      <Text className="text-title font-bold" style={{ color: tone ? toneColors[tone].color : colors.text }}>
        {value}
      </Text>
      <Text className="mt-0.5 text-micro text-fg-faint">{label}</Text>
    </View>
  );
}

/** Deliveries per day as small bars; today is drawn in brand colour, other days muted. */
function DayBars({ week }: { week: WeekRecap }) {
  const max = Math.max(1, ...week.deliveredPerDay);
  const today = todayIndex(week, new Date());

  return (
    <View className="flex-row items-end justify-between" style={{ height: CHART_HEIGHT + 18 }}>
      {week.deliveredPerDay.map((count, index) => {
        const height = count === 0 ? 4 : Math.max(10, (count / max) * CHART_HEIGHT);
        const isToday = index === today;
        return (
          <View key={index} className="flex-1 items-center gap-1">
            {count > 0 ? <Text className="text-micro font-semibold text-fg-soft">{count}</Text> : null}
            <View
              className="w-5 rounded-md"
              style={{ height, backgroundColor: isToday ? colors.brand : count > 0 ? toneColors.success.subtle : colors.mutedBg }}
            />
            <Text className={`text-micro ${isToday ? "font-bold text-fg" : "text-fg-faint"}`}>{DAY_LABELS[index]}</Text>
          </View>
        );
      })}
    </View>
  );
}

/** This week at a glance: a sentence, the key numbers, day-by-day deliveries, and the change from last week. */
export function WeekRecapCard({ thisWeek, lastWeek }: { thisWeek: WeekRecap; lastWeek: WeekRecap }) {
  const onTime = onTimePercent(thisWeek);
  const trend = compareWeeks(thisWeek.delivered, lastWeek.delivered);
  const trendStyle = TREND_STYLE[trend.trend];

  return (
    <View className="bg-surface p-5" style={{ borderRadius: componentRadius.card }}>
      <Text className="text-body font-semibold text-fg">{weekSummary(thisWeek, lastWeek)}</Text>

      <View className="mt-4 flex-row">
        <Stat label="Delivered" value={String(thisWeek.delivered)} />
        <Stat label="On time" value={onTime === null ? "—" : `${onTime}%`} tone={onTime === null ? undefined : onTime >= 80 ? "success" : "warning"} />
        <Stat label="Approved" value={String(thisWeek.approved)} tone={thisWeek.approved > 0 ? "success" : undefined} />
        <Stat label="Sent back" value={String(thisWeek.rejected)} tone={thisWeek.rejected > 0 ? "error" : undefined} />
      </View>

      <View className="mt-5">
        <DayBars week={thisWeek} />
      </View>

      <View className="mt-4 flex-row items-center gap-1.5 border-t border-line-soft pt-3">
        <Icon name={trendStyle.icon} size={14} color={toneColors[trendStyle.tone].color} />
        <Text className="text-caption text-fg-soft">
          {trend.label} <Text className="text-fg-faint">({lastWeek.delivered} delivered)</Text>
        </Text>
      </View>
    </View>
  );
}
