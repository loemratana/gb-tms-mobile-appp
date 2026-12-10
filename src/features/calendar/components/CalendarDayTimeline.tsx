import type { ReactNode } from "react";
import { Text, View } from "react-native";

import type { BookingResponse } from "@/features/meetings/types/meeting.types";
import type { TaskResponse } from "@/features/tasks/types/task.types";

import { CalendarMeetingRow } from "./CalendarMeetingRow";
import { CalendarTaskRow } from "./CalendarTaskRow";

const LABEL_WIDTH = 56;
/** Centre of a row's 22px icon: label column + the row's 16px padding + half the icon. */
const LINE_LEFT = LABEL_WIDTH + 16 + 11 - 0.75;

type TimelineRowProps = {
  label: string;
  isFirst: boolean;
  isLast: boolean;
  children: ReactNode;
};

/** A time (or "Due") on the left, then the row; the line joins this row's icon to its neighbours'. */
function TimelineRow({ label, isFirst, isLast, children }: TimelineRowProps) {
  return (
    <View className="flex-row">
      {!(isFirst && isLast) ? (
        <View
          className="absolute w-[1.5px] bg-line"
          style={{ left: LINE_LEFT, top: isFirst ? "50%" : 0, bottom: isLast ? "50%" : 0 }}
        />
      ) : null}
      <View className="justify-center pl-4" style={{ width: LABEL_WIDTH }}>
        <Text className="text-label font-semibold text-fg-soft" numberOfLines={1}>
          {label}
        </Text>
      </View>
      <View className="min-w-0 flex-1">{children}</View>
    </View>
  );
}

type CalendarDayTimelineProps = {
  meetings: BookingResponse[];
  tasks: TaskResponse[];
  onTaskPress?: (task: TaskResponse) => void;
  onMeetingPress?: (meeting: BookingResponse) => void;
};

/** One day as a timeline in a single white card: meetings by start time, then the tasks due that day. */
export function CalendarDayTimeline({ meetings, tasks, onTaskPress, onMeetingPress }: CalendarDayTimelineProps) {
  const total = meetings.length + tasks.length;

  return (
    <View className="overflow-hidden rounded-2xl bg-surface py-1">
      {meetings.map((meeting, index) => (
        <TimelineRow key={`m-${meeting.id}`} label={meeting.startTime.slice(0, 5)} isFirst={index === 0} isLast={index === total - 1}>
          <CalendarMeetingRow meeting={meeting} onPress={onMeetingPress} showsTime={false} />
        </TimelineRow>
      ))}
      {tasks.map((task, index) => {
        const position = meetings.length + index;
        return (
          <TimelineRow key={`t-${task.id}`} label={index === 0 ? "Due" : ""} isFirst={position === 0} isLast={position === total - 1}>
            <CalendarTaskRow response={task} onPress={onTaskPress} />
          </TimelineRow>
        );
      })}
    </View>
  );
}
