import { useCallback, useMemo, useState } from "react";

import { useReviewerOptions } from "@/features/tasks/hooks/useReviewerOptions";
import { useSetTaskReviewer } from "@/features/tasks/hooks/useTaskMutations";
import type { TaskResponse } from "@/features/tasks/types/task.types";
import { getApiErrorMessage } from "@/shared/api";
import { toast } from "@/shared/stores/toastStore";

const FINISHED_STATUSES = new Set(["DONE", "CANCELLED"]);

/**
 * The task creator's control over who else may approve the work: open the picker, pick someone, or
 * clear it so only the creator reviews. Only the creator can change it (the server checks too), and
 * not once the task is finished.
 */
export function useTaskReviewerPicker(task: TaskResponse | undefined, currentUserId: string | undefined) {
  const canChange = Boolean(
    task && currentUserId && task.creator?.id === currentUserId && !FINISHED_STATUSES.has(task.status),
  );
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const workerIds = useMemo(
    () => [task?.assignee?.id, ...(task?.assignees ?? []).map((person) => person.id)].filter(
      (id): id is string => Boolean(id),
    ),
    [task?.assignee?.id, task?.assignees],
  );
  // Only load people once the creator opens the picker.
  const reviewers = useReviewerOptions(workerIds, isPickerVisible);
  const mutation = useSetTaskReviewer(task?.id ?? "");

  const save = useCallback(
    (reviewerId: string | null) => {
      setIsPickerVisible(false);
      const name = reviewers.options.find((option) => option.id === reviewerId)?.name;
      mutation.mutate(reviewerId, {
        onSuccess: () =>
          toast.success(
            reviewerId ? "Reviewer added" : "Reviewer removed",
            reviewerId ? `${name ?? "They"} can now approve this task's work too.` : "Only you review this task now.",
          ),
        onError: (error) => toast.error("Couldn't change the reviewer", getApiErrorMessage(error)),
      });
    },
    [mutation, reviewers.options],
  );

  return {
    canChange,
    isPickerVisible,
    open: () => setIsPickerVisible(true),
    close: () => setIsPickerVisible(false),
    options: reviewers.options,
    isLoading: reviewers.isLoading,
    select: (id: string) => save(id),
    clear: () => save(null),
  };
}
