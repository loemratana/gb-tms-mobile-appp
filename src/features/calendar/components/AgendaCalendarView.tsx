import { Text, View } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import { isSameDay } from "@/features/calendar/utils/calendarDates";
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

/** Day header above a day's full-width cards: squircle date badge, weekday/month label, and item counts. */
function AgendaDayHeader({
  date,
  isToday,
  meetingCount,
  taskCount,
}: {
  date: Date;
  isToday: boolean;
  meetingCount: number;
  taskCount: number;
}) {
  const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
  const monthDay = date.toLocaleDateString("en-US", { month: "long", day: "numeric" });

  return (
    <View className="mb-2.5 flex-row items-center justify-between gap-3">
      <View className="min-w-0 flex-1 flex-row items-center gap-3">
        <View className={`h-10 w-10 items-center justify-center rounded-xl ${isToday ? "bg-brand" : "bg-surface"}`}>
          <Text className={`text-headline font-bold ${isToday ? "text-white" : "text-fg"}`}>{date.getDate()}</Text>
        </View>
        <View className="min-w-0 flex-1">
          <Text
            className={`text-micro font-semibold uppercase tracking-wider ${
              isToday ? "text-brand-strong" : "text-fg-faint"
            }`}
            numberOfLines={1}
          >
            {isToday ? `Today · ${weekday}` : weekday}
          </Text>
          <Text className="text-body font-bold text-fg" numberOfLines={1}>
            {monthDay}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center gap-1.5">
        {meetingCount > 0 ? (
          <View className="rounded-full bg-brand-subtle px-2.5 py-1">
            <Text className="text-micro font-semibold text-brand-strong">
              {meetingCount} {meetingCount === 1 ? "meeting" : "meetings"}
            </Text>
          </View>
        ) : null}
        {taskCount > 0 ? (
          <View className="rounded-full bg-surface px-2.5 py-1">
            <Text className="text-micro font-semibold text-fg-sub">
              {taskCount} {taskCount === 1 ? "task" : "tasks"}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

/** The month in the header as a list: each busy day with its meetings (by time), then its due tasks. */
export function AgendaCalendarView({ monthDate, tasks, meetings, onTaskPress, onMeetingPress }: AgendaCalendarViewProps) {
  const entries = buildAgendaEntries(tasks, meetings, monthDate);
  const today = new Date();

  if (entries.length === 0) {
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

  return (
    <View className="gap-5">
      {entries.map((entry, index) => {
        if (entry.kind === "gap") {
          return (
            <View key={`gap-${index}`} className="flex-row items-center gap-3 py-0.5">
              <View className="h-px flex-1 bg-line" />
              <View className="rounded-full bg-surface px-3 py-1">
                <Text className="text-micro font-medium text-fg-faint">{entry.label}</Text>
              </View>
              <View className="h-px flex-1 bg-line" />
            </View>
          );
        }

        return (
          <View key={entry.date.toISOString()}>
            <AgendaDayHeader
              date={entry.date}
              isToday={isSameDay(entry.date, today)}
              meetingCount={entry.meetings.length}
              taskCount={entry.tasks.length}
            />
            <View className="gap-2">
              {entry.meetings.map((meeting) => (
                <CalendarMeetingCard key={meeting.id} meeting={meeting} onPress={onMeetingPress} />
              ))}
              {entry.tasks.length > 0 ? <CalendarTaskList tasks={entry.tasks} onTaskPress={onTaskPress} /> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
