import { memo } from "react";
import { Pressable, Text, View } from "react-native";

import { AvatarStack } from "@/features/tasks/components/shared/AvatarStack";
import { PriorityFlag } from "@/features/tasks/components/shared/PriorityFlag";
import { StatusGlyph } from "@/features/tasks/components/shared/StatusGlyph";
import type { Task, TaskSubtaskSummary } from "@/features/tasks/types/taskView.types";
import {
  formatDate,
  formatShortDate,
  getPriorityLabel,
  getStatusLabel,
  getTaskDisplayProgress,
  getTaskProgressTone,
  isTaskOverdue,
} from "@/features/tasks/utils/task.utils";
import { Button } from "@/shared/ui/Button";
import { Icon } from "@/shared/ui/Icon";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { avatarSize, colors, getAndroidRipple, iconSize, layout, pressFeedback } from "@/shared/ui/theme";

type TaskRowProps = {
  task: Task;
  /** Current user's id: the "Accept & start" action is offered only on their own new tasks. */
  currentUserId?: string;
  /** A manager's list passes the subtasks it already loaded, shown as "2/5 subtasks". */
  subtasks?: TaskSubtaskSummary[];
  onPress?: (task: Task) => void;
  /** Confirms a newly assigned task, moving it into progress. */
  onConfirm?: (task: Task) => void;
  confirming?: boolean;
};

/**
 * One task in a list: status circle, title, one quiet line of details, a flag for High/Urgent and
 * who's on it. Rows sit edge to edge on a white surface with hairlines between them (see
 * TaskRowSeparator), so a long list reads like a list rather than a stack of cards.
 */
export const TaskRow = memo(function TaskRow({
  task,
  currentUserId,
  subtasks,
  onPress,
  onConfirm,
  confirming = false,
}: TaskRowProps) {
  const isOverdue = isTaskOverdue(task);
  const isClosed = task.status === "done" || task.status === "cancelled";
  const assignees = task.assignees ?? [];
  const isAssignedToMe = Boolean(currentUserId) && assignees.some((person) => person.id === currentUserId);
  const canConfirm = Boolean(onConfirm) && isAssignedToMe && task.status === "todo";
  const progress = getTaskDisplayProgress(task);
  const completedSubtasks = subtasks?.filter((subtask) => subtask.status === "done").length ?? 0;
  const comments = task.commentCount ?? 0;
  const attachments = task.attachmentCount ?? 0;

  // Only the details that say something: subtask count and the note. Progress gets its own bar below.
  const details = [
    subtasks && subtasks.length > 0 ? `${completedSubtasks}/${subtasks.length} subtasks` : null,
    task.description || null,
  ].filter(Boolean);
  // A bar only while work is under way: nothing to show before it starts or once it's closed.
  const showProgress = !isClosed && progress > 0;

  return (
    <Pressable
      onPress={() => onPress?.(task)}
      android_ripple={getAndroidRipple()}
      accessibilityRole="button"
      accessibilityLabel={`${task.title}, ${getStatusLabel(task.status)}, ${getPriorityLabel(task.priority)} priority, due ${formatDate(task.dueDate)}${isOverdue ? ", overdue" : ""}`}
      className={`flex-row gap-3 bg-surface px-4 py-3 ${pressFeedback.showsPressedHighlight ? "active:bg-field" : ""}`}
      style={{ minHeight: layout.rowMinHeight }}
    >
      <View className="pt-0.5">
        <StatusGlyph status={task.status} />
      </View>

      <View className="min-w-0 flex-1">
        <Text
          className={`text-body font-medium ${isClosed ? "text-fg-faint line-through" : "text-fg"}`}
          numberOfLines={2}
        >
          {task.title}
        </Text>

        <View className="mt-0.5 flex-row items-center gap-1.5">
          <Text
            className={`text-caption ${isOverdue ? "font-semibold text-error" : "text-fg-soft"}`}
            numberOfLines={1}
          >
            {isOverdue ? `Overdue · ${formatShortDate(task.dueDate)}` : formatShortDate(task.dueDate)}
          </Text>
          {details.length > 0 ? (
            <Text className="min-w-0 flex-1 text-caption text-fg-soft" numberOfLines={1}>
              · {details.join(" · ")}
            </Text>
          ) : null}
        </View>

        {showProgress ? (
          <View className="mt-2 w-4/5">
            {/* No animation in a list: recycled rows would replay it while scrolling. */}
            <ProgressBar
              value={progress}
              tone={getTaskProgressTone(task.status)}
              height={4}
              showValue
              animated={false}
              accessibilityLabel={`${task.title} progress`}
            />
          </View>
        ) : null}

        {comments > 0 || attachments > 0 ? (
          <View className="mt-1 flex-row items-center gap-3">
            {comments > 0 ? (
              <View className="flex-row items-center gap-1" accessible accessibilityLabel={`${comments} comments`}>
                <Icon name="chatbubble-outline" size={iconSize.inline - 2} color={colors.textSubtle} />
                <Text className="text-label text-fg-soft">{comments}</Text>
              </View>
            ) : null}
            {attachments > 0 ? (
              <View className="flex-row items-center gap-1" accessible accessibilityLabel={`${attachments} files`}>
                <Icon name="attach" size={iconSize.inline - 2} color={colors.textSubtle} />
                <Text className="text-label text-fg-soft">{attachments}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {canConfirm ? (
          <View className="mt-2.5">
            <Button
              label="Accept & start"
              size="sm"
              variant="secondary"
              icon="play-circle-outline"
              isFullWidth={false}
              isLoading={confirming}
              onPress={() => onConfirm?.(task)}
            />
          </View>
        ) : null}
      </View>

      <View className="flex-row items-center gap-2 self-start pt-0.5">
        <PriorityFlag priority={task.priority} />
        {assignees.length > 0 ? <AvatarStack people={assignees} maxVisible={2} size={avatarSize.header} /> : null}
      </View>
    </Pressable>
  );
});

/** Hairline between rows, starting under the title (past the status circle) like native lists. */
export function TaskRowSeparator() {
  return (
    <View className="bg-surface">
      <View className="h-px bg-line-soft" style={{ marginLeft: layout.rowSeparatorInset }} />
    </View>
  );
}
