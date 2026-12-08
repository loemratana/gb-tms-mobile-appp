import { Pressable, Text, View } from "react-native";

import { StatusBadge } from "@/features/tasks/components/shared/StatusBadge";
import {
  formatDate,
  getCountableSubtasks,
  getLatestWorkActivity,
  getSubtaskCompletionProgress,
  getSubtaskFullTask,
  getSubtaskWorkProgress,
  getTaskProgressTone,
} from "@/features/tasks/utils/task.utils";
import type { Task, TaskSubtaskSummary } from "@/features/tasks/types/taskView.types";
import { Avatar } from "@/features/users/components/Avatar";
import { Icon } from "@/shared/ui/Icon";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { colors, getAndroidRipple, pressFeedback } from "@/shared/ui/theme";

type SubtaskWorkListProps = {
  title?: string;
  subtasks: TaskSubtaskSummary[];
  allTasks: Task[];
  onSubtaskPress?: (subtaskId: string) => void;
};

/** Progress summary and individual subtask / member work cards inside TaskDetailSections. */
export function SubtaskWorkList({
  title = "Subtasks",
  subtasks,
  allTasks,
  onSubtaskPress,
}: SubtaskWorkListProps) {
  if (subtasks.length === 0) return null;

  const overallProgress = getSubtaskCompletionProgress(subtasks);
  const completedCount = subtasks.filter((item) => item.status === "done").length;
  const countableCount = getCountableSubtasks(subtasks).length;

  return (
    <View>
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-headline font-semibold text-fg">{title}</Text>
        <View className="rounded-full bg-brand-subtle px-2.5 py-0.5">
          <Text className="text-micro font-semibold text-brand-strong">
            {completedCount}/{countableCount} done · {overallProgress}%
          </Text>
        </View>
      </View>

      {countableCount > 0 ? (
        <View className="mt-2.5">
          <ProgressBar
            value={overallProgress}
            tone={overallProgress === 100 ? "success" : "info"}
            height={10}
            accessibilityLabel={`${title} overall progress`}
          />
        </View>
      ) : null}

      <View className="mt-3 gap-2.5">
        {subtasks.map((subtask) => {
          const fullTask = getSubtaskFullTask(allTasks, subtask.id);
          const latestWork = fullTask ? getLatestWorkActivity(fullTask) : undefined;
          const workProgress = getSubtaskWorkProgress(subtask);
          const isClosed = subtask.status === "done" || subtask.status === "cancelled";

          return (
            <Pressable
              key={subtask.id}
              onPress={() => onSubtaskPress?.(subtask.id)}
              disabled={!onSubtaskPress}
              android_ripple={onSubtaskPress ? getAndroidRipple() : undefined}
              className={`rounded-xl bg-field p-3.5 ${
                onSubtaskPress && pressFeedback.showsPressedHighlight ? "active:bg-subtle" : ""
              }`}
              style={{ opacity: isClosed ? 0.78 : 1 }}
              accessibilityRole={onSubtaskPress ? "button" : undefined}
              accessibilityLabel={`View work for ${subtask.title}`}
            >
              <View className="flex-row items-center gap-3">
                <Avatar name={subtask.assigneeName} imageUrl={subtask.assigneeAvatarUrl} size={36} />

                <View className="min-w-0 flex-1">
                  <Text
                    className={`text-body-sm font-semibold ${isClosed ? "text-fg-soft" : "text-fg"}`}
                    numberOfLines={1}
                  >
                    {subtask.title}
                  </Text>
                  <Text className="mt-0.5 text-label text-fg-soft" numberOfLines={1}>
                    {subtask.assigneeName}
                  </Text>
                </View>

                <View className="flex-row items-center gap-1.5">
                  <StatusBadge status={subtask.status} />
                  {onSubtaskPress ? <Icon name="chevron-forward" size={16} color={colors.textSubtle} /> : null}
                </View>
              </View>

              <View className="mt-3">
                <ProgressBar
                  value={workProgress}
                  tone={getTaskProgressTone(subtask.status)}
                  height={8}
                  showValue
                  accessibilityLabel={`${subtask.title} progress`}
                />
              </View>

              {latestWork ? (
                <View className="mt-2.5 flex-row items-start gap-2 rounded-lg border border-line-soft bg-surface px-3 py-2">
                  <Icon name="document-text-outline" size={14} color={colors.brand} style={{ marginTop: 1 }} />
                  <View className="min-w-0 flex-1">
                    <Text className="text-label font-medium text-fg-sub" numberOfLines={2}>
                      {latestWork.title}
                    </Text>
                    <Text className="mt-0.5 text-micro text-fg-faint">
                      {formatDate(latestWork.timestamp) === "—" ? latestWork.timestamp : formatDate(latestWork.timestamp)}
                    </Text>
                  </View>
                </View>
              ) : (
                <View className="mt-2 flex-row items-center gap-1.5">
                  <Icon name="hourglass-outline" size={13} color={colors.textSubtle} />
                  <Text className="text-micro text-fg-faint">No work submitted yet</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
