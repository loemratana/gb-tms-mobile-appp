import { Pressable, Text, View } from "react-native";

import { StatusBadge } from "@/features/tasks/components/shared/StatusBadge";
import type { Task } from "@/features/tasks/types/taskView.types";
import { Badge } from "@/shared/ui/Badge";
import { Icon } from "@/shared/ui/Icon";
import { colors } from "@/shared/ui/theme";

import { ExpandableText } from "./ExpandableText";

type TaskDetailHeroProps = {
  task: Task;
  /** Set when this task is a subtask: a link back to it is shown above the badges. */
  parentTask?: Task;
  isOverdue: boolean;
  isGroupTask: boolean;
  isSharedTask: boolean;
  onOpenParent: (taskId: string) => void;
  /** Explains what a group / shared task means. */
  onExplainAssignmentMode: () => void;
};

/** "What is it": parent link, status badges, title and description at the top of the task. */
export function TaskDetailHero({
  task,
  parentTask,
  isOverdue,
  isGroupTask,
  isSharedTask,
  onOpenParent,
  onExplainAssignmentMode,
}: TaskDetailHeroProps) {
  return (
    <View>
      {parentTask ? (
        <Pressable
          onPress={() => onOpenParent(parentTask.id)}
          accessibilityRole="link"
          accessibilityLabel={`Subtask of ${parentTask.title}`}
          hitSlop={6}
          className="mb-3 flex-row items-center gap-1.5 self-start rounded-full bg-subtle px-2.5 py-1 active:opacity-80"
        >
          <Icon name="git-branch-outline" size={13} color={colors.textSubtle} />
          <Text className="text-micro text-fg-soft">Subtask of</Text>
          <Text className="max-w-[200px] text-micro font-semibold text-brand-strong" numberOfLines={1}>
            {parentTask.title}
          </Text>
          <Icon name="chevron-forward" size={12} color={colors.brandStrong} />
        </Pressable>
      ) : null}

      <View className="mb-2.5 flex-row flex-wrap items-center gap-2">
        <StatusBadge status={task.status} />
        {isOverdue ? <Badge label="Overdue" tone="error" icon="alert-circle" /> : null}
        {isGroupTask || isSharedTask ? (
          <Pressable
            onPress={onExplainAssignmentMode}
            accessibilityRole="button"
            accessibilityLabel={isGroupTask ? "Group task. What does this mean?" : "Shared task. What does this mean?"}
            hitSlop={6}
          >
            <Badge label={isGroupTask ? "Group task" : "Shared task"} tone="info" icon={isGroupTask ? "people" : "share-social"} />
          </Pressable>
        ) : null}
      </View>

      {/* No fixed line height: Khmer stacks vowels and subscripts above and below the line. */}
      <Text className="py-1 text-display font-bold text-fg" accessibilityRole="header">
        {task.title}
      </Text>
      {task.description ? (
        <View className="mt-2">
          <ExpandableText text={task.description} className="text-body text-fg-sub" />
        </View>
      ) : null}
    </View>
  );
}
