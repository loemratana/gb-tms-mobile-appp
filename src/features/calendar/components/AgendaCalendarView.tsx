import { Text, View } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import { formatWeekDividerLabel, isSameDay } from "@/features/calendar/utils/calendarDates";
import { buildAgendaEntries } from "@/features/calendar/utils/calendarTasks";
import type { BookingResponse } from "@/features/meetings/types/meeting.types";
import type { TaskResponse } from "@/features/tasks/types/task.types";
import { colors } from "@/shared/ui/theme";

import { CalendarMeetingCard } from "./CalendarMeetingCard";
import { CalendarTaskList } from "./CalendarTaskList";

type AgendaCalendarViewProps = {
  monthDate: Date;
  tasks: TaskResponse[];
  meetings: BookingResponse[];
  onTaskPress?: (task: TaskResponse) => void;
  onMeetingPress?: (meeting: BookingResponse) => void;
};

/** Left-rail date column for one day in the timeline: short weekday, day tile, and vertical spine. */
function DayDateRail({
  date,
  isToday,
  hasMultipleItems,
}: {
  date: Date;
  isToday: boolean;
  hasMultipleItems: boolean;
}) {
  const weekdayShort = date.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();

  return (
    <View className="w-12 items-center pt-0.5">
      <Text
        className={`text-micro font-bold tracking-wider ${isToday ? "text-brand-strong" : "text-fg-faint"}`}
        numberOfLines={1}
      >
        {weekdayShort}
      </Text>
      <View
        className={`mt-1 h-10 w-10 items-center justify-center rounded-2xl border ${
          isToday ? "border-brand bg-brand" : "border-transparent bg-surface"
        }`}
      >
        <Text className={`text-headline font-bold ${isToday ? "text-white" : "text-fg"}`}>{date.getDate()}</Text>
      </View>
      {hasMultipleItems ? <View className="mt-2 w-[1.5px] flex-1 rounded-full bg-line-soft" /> : null}
    </View>
  );
}

/** Quiet section rule shown when crossing into a new week. */
function WeekSectionDivider({ label }: { label: string }) {
  return (
    <View className="flex-row items-center gap-2.5 pt-1">
      <Text className="text-micro font-semibold uppercase tracking-wider text-fg-faint">{label}</Text>
      <View className="h-px flex-1 bg-line-soft" />
    </View>
  );
}

/** The month in the header as a timeline list: date rail on the left, meetings and due tasks on the right. */
export function AgendaCalendarView({ monthDate, tasks, meetings, onTaskPress, onMeetingPress }: AgendaCalendarViewProps) {
  const dayEntries = buildAgendaEntries(tasks, meetings, monthDate).filter(
    (entry): entry is Extract<typeof entry, { kind: "day" }> => entry.kind === "day",
  );
  const today = new Date();

  if (dayEntries.length === 0) {
    return (
      <View className="items-center rounded-2xl bg-surface px-6 py-8">
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-subtle">
          <Icon name="calendar-clear-outline" size={22} color={colors.textSubtle} />
        </View>
        <Text className="mt-3 text-body font-semibold text-fg">Nothing this month</Text>
        <Text className="mt-1 text-center text-caption text-fg-soft">
          Meetings and tasks with a due date show up here.
        </Text>
      </View>
    );
  }

  let previousWeekLabel: string | null = null;

  return (
    <View className="gap-4">
      {dayEntries.map((entry) => {
        const weekLabel = formatWeekDividerLabel(entry.date);
        const showWeekHeader = previousWeekLabel !== null && weekLabel !== previousWeekLabel;
        previousWeekLabel = weekLabel;

        const isToday = isSameDay(entry.date, today);
        const totalItems = entry.meetings.length + entry.tasks.length;
        const summaryParts = [
          entry.meetings.length > 0
            ? `${entry.meetings.length} ${entry.meetings.length === 1 ? "meeting" : "meetings"}`
            : null,
          entry.tasks.length > 0 ? `${entry.tasks.length} ${entry.tasks.length === 1 ? "task" : "tasks"}` : null,
        ].filter(Boolean);

        return (
          <View key={entry.date.toISOString()} className="gap-3">
            {showWeekHeader ? <WeekSectionDivider label={weekLabel} /> : null}

            <View className="flex-row items-stretch gap-3">
              <DayDateRail date={entry.date} isToday={isToday} hasMultipleItems={totalItems > 1} />

              <View className="min-w-0 flex-1 gap-2">
                {isToday || totalItems > 1 ? (
                  <View className="flex-row items-center gap-2 px-0.5">
                    {isToday ? (
                      <View className="rounded-md bg-brand-subtle px-2 py-0.5">
                        <Text className="text-micro font-bold uppercase tracking-wider text-brand-strong">Today</Text>
                      </View>
                    ) : null}
                    {summaryParts.length > 0 ? (
                      <Text className="text-label font-medium text-fg-faint">{summaryParts.join(" · ")}</Text>
                    ) : null}
                  </View>
                ) : null}

                {entry.meetings.map((meeting) => (
                  <CalendarMeetingCard key={meeting.id} meeting={meeting} onPress={onMeetingPress} />
                ))}
                {entry.tasks.length > 0 ? <CalendarTaskList tasks={entry.tasks} onTaskPress={onTaskPress} /> : null}
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}
