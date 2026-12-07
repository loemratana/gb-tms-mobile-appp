import { Text, View } from "react-native";

import { AvatarStack } from "@/features/tasks/components/shared/AvatarStack";
import type { Task } from "@/features/tasks/types/taskView.types";
import {
  describeDue,
  formatDate,
  getCategoryLabel,
  getPriorityLabel,
  getStatusLabel,
  getTaskDisplayProgress,
  getTaskProgressTone,
} from "@/features/tasks/utils/task.utils";
import { Badge } from "@/shared/ui/Badge";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { priorityTone } from "@/shared/ui/theme";

import { TaskFactsGrid, type TaskFact } from "./TaskFactsGrid";

type TaskKeyFactsProps = {
  task: Task;
  isOverdue: boolean;
  isGroupTask: boolean;
  subtaskCount: number;
  completedSubtaskCount: number;
  /** Managers can change the priority from its cell. */
  onChangePriority?: () => void;
  /** Set when the viewer may reassign; the assignee cell becomes tappable. */
  onReassign?: () => void;
};

/** Key facts at a glance — due date, priority, who's on it, progress — plus a quiet meta line. */
export function TaskKeyFacts({
  task,
  isOverdue,
  isGroupTask,
  subtaskCount,
  completedSubtaskCount,
  onChangePriority,
  onReassign,
}: TaskKeyFactsProps) {
  const isFinished = task.status === "done" || task.status === "cancelled";
  const progress = getTaskDisplayProgress(task);
  const assigneeNames = task.assignees.map((person) => person.name);
  const priorityLabel = getPriorityLabel(task.priority);

  const facts: TaskFact[] = [
    {
      key: "due",
      icon: "calendar-outline",
      label: "Due",
      value: task.dueDate ? formatDate(task.dueDate) : "No due date",
      hint: describeDue(task.dueDate, isFinished),
      isAlert: isOverdue,
      accessibilityLabel: `Due ${task.dueDate ? formatDate(task.dueDate) : "date not set"}`,
    },
    {
      key: "priority",
      icon: "flag-outline",
      label: "Priority",
      value: <Badge label={priorityLabel} tone={priorityTone[task.priority]} icon="flag" />,
      onPress: onChangePriority,
      accessibilityLabel: `Priority ${priorityLabel}${onChangePriority ? ". Change priority" : ""}`,
    },
    {
      key: "assignees",
      icon: "person-outline",
      label: isGroupTask ? "Members" : task.assignees.length > 1 ? "Assignees" : "Assignee",
      value: (
        <View className="flex-row items-center gap-2">
          <AvatarStack people={task.assignees} maxVisible={3} size={36} />
          {task.assignees.length === 1 ? (
            <Text className="min-w-0 flex-1 text-body-sm font-semibold text-fg" numberOfLines={1}>
              {task.assignees[0].name}
            </Text>
          ) : null}
        </View>
      ),
      hint: onReassign ? "Tap to reassign" : undefined,
      onPress: onReassign,
      accessibilityLabel: `${assigneeNames.length > 0 ? `Assigned to ${assigneeNames.join(", ")}` : "Unassigned"}${
        onReassign ? ". Reassign" : ""
      }`,
    },
    {
      key: "progress",
      icon: "pie-chart-outline",
      label: "Progress",
      value: (
        <View className="pt-1">
          <ProgressBar
            value={progress}
            tone={getTaskProgressTone(task.status)}
            height={8}
            showValue
            accessibilityLabel="Task progress"
          />
        </View>
      ),
      // With subtasks: how many are finished. Without: the stage that the percentage stands for.
      hint: subtaskCount > 0 ? `${completedSubtaskCount} of ${subtaskCount} subtasks done` : getStatusLabel(task.status),
      accessibilityLabel:
        subtaskCount > 0
          ? `Progress ${progress} percent, ${completedSubtaskCount} of ${subtaskCount} subtasks done`
          : `Progress ${progress} percent, ${getStatusLabel(task.status)}`,
    },
  ];

  // Secondary details on one quiet line, only the ones that exist (no rows of "—").
  const metaLine = [
    task.team,
    task.category ? getCategoryLabel(task.category) : undefined,
    task.startDate ? `Starts ${formatDate(task.startDate)}` : undefined,
  ]
    .filter(Boolean)
    .join("  ·  ");

  return (
    <View className="overflow-hidden rounded-2xl bg-surface">
      <TaskFactsGrid facts={facts} />
      {metaLine ? (
        <View className="border-t border-line-soft bg-field px-3.5 py-2.5">
          <Text className="text-label font-medium text-fg-soft">{metaLine}</Text>
        </View>
      ) : null}
    </View>
  );
}
