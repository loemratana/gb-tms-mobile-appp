import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState, type RefObject } from "react";
import { Alert } from "react-native";

import { useCapabilities } from "@/features/auth/hooks/useCapabilities";
import { canDeleteTasks } from "@/features/auth/utils/permissions";
import {
  getSubmitWorkPath,
  getTaskDetailPath,
} from "@/features/auth/utils/navigation";
import type { ManagerTaskActionsSheetRef } from "@/features/tasks/components/detail/ManagerTaskActionsSheet";
import type { TaskPrioritySheetRef } from "@/features/tasks/components/detail/TaskPrioritySheet";
import type { TaskReminderSheetRef } from "@/features/tasks/components/reminders/TaskReminderSheet";
import { useAssignableUsers } from "@/features/tasks/hooks/useAssignableUsers";
import { useTaskSubmissions } from "@/features/tasks/hooks/useSubmissions";
import { useAssignTask, useDeleteTask, useUpdateTask } from "@/features/tasks/hooks/useTaskMutations";
import { useTaskReview } from "@/features/tasks/hooks/useTaskReview";
import { useTaskReviewerPicker } from "@/features/tasks/hooks/useTaskReviewerPicker";
import { useTask, useTaskAttachments, useTasks } from "@/features/tasks/hooks/useTasks";
import type { Priority } from "@/features/tasks/types/task.types";
import { getCountableSubtasks, isTaskOverdue, resolveTaskSubtasks } from "@/features/tasks/utils/task.utils";
import { mapTaskResponseToEmployeeTask } from "@/features/tasks/utils/taskResponseAdapter";
import { collectTaskPeople } from "@/features/tasks/utils/submissionFlow";
import { getReportsTo, isReportedTo } from "@/features/tasks/utils/taskReporting";
import { useCurrentUser } from "@/features/users/hooks/useUsers";
import { getApiErrorMessage } from "@/shared/api";
import { toast } from "@/shared/stores/toastStore";

/**
 * Roughly the stack push animation. Heavy work (the department task page and the lower sections:
 * submissions, attachments) waits until it's done so tapping a task slides in immediately.
 */
const SCREEN_SETTLE_DELAY_MS = 350;

/** The lower part of the screen shows one of these at a time instead of one long scroll. */
export type DetailSection = "work" | "files";

/** The screen's bottom sheets; the screen owns the refs and renders the sheets. */
export type TaskDetailSheetRefs = {
  actionsSheetRef: RefObject<ManagerTaskActionsSheetRef | null>;
  reminderSheetRef: RefObject<TaskReminderSheetRef | null>;
  prioritySheetRef: RefObject<TaskPrioritySheetRef | null>;
};

/**
 * Everything the task detail screen needs: the task and its related data, who the viewer is, and
 * the actions (reassign, priority, delete, review, navigation). The screen only lays it out.
 */
export function useTaskDetailScreen(id: string, { actionsSheetRef, reminderSheetRef, prioritySheetRef }: TaskDetailSheetRefs) {
  const router = useRouter();
  const { data: taskResponse, isLoading, isError, refetch } = useTask(id);
  const { data: currentUser } = useCurrentUser();
  // Reassign, priority, the actions menu and removing others' files go with the right to assign tasks,
  // whatever the role is called (the server checks each action too).
  const { canAssignTasks: canManageTasks } = useCapabilities();
  // Managers can be assigned tasks too — they submit work the same way employees do. On a shared
  // task every collaborator can submit, not just the primary assignee.
  const isAssignee = Boolean(
    currentUser?.id &&
      (taskResponse?.assignee?.id === currentUser.id ||
        taskResponse?.assignees?.some((person) => person.id === currentUser.id)),
  );
  // A group task has no assignee: each member works on their own subtask, and its status follows them.
  const isGroupTask = Boolean(taskResponse?.groupTask);
  const isSharedTask = !isGroupTask && (taskResponse?.assignees?.length ?? 0) > 1;
  const { data: attachments, refetch: refetchAttachments } = useTaskAttachments(id);
  const assignMutation = useAssignTask(id ?? "");
  const updateTaskMutation = useUpdateTask(id ?? "");
  const deleteTaskMutation = useDeleteTask(id ?? "");
  const canDelete = canDeleteTasks(currentUser);

  const task = useMemo(() => (taskResponse ? mapTaskResponseToEmployeeTask(taskResponse) : undefined), [taskResponse]);

  const departmentId = taskResponse?.department?.id;
  const parentTaskId = taskResponse?.parentTaskId ?? undefined;

  const [isScreenSettled, setIsScreenSettled] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsScreenSettled(true), SCREEN_SETTLE_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  // There's no "subtasks of X" endpoint, so subtasks come from the department's
  // task page. Subtasks can't have their own subtasks, so skip it for them.
  const { data: departmentTasksPage } = useTasks(
    { departmentId, size: 200 },
    Boolean(departmentId) && Boolean(taskResponse) && !parentTaskId && isScreenSettled,
  );
  // Only this task's subtasks are mapped — not the whole 200-task page.
  const subtaskTasks = useMemo(
    () =>
      (departmentTasksPage?.content ?? [])
        .filter((item) => item.parentTaskId === id)
        .map(mapTaskResponseToEmployeeTask),
    [departmentTasksPage, id],
  );

  // A subtask links back to its parent: one small request instead of the department page.
  const { data: parentTaskResponse } = useTask(parentTaskId);

  // Same people the server lets this user assign: everyone for admins, the department or the
  // direct reports for narrower scopes.
  const { scope: assignScope, options: reassignOptions, isLoading: isLoadingReassignOptions } =
    useAssignableUsers(canManageTasks);
  const [isReassignPickerVisible, setIsReassignPickerVisible] = useState(false);
  const [activeSection, setActiveSection] = useState<DetailSection>("work");

  // The server's flag (business timezone) wins; older servers don't send it, so fall back to the device's date.
  const isOverdue = taskResponse ? (taskResponse.overdue ?? (task ? isTaskOverdue(task) : false)) : false;
  const subtasks = useMemo(() => (task ? resolveTaskSubtasks(subtaskTasks, task) : []), [subtaskTasks, task]);
  const completedSubtasks = subtasks.filter((subtask) => subtask.status === "done").length;
  // Cancelled subtasks don't count toward progress, so they don't count in "x of y done" either.
  const countableSubtaskCount = getCountableSubtasks(subtasks).length;
  const parentTask = useMemo(
    () => (parentTaskResponse ? mapTaskResponseToEmployeeTask(parentTaskResponse) : undefined),
    [parentTaskResponse],
  );

  const {
    data: submissions,
    isLoading: isLoadingSubmissions,
    isError: isSubmissionsError,
    refetch: refetchSubmissions,
  } = useTaskSubmissions(id);
  const pendingSubmission = submissions?.find((submission) => submission.status === "PENDING");
  const review = useTaskReview(id, taskResponse, pendingSubmission, currentUser?.id);
  // Work is reported to the task's creator (and the reviewer they named), whatever their role; nobody
  // decides their own work, they get the assignee's action bar instead.
  const isReviewer = isReportedTo(taskResponse, currentUser?.id);
  const showReviewBar = isReviewer && review.isReviewPending && !review.isOwnSubmission;
  const reviewerPicker = useTaskReviewerPicker(taskResponse, currentUser?.id);
  // For the submissions approval flow: who approves, and everyone whose avatar might appear in it.
  const submissionReviewers = useMemo(() => (taskResponse ? getReportsTo(taskResponse) : []), [taskResponse]);
  const taskPeople = useMemo(
    () =>
      taskResponse
        ? collectTaskPeople([
            taskResponse.assignee,
            taskResponse.assignees,
            taskResponse.creator,
            taskResponse.reviewer,
            submissionReviewers,
          ])
        : [],
    [taskResponse, submissionReviewers],
  );

  const openTask = useCallback(
    (taskId: string) => {
      router.push(getTaskDetailPath(taskId));
    },
    [router],
  );

  const openSubmitWork = useCallback(() => {
    if (id) router.push(getSubmitWorkPath(id));
  }, [id, router]);

  const openActions = useCallback(() => actionsSheetRef.current?.present(), [actionsSheetRef]);
  const openReminderSettings = useCallback(() => reminderSheetRef.current?.present(), [reminderSheetRef]);
  const openPriorityPicker = useCallback(() => prioritySheetRef.current?.present(), [prioritySheetRef]);

  const startReassign = useCallback(() => {
    if (!task) return;
    if (!isLoadingReassignOptions && reassignOptions.length === 0) {
      toast.warning(
        "No one to reassign to",
        assignScope === "team"
          ? "You have no active direct reports to reassign this task to."
          : "There are no other active users to reassign this task to.",
      );
      return;
    }
    setIsReassignPickerVisible(true);
  }, [task, isLoadingReassignOptions, reassignOptions.length, assignScope]);

  const reassignTo = useCallback(
    (memberId: string) => {
      setIsReassignPickerVisible(false);
      const member = reassignOptions.find((item) => item.id === memberId);
      assignMutation.mutate(
        { assigneeId: memberId },
        {
          onSuccess: () => toast.success("Reassigned", member ? `Task assigned to ${member.name}.` : "Task reassigned."),
          onError: () => toast.error("Reassign failed", "Could not reassign this task."),
        },
      );
    },
    [reassignOptions, assignMutation],
  );

  // The new priority badge is the confirmation; only failures need a message.
  const changePriority = useCallback(
    (priority: Priority) => {
      if (!taskResponse) return;
      updateTaskMutation.mutate(
        {
          title: taskResponse.title,
          description: taskResponse.description ?? undefined,
          priority,
          dueDate: taskResponse.dueDate ?? undefined,
        },
        { onError: () => toast.error("Update failed", "Could not update priority.") },
      );
    },
    [taskResponse, updateTaskMutation],
  );

  const confirmDelete = useCallback(() => {
    if (!task) return;
    const subtaskNote = subtasks.length > 0 ? ` Its ${subtasks.length} subtask(s) will be deleted too.` : "";
    Alert.alert("Delete task?", `"${task.title}" will be removed for everyone.${subtaskNote}`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () =>
          deleteTaskMutation.mutate(undefined, {
            onSuccess: () => router.back(),
            onError: (error) => toast.error("Couldn't delete the task", getApiErrorMessage(error)),
          }),
      },
    ]);
  }, [task, subtasks.length, deleteTaskMutation, router]);

  const explainAssignmentMode = useCallback(() => {
    if (isGroupTask) {
      const progress =
        taskResponse?.memberCount != null
          ? `\n\n${taskResponse.completedMemberCount ?? 0} of ${taskResponse.memberCount} approved so far.`
          : "";
      Alert.alert(
        "Group task",
        `Each person has their own copy (listed under Work) and submits it separately. The task closes automatically once everyone is approved.${progress}`,
      );
    } else {
      Alert.alert("Shared task", "Anyone assigned can submit the work, and one approval completes it for everyone.");
    }
  }, [isGroupTask, taskResponse]);

  // Pull-to-refresh: the task, its submissions and files, together.
  const refreshAll = useCallback(
    () => Promise.all([refetch(), refetchSubmissions(), refetchAttachments()]),
    [refetch, refetchSubmissions, refetchAttachments],
  );

  return {
    id,
    refreshAll,
    taskResponse,
    task,
    isLoading,
    isError,
    refetch,
    currentUser,
    canManageTasks,
    isAssignee,
    isGroupTask,
    isSharedTask,
    isOverdue,
    canDelete,
    canReassign: canManageTasks && !isGroupTask,
    attachments: attachments ?? [],
    parentTask,
    subtasks,
    subtaskTasks,
    completedSubtasks,
    countableSubtaskCount,
    isScreenSettled,
    activeSection,
    setActiveSection,
    submissions,
    isLoadingSubmissions,
    isSubmissionsError,
    refetchSubmissions,
    submissionReviewers,
    taskPeople,
    review,
    showReviewBar,
    isReviewer,
    reviewerPicker,
    reassign: {
      isPickerVisible: isReassignPickerVisible,
      closePicker: () => setIsReassignPickerVisible(false),
      options: reassignOptions,
      isLoading: isLoadingReassignOptions,
      start: startReassign,
      select: reassignTo,
    },
    actions: {
      goBack: () => router.back(),
      openTask,
      openSubmitWork,
      openActions,
      openReminderSettings,
      openPriorityPicker,
      changePriority,
      confirmDelete,
      explainAssignmentMode,
    },
  };
}

export type TaskDetailScreenModel = ReturnType<typeof useTaskDetailScreen>;
