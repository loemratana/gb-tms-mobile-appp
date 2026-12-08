import { Text, View } from "react-native";

import { AvatarStack } from "@/features/tasks/components/shared/AvatarStack";
import type { TaskParticipant } from "@/features/tasks/types/task.types";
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

import { TaskFactsList, type TaskFact } from "./TaskFactsList";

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
  /** The creator, then the reviewer they named: who updates and submitted work go to. */
  reportsTo: TaskParticipant[];
  /** Set for the creator; the cell becomes tappable to choose or clear the reviewer. */
  onChangeReviewer?: () => void;
  /** E.g. "Standing in for Sokha" when the department manager took over from a creator who left. */
  reportsToNote?: string | null;
};

/** Second line of the "Reports to" tile: why someone stands in, how to change the reviewer, or who it is. */
function reportsToHint(reportsTo: TaskParticipant[], note: string | null | undefined, canChange: boolean) {
  if (note) return note;
  const hasReviewer = reportsTo.length > 1;
  if (canChange) return hasReviewer ? "Tap to change reviewer" : "Tap to add a reviewer";
  return hasReviewer ? `Reviewer: ${reportsTo[1].name}` : undefined;
}

/** Key facts at a glance — due date, priority, who's on it, progress — plus a quiet meta line. */
export function TaskKeyFacts({
  task,
  isOverdue,
  isGroupTask,
  subtaskCount,
  completedSubtaskCount,
  onChangePriority,
  onReassign,
  reportsTo,
  onChangeReviewer,
  reportsToNote,
}: TaskKeyFactsProps) {
  const isFinished = task.status === "done" || task.status === "cancelled";
  const progress = getTaskDisplayProgress(task);
  const assigneeNames = task.assignees.map((person) => person.name);
  const priorityLabel = getPriorityLabel(task.priority);
  const reportsToPeople = reportsTo.map((person) => ({
    id: person.id,
    name: person.name,
    avatarUrl: person.avatarUrl ?? undefined,
  }));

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
          <AvatarStack people={task.assignees} maxVisible={3} size={28} />
          {task.assignees.length === 1 ? (
            <Text className="min-w-0 flex-shrink text-body-sm font-semibold text-fg" numberOfLines={1}>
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
    ...(reportsTo.length > 0
      ? [
          {
            key: "reportsTo",
            icon: "shield-checkmark-outline" as const,
            label: "Reports to",
            value: (
              <View className="flex-row items-center gap-2">
                <AvatarStack people={reportsToPeople} maxVisible={2} size={28} />
                {reportsTo.length === 1 ? (
                  <Text className="min-w-0 flex-shrink text-body-sm font-semibold text-fg" numberOfLines={1}>
                    {reportsTo[0].name}
                  </Text>
                ) : null}
              </View>
            ),
            hint: reportsToHint(reportsTo, reportsToNote, Boolean(onChangeReviewer)),
            onPress: onChangeReviewer,
            accessibilityLabel: `Reports to ${reportsTo.map((person) => person.name).join(" and ")}${
              onChangeReviewer ? ". Change reviewer" : ""
            }`,
          },
        ]
      : []),
    {
      key: "progress",
      icon: "pie-chart-outline",
      label: "Progress",
      isWide: true,
      value: (
        <View>
          <ProgressBar
            value={progress}
            tone={getTaskProgressTone(task.status)}
            height={10}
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
    <View className="overflow-hidden rounded-2xl bg-surface pb-1">
      <Text className="px-4 pb-1 pt-4 text-headline font-semibold text-fg" accessibilityRole="header">
        Details
      </Text>
      <TaskFactsList facts={facts} />
      {metaLine ? (
        <Text className="px-4 pb-3 pt-1 text-label text-fg-soft">{metaLine}</Text>
      ) : null}
    </View>
  );
}
