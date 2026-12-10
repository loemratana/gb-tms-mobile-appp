import { useMemo } from "react";
import { Text, View } from "react-native";

import { getWeekDays, isSameDay, toDateKey } from "@/features/calendar/utils/calendarDates";
import {
  getDayIndicators,
  getMeetingsForDate,
  getTasksForDate,
  type DayIndicators,
} from "@/features/calendar/utils/calendarTasks";
import type { BookingResponse } from "@/features/meetings/types/meeting.types";
import type { TaskResponse } from "@/features/tasks/types/task.types";
import { Icon } from "@/shared/ui/Icon";
import { colors } from "@/shared/ui/theme";

import { CalendarDayHeading } from "./CalendarDayHeading";
import { CalendarDayTimeline } from "./CalendarDayTimeline";
import { CalendarWeekStrip } from "./CalendarWeekStrip";

type WeekCalendarViewProps = {
  selectedDate: Date;
  tasks: TaskResponse[];
  meetings: BookingResponse[];
  onSelectDate: (date: Date) => void;
  onWeekStep: (step: -1 | 1) => void;
  onTaskPress?: (task: TaskResponse) => void;
  onMeetingPress?: (meeting: BookingResponse) => void;
};

/** The Timeline tab: a week strip with status dots, and the selected day as a timeline. */
export function WeekCalendarView({
  selectedDate,
  tasks,
  meetings,
  onSelectDate,
  onWeekStep,
  onTaskPress,
  onMeetingPress,
}: WeekCalendarViewProps) {
  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate]);
  const selectedKey = toDateKey(selectedDate);

  const indicatorsByDay = useMemo(() => {
    const byDay = new Map<string, DayIndicators>();
    for (const day of weekDays) {
      const key = toDateKey(day);
      const dayIndicators = getDayIndicators(getTasksForDate(tasks, key), getMeetingsForDate(meetings, key).length);
      if (dayIndicators.total > 0) byDay.set(key, dayIndicators);
    }
    return byDay;
  }, [weekDays, tasks, meetings]);

  const dayTasks = useMemo(() => getTasksForDate(tasks, selectedKey), [tasks, selectedKey]);
  const dayMeetings = useMemo(() => getMeetingsForDate(meetings, selectedKey), [meetings, selectedKey]);
  const hasNothing = dayTasks.length === 0 && dayMeetings.length === 0;

  return (
    <View>
      <CalendarWeekStrip
        weekDays={weekDays}
        selectedDate={selectedDate}
        indicatorsByDay={indicatorsByDay}
        onSelectDate={onSelectDate}
        onPreviousWeek={() => onWeekStep(-1)}
        onNextWeek={() => onWeekStep(1)}
      />

      <View className="mt-5">
        <CalendarDayHeading date={selectedDate} isToday={isSameDay(selectedDate, new Date())} />
        {hasNothing ? (
          <View className="flex-row items-center gap-2.5 rounded-2xl bg-surface px-4 py-3.5">
            <Icon name="calendar-clear-outline" size={18} color={colors.textSubtle} />
            <Text className="text-caption text-fg-soft">Nothing scheduled</Text>
          </View>
        ) : (
          <CalendarDayTimeline
            meetings={dayMeetings}
            tasks={dayTasks}
            onTaskPress={onTaskPress}
            onMeetingPress={onMeetingPress}
          />
        )}
      </View>
    </View>
  );
}
