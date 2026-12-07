import type { PickerOption } from "@/features/tasks/components/shared/OptionPickerSheet";
import type { AssignTarget } from "@/features/tasks/hooks/useCreateTaskForm";
import type { AssignmentMode, Priority } from "@/features/tasks/types/task.types";
import { priorityColors } from "@/shared/ui/theme";

/** Choices behind the create-task form's select fields. */
export const ASSIGN_TARGET_OPTIONS: PickerOption<AssignTarget>[] = [
  {
    value: "PEOPLE",
    label: "Specific people",
    description: "Pick one or more people by name.",
    icon: "person-outline",
  },
  {
    value: "DEPARTMENT",
    label: "Whole department",
    description: "Everyone active in the department you choose.",
    icon: "business-outline",
  },
  {
    value: "POSITION",
    label: "Everyone in a position",
    description: "Everyone holding the position you choose, e.g. all accountants.",
    icon: "briefcase-outline",
  },
];

export const PRIORITY_PICKER_OPTIONS: PickerOption<Priority>[] = [
  { value: "LOW", label: "Low", description: "Whenever there's time.", icon: "flag", get iconColor() { return priorityColors.low; } },
  { value: "MEDIUM", label: "Medium", description: "Normal work.", icon: "flag", get iconColor() { return priorityColors.medium; } },
  { value: "HIGH", label: "High", description: "Do this before normal work.", icon: "flag", get iconColor() { return priorityColors.high; } },
  { value: "URGENT", label: "Urgent", description: "Drop other work for this.", icon: "flag", get iconColor() { return priorityColors.urgent; } },
];

export const MODE_OPTIONS: PickerOption<AssignmentMode>[] = [
  {
    value: "INDIVIDUAL",
    label: "Each person does their own",
    description:
      "Everyone gets their own copy to submit. Progress shows who's done, and the task closes when all are approved.",
    icon: "person-outline",
  },
  {
    value: "SHARED",
    label: "Shared — one submission",
    description: "One task for the whole group. Anyone can submit, and one approval completes it for everyone.",
    icon: "people-outline",
  },
];
