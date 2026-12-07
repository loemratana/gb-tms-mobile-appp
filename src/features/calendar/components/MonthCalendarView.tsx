import { memo, useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { Calendar, type DateData } from "react-native-calendars";

import { selectionFeedback } from "@/shared/lib/haptics";
import { Icon } from "@/shared/ui/Icon";
import { parseDateKey, toDateKey } from "@/features/calendar/utils/calendarDates";
import { getDayStatusTone, getMeetingsForDate, getTasksForDate } from "@/features/calendar/utils/calendarTasks";
import type { BookingResponse } from "@/features/meetings/types/meeting.types";
import type { TaskResponse } from "@/features/tasks/types/task.types";
import { APP_FONT_FAMILY, colors, palette, toneColors, type Tone } from "@/shared/ui/theme";

import { CalendarMeetingCard } from "./CalendarMeetingCard";
import { CalendarTaskList } from "./CalendarTaskList";

/** react-native-calendars doesn't export its marking type, so this covers just the shape used here. */
type DayMarking = {
  /** The most urgent status among the day's tasks; drawn as a status dot under the date. */
  statusTone?: Tone;
  taskCount?: number;
  /** Meetings that day, drawn as a hollow brand ring so they never read as a task status. */
  meetingCount?: number;
  selected?: boolean;
};

type DayCellProps = {
  date?: DateData;
  state?: "selected" | "disabled" | "inactive" | "today" | "";
  marking?: DayMarking;
  onPress?: (date?: DateData) => void;
};

/**
 * One day in the month grid: a crisp squircle day tile (solid brand fill when selected, soft tint
 * for today) with quiet indicators underneath for tasks (by status) and meetings (hollow ring).
 */
const DayCell = memo(function DayCell({ date, state, marking, onPress }: DayCellProps) {
  if (!date) return <View className="h-[46px] w-11" />;

  const isSelected = Boolean(marking?.selected);
  const isToday = state === "today";
  const isOutsideMonth = state === "disabled" || state === "inactive";
  const statusTone = marking?.statusTone;
  const taskCount = marking?.taskCount ?? 0;
  const meetingCount = marking?.meetingCount ?? 0;
  const hasEvents = Boolean(statusTone) || meetingCount > 0;
  const itemSummary = [
    statusTone ? `${taskCount} task${taskCount === 1 ? "" : "s"}, ${DAY_STATUS_LABEL[statusTone]}` : "",
    meetingCount ? `${meetingCount} meeting${meetingCount === 1 ? "" : "s"}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  const tone = statusTone ? toneColors[statusTone] : null;
  const tileBackground = isSelected ? colors.brand : isToday ? colors.brandSubtle : "transparent";
  const textColor = isSelected ? palette.white : isToday ? colors.brandStrong : colors.text;

  return (
    <Pressable
      onPress={() => onPress?.(date)}
      accessibilityRole="button"
      accessibilityLabel={`${parseDateKey(date.dateString).toDateString()}${itemSummary ? `, ${itemSummary}` : ""}`}
      accessibilityState={{ selected: isSelected }}
      className="h-[46px] w-11 items-center justify-center"
      style={{ opacity: isOutsideMonth ? 0.3 : 1 }}
    >
      <View
        className="h-[34px] w-[34px] items-center justify-center rounded-xl"
        style={{
          backgroundColor: tileBackground,
          borderWidth: !isSelected && isToday ? 1 : 0,
          borderColor: colors.brandBorder,
        }}
      >
        <Text
          className={`text-body-sm ${isSelected || isToday ? "font-bold" : hasEvents ? "font-semibold" : "font-medium"}`}
          style={{ color: textColor }}
        >
          {date.day}
        </Text>
      </View>

      <View className="mt-1 h-1.5 flex-row items-center justify-center gap-1">
        {tone ? <View className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tone.color }} /> : null}
        {meetingCount > 0 ? (
          <View className="h-1.5 w-1.5 rounded-full border-[1.5px]" style={{ borderColor: colors.brand }} />
        ) : null}
      </View>
    </Pressable>
  );
});

/** What each day colour means, for screen readers and the legend. */
const DAY_STATUS_LABEL: Record<Tone, string> = {
  error: "overdue",
  warning: "to do",
  info: "in progress",
  violet: "in review",
  success: "done",
  neutral: "cancelled",
  faint: "",
};

/** Legend under the grid, in the order a day's colour is chosen. */
const LEGEND_TONES: { tone: Tone; label: string }[] = [
  { tone: "error", label: "Overdue" },
  { tone: "warning", label: "To do" },
  { tone: "info", label: "In progress" },
  { tone: "violet", label: "Review" },
  { tone: "success", label: "Done" },
];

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
  const todayKey = toDateKey(new Date());
  const isTodaySelected = selectedKey === todayKey;

  const markedDates = useMemo(() => {
    const tasksByDay = new Map<string, TaskResponse[]>();
    for (const task of tasks) {
      if (!task.dueDate) continue;
      tasksByDay.set(task.dueDate, [...(tasksByDay.get(task.dueDate) ?? []), task]);
    }

    const marks: Record<string, DayMarking> = {};
    for (const [day, dayTasks] of tasksByDay) {
      marks[day] = { statusTone: getDayStatusTone(dayTasks) ?? undefined, taskCount: dayTasks.length };
    }
    for (const meeting of meetings) {
      const entry = marks[meeting.date] ?? {};
      entry.meetingCount = (entry.meetingCount ?? 0) + 1;
      marks[meeting.date] = entry;
    }
    marks[selectedKey] = { ...(marks[selectedKey] ?? {}), selected: true };
    return marks;
  }, [tasks, meetings, selectedKey]);

  const selectedDayTasks = useMemo(() => getTasksForDate(tasks, selectedKey), [tasks, selectedKey]);
  const selectedDayMeetings = useMemo(() => getMeetingsForDate(meetings, selectedKey), [meetings, selectedKey]);
  const hasNothing = selectedDayTasks.length === 0 && selectedDayMeetings.length === 0;

  const selectedWeekday = selectedDate.toLocaleDateString("en-US", { weekday: "long" });
  const selectedMonthDay = selectedDate.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });

  return (
    <View>
      <View className="overflow-hidden rounded-2xl bg-surface">
        <View className="px-2 pb-3 pt-2">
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
              weekVerticalMargin: 2,
            }}
          />
        </View>

        <View className="flex-row flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 border-t border-line-soft bg-field px-3.5 py-2.5">
          {LEGEND_TONES.map((item) => (
            <View key={item.tone} className="flex-row items-center gap-1.5">
              <View
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: toneColors[item.tone].color }}
              />
              <Text className="text-micro font-medium text-fg-soft">{item.label}</Text>
            </View>
          ))}
          <View className="flex-row items-center gap-1.5">
            <View className="h-2 w-2 rounded-full border-[1.5px]" style={{ borderColor: colors.brand }} />
            <Text className="text-micro font-medium text-fg-soft">Meeting</Text>
          </View>
        </View>
      </View>

      <View className="mt-5">
        <View className="mb-3 flex-row items-end justify-between gap-3">
          <View className="min-w-0 flex-1">
            <Text
              className={`text-micro font-semibold uppercase tracking-wider ${
                isTodaySelected ? "text-brand-strong" : "text-fg-faint"
              }`}
            >
              {isTodaySelected ? `Today · ${selectedWeekday}` : selectedWeekday}
            </Text>
            <Text className="mt-0.5 text-title font-bold text-fg" accessibilityRole="header">
              {selectedMonthDay}
            </Text>
          </View>

          {!hasNothing ? (
            <View className="flex-row items-center gap-1.5">
              {selectedDayMeetings.length > 0 ? (
                <View className="rounded-full bg-brand-subtle px-2.5 py-1">
                  <Text className="text-micro font-semibold text-brand-strong">
                    {selectedDayMeetings.length}{" "}
                    {selectedDayMeetings.length === 1 ? "meeting" : "meetings"}
                  </Text>
                </View>
              ) : null}
              {selectedDayTasks.length > 0 ? (
                <View className="rounded-full bg-surface px-2.5 py-1">
                  <Text className="text-micro font-semibold text-fg-sub">
                    {selectedDayTasks.length} {selectedDayTasks.length === 1 ? "task" : "tasks"}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>

        {hasNothing ? (
          <View className="items-center rounded-2xl bg-surface px-5 py-6">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-subtle">
              <Icon name="calendar-clear-outline" size={20} color={colors.textSubtle} />
            </View>
            <Text className="mt-2.5 text-body-sm font-semibold text-fg">Nothing scheduled</Text>
            <Text className="mt-0.5 text-center text-caption text-fg-soft">
              No meetings or tasks due on this day
            </Text>
          </View>
        ) : (
          <View className="gap-4">
            {selectedDayMeetings.length > 0 ? (
              <View className="gap-2">
                <Text className="px-0.5 text-micro font-semibold uppercase tracking-wider text-fg-faint">
                  Meetings
                </Text>
                {selectedDayMeetings.map((meeting) => (
                  <CalendarMeetingCard key={meeting.id} meeting={meeting} onPress={onMeetingPress} />
                ))}
              </View>
            ) : null}

            {selectedDayTasks.length > 0 ? (
              <View className="gap-2">
                <Text className="px-0.5 text-micro font-semibold uppercase tracking-wider text-fg-faint">
                  Tasks due
                </Text>
                <CalendarTaskList tasks={selectedDayTasks} onTaskPress={onTaskPress} />
              </View>
            ) : null}
          </View>
        )}
      </View>
    </View>
  );
}
