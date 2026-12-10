import { memo, useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { Calendar, type DateData } from "react-native-calendars";

import { selectionFeedback } from "@/shared/lib/haptics";
import { Icon } from "@/shared/ui/Icon";
import { parseDateKey, toDateKey } from "@/features/calendar/utils/calendarDates";
import {
  getDayIndicators,
  getMeetingsForDate,
  getTasksForDate,
  type DayIndicators,
} from "@/features/calendar/utils/calendarTasks";
import type { BookingResponse } from "@/features/meetings/types/meeting.types";
import type { TaskResponse } from "@/features/tasks/types/task.types";
import { APP_FONT_FAMILY, colors, palette, toneColors } from "@/shared/ui/theme";

import { CalendarDayHeading } from "./CalendarDayHeading";
import { CalendarItemList } from "./CalendarItemList";

/** react-native-calendars doesn't export its marking type, so this covers just the shape used here. */
type DayMarking = {
  indicators?: DayIndicators;
  taskCount?: number;
  meetingCount?: number;
  selected?: boolean;
};

type DayCellProps = {
  date?: DateData;
  state?: "selected" | "disabled" | "inactive" | "today" | "";
  marking?: DayMarking;
  onPress?: (date?: DateData) => void;
};

const CELL_HEIGHT = 42;
const DOT_SIZE = 4;

/**
 * One day in the month grid: the date in a rounded tile (solid brand when selected, soft tint for
 * today) and up to three small dots underneath, one per task (status colour) or meeting (brand ring).
 */
const DayCell = memo(function DayCell({ date, state, marking, onPress }: DayCellProps) {
  if (!date) return <View style={{ height: CELL_HEIGHT }} />;

  const isSelected = Boolean(marking?.selected);
  const isToday = state === "today";
  const isOutsideMonth = state === "disabled" || state === "inactive";
  const indicators = marking?.indicators;
  const hasItems = (indicators?.total ?? 0) > 0;
  const taskCount = marking?.taskCount ?? 0;
  const meetingCount = marking?.meetingCount ?? 0;
  const itemSummary = [
    taskCount ? `${taskCount} task${taskCount === 1 ? "" : "s"} due` : "",
    meetingCount ? `${meetingCount} meeting${meetingCount === 1 ? "" : "s"}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  const tileBackground = isSelected ? colors.brand : isToday ? colors.brandSubtle : "transparent";
  const numberColor = isSelected ? palette.white : isToday ? colors.brandStrong : colors.text;

  return (
    <Pressable
      onPress={() => onPress?.(date)}
      accessibilityRole="button"
      accessibilityLabel={`${parseDateKey(date.dateString).toDateString()}${itemSummary ? `, ${itemSummary}` : ""}`}
      accessibilityState={{ selected: isSelected }}
      style={{ height: CELL_HEIGHT, width: 44, alignItems: "center", opacity: isOutsideMonth ? 0.3 : 1 }}
    >
      <View
        style={{
          height: 32,
          width: 32,
          borderRadius: 10,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: tileBackground,
        }}
      >
        <Text
          className={`text-body-sm ${isSelected || isToday ? "font-bold" : hasItems ? "font-semibold" : "font-medium"}`}
          style={{ color: numberColor }}
        >
          {date.day}
        </Text>
      </View>

      <View style={{ marginTop: 3, height: DOT_SIZE, flexDirection: "row", gap: 3 }}>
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
});


type MonthCalendarViewProps = {
  monthDate: Date;
  selectedDate: Date;
  tasks: TaskResponse[];
  meetings: BookingResponse[];
  onSelectDate: (date: Date) => void;
  onMonthChange?: (date: Date) => void;
  onTaskPress?: (task: TaskResponse) => void;
  onMeetingPress?: (meeting: BookingResponse) => void;
};

/** A compact month grid with status dots, and the selected day's meetings and due tasks underneath. */
export function MonthCalendarView({
  monthDate,
  selectedDate,
  tasks,
  meetings,
  onSelectDate,
  onMonthChange,
  onTaskPress,
  onMeetingPress,
}: MonthCalendarViewProps) {
  const currentMonth = toDateKey(new Date(monthDate.getFullYear(), monthDate.getMonth(), 1));
  const selectedKey = toDateKey(selectedDate);
  const isTodaySelected = selectedKey === toDateKey(new Date());

  const markedDates = useMemo(() => {
    const tasksByDay = new Map<string, TaskResponse[]>();
    for (const task of tasks) {
      if (!task.dueDate) continue;
      tasksByDay.set(task.dueDate, [...(tasksByDay.get(task.dueDate) ?? []), task]);
    }
    const meetingsByDay = new Map<string, number>();
    for (const meeting of meetings) meetingsByDay.set(meeting.date, (meetingsByDay.get(meeting.date) ?? 0) + 1);

    const marks: Record<string, DayMarking> = {};
    for (const day of new Set([...tasksByDay.keys(), ...meetingsByDay.keys()])) {
      const dayTasks = tasksByDay.get(day) ?? [];
      const meetingCount = meetingsByDay.get(day) ?? 0;
      marks[day] = { indicators: getDayIndicators(dayTasks, meetingCount), taskCount: dayTasks.length, meetingCount };
    }
    marks[selectedKey] = { ...(marks[selectedKey] ?? {}), selected: true };
    return marks;
  }, [tasks, meetings, selectedKey]);

  const selectedDayTasks = useMemo(() => getTasksForDate(tasks, selectedKey), [tasks, selectedKey]);
  const selectedDayMeetings = useMemo(() => getMeetingsForDate(meetings, selectedKey), [meetings, selectedKey]);
  const hasNothing = selectedDayTasks.length === 0 && selectedDayMeetings.length === 0;

  return (
    <View>
      <View className="overflow-hidden rounded-2xl bg-surface px-1 pb-2 pt-1">
        <Calendar
          key={currentMonth}
          current={currentMonth}
          onDayPress={(day: DateData) => {
            selectionFeedback();
            onSelectDate(parseDateKey(day.dateString));
          }}
          onMonthChange={(month: DateData) => {
            onMonthChange?.(new Date(month.year, month.month - 1, 1));
          }}
          markedDates={markedDates}
          dayComponent={DayCell}
          enableSwipeMonths
          hideArrows
          renderHeader={() => null}
          firstDay={1}
          theme={{
            backgroundColor: colors.surface,
            calendarBackground: colors.surface,
            textSectionTitleColor: colors.textSubtle,
            textDayHeaderFontFamily: APP_FONT_FAMILY,
            textDayHeaderFontWeight: "600",
            textDayHeaderFontSize: 11,
            textMonthFontSize: 1,
            weekVerticalMargin: 0,
          }}
        />
      </View>

      <View className="mt-5">
        <CalendarDayHeading
          date={selectedDate}
          isToday={isTodaySelected}
        />

        {hasNothing ? (
          <View className="flex-row items-center gap-3 rounded-2xl bg-surface px-4 py-3.5">
            <Icon name="calendar-clear-outline" size={18} color={colors.textSubtle} />
            <Text className="flex-1 text-caption text-fg-soft">Nothing scheduled</Text>
          </View>
        ) : (
          <CalendarItemList
            meetings={selectedDayMeetings}
            tasks={selectedDayTasks}
            onTaskPress={onTaskPress}
            onMeetingPress={onMeetingPress}
          />
        )}
      </View>
    </View>
  );
}
