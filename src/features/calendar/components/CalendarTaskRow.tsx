import { useMemo } from "react";
import { Pressable, Text, View } from "react-native";

import { getTaskTone, isTaskOverdue } from "@/features/calendar/utils/calendarTasks";
import { AvatarStack } from "@/features/tasks/components/shared/AvatarStack";
import { PriorityFlag } from "@/features/tasks/components/shared/PriorityFlag";
import type { TaskResponse } from "@/features/tasks/types/task.types";
import { getPriorityLabel, getTaskDisplayProgress } from "@/features/tasks/utils/task.utils";
import { REAL_STATUS_LABELS, mapTaskResponseToEmployeeTask } from "@/features/tasks/utils/taskResponseAdapter";
import { Icon } from "@/shared/ui/Icon";
import { avatarSize, colors, getAndroidRipple, palette, pressFeedback, toneColors, type Tone } from "@/shared/ui/theme";

import { TaskProgressRing } from "./TaskProgressRing";

type CalendarTaskRowProps = {
  response: TaskResponse;
  onPress?: (task: TaskResponse) => void;
  /**
   * Under a status heading (Month tab): the heading already names the status, so the row shows a
   * progress ring and "60% done · High" instead.
   */
  isGrouped?: boolean;
  /** The heading's colour, so every ring in a group matches it. */
  tone?: Tone;
};

/**
 * A due task as a checklist row: a status circle (ring in the status colour, filled with a tick when
 * done), the title over one line of status · progress · priority, and the assignees on the right.
 */
export function CalendarTaskRow({ response, onPress, isGrouped = false, tone: groupTone }: CalendarTaskRowProps) {
  const task = useMemo(() => mapTaskResponseToEmployeeTask(response), [response]);
  const isOverdue = isTaskOverdue(response);
  const tone = toneColors[groupTone ?? getTaskTone(response)];
  const isDone = task.status === "done";
  const isClosed = isDone || task.status === "cancelled";
  const statusLabel = isOverdue ? "Overdue" : REAL_STATUS_LABELS[response.status];
  const progress = isDone ? 100 : getTaskDisplayProgress(task);
  const isShowingProgress = !isClosed;
  const isHighPriority = task.priority === "high" || task.priority === "urgent";

  return (
    <Pressable
      onPress={() => onPress?.(response)}
      android_ripple={getAndroidRipple()}
      accessibilityRole="button"
      accessibilityLabel={`Task: ${task.title}, ${statusLabel}, ${getPriorityLabel(task.priority)} priority${isShowingProgress ? `, ${progress}% done` : ""}`}
      className={`flex-row items-center gap-3 px-4 py-3 ${pressFeedback.showsPressedHighlight ? "active:bg-field" : ""}`}
    >
      {isGrouped ? (
        <TaskProgressRing progress={progress} color={tone.color} isDone={isDone} isMuted={task.status === "cancelled"} />
      ) : (
        <View
          className="h-[22px] w-[22px] items-center justify-center rounded-full"
          style={isDone ? { backgroundColor: tone.color } : { borderWidth: 2, borderColor: tone.color, backgroundColor: colors.surface }}
        >
          {isDone ? <Icon name="checkmark" size={13} color={palette.white} /> : null}
        </View>
      )}

      <View className="min-w-0 flex-1">
        <Text
          className={`text-body-sm font-medium ${isClosed ? "text-fg-faint line-through" : "text-fg"}`}
          numberOfLines={1}
        >
          {task.title}
        </Text>
        {isGrouped ? (
          isShowingProgress ? (
            <View className="mt-0.5 flex-row items-center gap-1.5">
              <Text className="text-label text-fg-soft" numberOfLines={1}>
                {progress}% done
              </Text>
              {isHighPriority ? (
                <>
                  <Text className="text-label text-fg-faint">·</Text>
                  <PriorityFlag priority={task.priority} size={12} />
                  <Text
                    className="text-label font-semibold"
                    style={{ color: task.priority === "urgent" ? toneColors.error.fg : toneColors.warning.fg }}
                  >
                    {getPriorityLabel(task.priority)}
                  </Text>
                </>
              ) : null}
            </View>
          ) : null
        ) : (
        <View className="mt-0.5 flex-row items-center gap-1.5">
          <Text className="text-label text-fg-soft" numberOfLines={1}>
            <Text className="font-semibold" style={{ color: tone.fg }}>
              {statusLabel}
            </Text>
            {isShowingProgress ? ` · ${progress}%` : ""}
          </Text>
          <PriorityFlag priority={task.priority} size={12} />
        </View>
        )}
      </View>

      {task.assignees.length > 0 ? <AvatarStack people={task.assignees} maxVisible={2} size={avatarSize.row} /> : null}
    </Pressable>
  );
}
