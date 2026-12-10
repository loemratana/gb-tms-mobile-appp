import { Pressable, Text, View } from "react-native";
import { Directions, Gesture, GestureDetector } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";

import { toDateKey } from "@/features/calendar/utils/calendarDates";
import type { DayIndicators } from "@/features/calendar/utils/calendarTasks";
import { selectionFeedback } from "@/shared/lib/haptics";
import { colors, palette, toneColors } from "@/shared/ui/theme";

const DOT_SIZE = 4;

type CalendarWeekStripProps = {
  weekDays: Date[];
  selectedDate: Date;
  /** Dots per day, keyed by `YYYY-MM-DD`. */
  indicatorsByDay: Map<string, DayIndicators>;
  onSelectDate: (date: Date) => void;
  onPreviousWeek: () => void;
  onNextWeek: () => void;
};

/** Mon–Sun row of days with status dots under each; swipe sideways to change week. */
export function CalendarWeekStrip({
  weekDays,
  selectedDate,
  indicatorsByDay,
  onSelectDate,
  onPreviousWeek,
  onNextWeek,
}: CalendarWeekStripProps) {
  const selectedKey = toDateKey(selectedDate);
  const todayKey = toDateKey(new Date());

  const swipe = Gesture.Race(
    Gesture.Fling()
      .direction(Directions.LEFT)
      .onEnd(() => runOnJS(onNextWeek)()),
    Gesture.Fling()
      .direction(Directions.RIGHT)
      .onEnd(() => runOnJS(onPreviousWeek)()),
  );

  return (
    <GestureDetector gesture={swipe}>
      <View className="flex-row rounded-2xl bg-surface px-1.5 py-2.5">
        {weekDays.map((day) => {
          const key = toDateKey(day);
          const isSelected = key === selectedKey;
          const isToday = key === todayKey;
          const indicators = indicatorsByDay.get(key);
          const weekday = day.toLocaleDateString("en-US", { weekday: "narrow" });

          return (
            <Pressable
              key={key}
              onPress={() => {
                selectionFeedback();
                onSelectDate(day);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${day.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}${indicators?.total ? `, ${indicators.total} items` : ""}`}
              style={{ flex: 1, alignItems: "center" }}
            >
              <Text className="text-micro font-semibold" style={{ color: isToday ? colors.brand : colors.textSubtle }}>
                {weekday}
              </Text>
              <View
                style={{
                  marginTop: 6,
                  height: 36,
                  width: 36,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: isSelected ? colors.brand : isToday ? colors.brandSubtle : "transparent",
                }}
              >
                <Text
                  className={`text-body-sm ${isSelected || isToday ? "font-bold" : "font-medium"}`}
                  style={{ color: isSelected ? palette.white : isToday ? colors.brandStrong : colors.text }}
                >
                  {day.getDate()}
                </Text>
              </View>
              <View style={{ marginTop: 5, height: DOT_SIZE, flexDirection: "row", gap: 3 }}>
                {indicators?.items.map((item, index) => (
                  <View
                    key={index}
                    style={
                      item.kind === "task"
                        ? { height: DOT_SIZE, width: DOT_SIZE, borderRadius: DOT_SIZE, backgroundColor: toneColors[item.tone].color }
                        : { height: DOT_SIZE, width: DOT_SIZE, borderRadius: DOT_SIZE, borderWidth: 1.25, borderColor: colors.brand }
                    }
                  />
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>
    </GestureDetector>
  );
}
