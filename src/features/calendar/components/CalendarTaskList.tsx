import { useMemo } from "react";
import { Pressable, Text, View } from "react-native";

import { getTaskTone, isTaskOverdue } from "@/features/calendar/utils/calendarTasks";
import { AvatarStack } from "@/features/tasks/components/shared/AvatarStack";
import { PriorityFlag } from "@/features/tasks/components/shared/PriorityFlag";
import type { TaskResponse } from "@/features/tasks/types/task.types";
import { getPriorityLabel, getTaskDisplayProgress } from "@/features/tasks/utils/task.utils";
import { REAL_STATUS_LABELS, mapTaskResponseToEmployeeTask } from "@/features/tasks/utils/taskResponseAdapter";
import { Badge } from "@/shared/ui/Badge";
import { Icon } from "@/shared/ui/Icon";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { avatarSize, colors, getAndroidRipple, iconSize, pressFeedback } from "@/shared/ui/theme";

type CalendarTaskListProps = {
  tasks: TaskResponse[];
  onTaskPress?: (task: TaskResponse) => void;
};

type CalendarTaskCardProps = {
  response: TaskResponse;
  onPress?: (task: TaskResponse) => void;
};

function CalendarTaskCard({ response, onPress }: CalendarTaskCardProps) {
  const task = useMemo(() => mapTaskResponseToEmployeeTask(response), [response]);
  const overdue = isTaskOverdue(response);
  const tone = getTaskTone(response);
  const isClosed = task.status === "done" || task.status === "cancelled";
  const statusLabel = overdue ? "Overdue" : REAL_STATUS_LABELS[response.status];
  const progress = getTaskDisplayProgress(task);
  // Every task but cancelled ones shows its bar: to do at its real value (often 0%), done full.
  const isShowingProgress = task.status !== "cancelled";
  const shownProgress = task.status === "done" ? 100 : progress;
  const comments = task.commentCount ?? 0;
  const attachments = task.attachmentCount ?? 0;
  const hasCounts = comments > 0 || attachments > 0;
  const showFooterRow = isShowingProgress || hasCounts;

  return (
    <Pressable
      onPress={() => onPress?.(response)}
      android_ripple={getAndroidRipple()}
      accessibilityRole="button"
      accessibilityLabel={`Task: ${task.title}, ${statusLabel}, ${getPriorityLabel(task.priority)} priority${isShowingProgress ? `, ${shownProgress}% done` : ""}`}
      className={`overflow-hidden rounded-2xl bg-surface px-4 py-3.5 ${pressFeedback.showsPressedHighlight ? "active:bg-field" : ""}`}
      style={{ opacity: isClosed ? 0.7 : 1 }}
    >
      <View className="flex-row items-center justify-between gap-2">
        <Badge
          label={statusLabel}
          tone={tone}
          surfaceTone={!overdue && response.status === "TODO" ? "neutral" : undefined}
          hasDot
        />
        <PriorityFlag priority={task.priority} size={14} />
      </View>

      <View className="mt-2.5 flex-row items-center justify-between gap-3">
        <Text
          className={`min-w-0 flex-1 text-body-sm font-semibold ${isClosed ? "text-fg-faint line-through" : "text-fg"}`}
          numberOfLines={2}
        >
          {task.title}
        </Text>
        {!showFooterRow && task.assignees.length > 0 ? (
          <AvatarStack people={task.assignees} maxVisible={3} size={avatarSize.row} />
        ) : null}
      </View>

      {isShowingProgress ? (
        <View className="mt-3 flex-row items-center gap-2.5">
          <View className="flex-1">
            <ProgressBar value={shownProgress} tone={tone} height={8} accessibilityLabel="Task progress" />
          </View>
          <Text className="text-label font-medium text-fg-soft">{shownProgress}%</Text>
        </View>
      ) : null}

      {showFooterRow && (hasCounts || task.assignees.length > 0) ? (
        <View className="mt-2.5 flex-row items-center justify-between gap-2">
          <View className="flex-row items-center gap-3">
            {comments > 0 ? (
              <View className="flex-row items-center gap-1" accessible accessibilityLabel={`${comments} comments`}>
                <Icon name="chatbubble-outline" size={iconSize.inline} color={colors.textSubtle} />
                <Text className="text-label text-fg-soft">{comments}</Text>
              </View>
            ) : null}
            {attachments > 0 ? (
              <View className="flex-row items-center gap-1" accessible accessibilityLabel={`${attachments} files`}>
                <Icon name="attach" size={iconSize.inline} color={colors.textSubtle} />
                <Text className="text-label text-fg-soft">{attachments}</Text>
              </View>
            ) : null}
          </View>
          {task.assignees.length > 0 ? <AvatarStack people={task.assignees} maxVisible={3} size={avatarSize.row} /> : null}
        </View>
      ) : null}
    </Pressable>
  );
}

/** A day's due tasks: status and priority on top, title, progress, then people and activity. */
export function CalendarTaskList({ tasks, onTaskPress }: CalendarTaskListProps) {
  return (
    <View className="gap-2">
      {tasks.map((task) => (
        <CalendarTaskCard key={task.id} response={task} onPress={onTaskPress} />
      ))}
    </View>
  );
}
