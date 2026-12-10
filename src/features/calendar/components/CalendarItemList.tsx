import { Fragment, useMemo, type ReactNode } from "react";
import { Text, View } from "react-native";

import { groupCalendarTasks } from "@/features/calendar/utils/calendarTasks";
import type { BookingResponse } from "@/features/meetings/types/meeting.types";
import type { TaskResponse } from "@/features/tasks/types/task.types";
import { colors, toneColors } from "@/shared/ui/theme";

import { CalendarMeetingRow } from "./CalendarMeetingRow";
import { CalendarTaskRow } from "./CalendarTaskRow";

type CalendarItemListProps = {
  meetings: BookingResponse[];
  tasks: TaskResponse[];
  onTaskPress?: (task: TaskResponse) => void;
  onMeetingPress?: (meeting: BookingResponse) => void;
};

function GroupSection({ label, count, color, children }: { label: string; count: number; color: string; children: ReactNode }) {
  return (
    <View>
      <View className="mb-1.5 flex-row items-center gap-1.5 px-1" accessibilityRole="header">
        <View className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
        <Text className="text-label font-semibold uppercase tracking-wide text-fg-soft">{label}</Text>
        <Text className="text-label text-fg-faint">{count}</Text>
      </View>
      <View className="overflow-hidden rounded-2xl bg-surface">{children}</View>
    </View>
  );
}

function Divider() {
  return <View className="ml-[50px] h-px bg-line-soft" />;
}

/**
 * One day's tasks under status headings (Overdue first, Done last), each a white group of rows with
 * progress rings, then the day's meetings by time.
 */
export function CalendarItemList({ meetings, tasks, onTaskPress, onMeetingPress }: CalendarItemListProps) {
  const groups = useMemo(() => groupCalendarTasks(tasks), [tasks]);

  return (
    <View className="gap-4">
      {groups.map((group) => (
        <GroupSection key={group.key} label={group.label} count={group.tasks.length} color={toneColors[group.tone].color}>
          {group.tasks.map((task, index) => (
            <Fragment key={task.id}>
              {index > 0 ? <Divider /> : null}
              <CalendarTaskRow response={task} onPress={onTaskPress} isGrouped tone={group.tone} />
            </Fragment>
          ))}
        </GroupSection>
      ))}

      {meetings.length > 0 ? (
        <GroupSection label="Meetings" count={meetings.length} color={colors.brand}>
          {meetings.map((meeting, index) => (
            <Fragment key={meeting.id}>
              {index > 0 ? <Divider /> : null}
              <CalendarMeetingRow meeting={meeting} onPress={onMeetingPress} />
            </Fragment>
          ))}
        </GroupSection>
      ) : null}
    </View>
  );
}
