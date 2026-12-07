import type { TaskPriority } from "@/features/tasks/types/taskView.types";
import { getPriorityLabel } from "@/features/tasks/utils/task.utils";
import { Icon } from "@/shared/ui/Icon";
import { iconSize, toneColors } from "@/shared/ui/theme";

type PriorityFlagProps = {
  priority: TaskPriority;
  size?: number;
};

/**
 * A coloured flag for priorities that need attention: orange for High, red for Urgent. Low and
 * Medium show nothing, so the flags that do appear stand out. The full label lives on task detail.
 */
export function PriorityFlag({ priority, size = iconSize.inline }: PriorityFlagProps) {
  if (priority !== "high" && priority !== "urgent") return null;
  const color = priority === "urgent" ? toneColors.error.color : toneColors.warning.color;
  return <Icon name="flag" size={size} color={color} accessibilityLabel={`${getPriorityLabel(priority)} priority`} />;
}
