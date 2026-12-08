import { useLocalSearchParams } from "expo-router";
import { useRef } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ApproveSubmissionModal } from "@/features/tasks/components/detail/ApproveSubmissionModal";
import {
  ManagerTaskActionsSheet,
  type ManagerTaskActionsSheetRef,
} from "@/features/tasks/components/detail/ManagerTaskActionsSheet";
import { RejectReasonModal } from "@/features/tasks/components/detail/RejectReasonModal";
import { TaskDetailActionBar } from "@/features/tasks/components/detail/TaskDetailActionBar";
import { TaskDetailHeader } from "@/features/tasks/components/detail/TaskDetailHeader";
import { TaskDetailHero } from "@/features/tasks/components/detail/TaskDetailHero";
import { TaskDetailSections } from "@/features/tasks/components/detail/TaskDetailSections";
import { TaskDetailSkeleton } from "@/features/tasks/components/detail/TaskDetailSkeleton";
import { TaskKeyFacts } from "@/features/tasks/components/detail/TaskKeyFacts";
import { TaskPrioritySheet, type TaskPrioritySheetRef } from "@/features/tasks/components/detail/TaskPrioritySheet";
import { TaskReviewBar } from "@/features/tasks/components/detail/TaskReviewBar";
import { TaskReminderSheet, type TaskReminderSheetRef } from "@/features/tasks/components/reminders/TaskReminderSheet";
import { PersonPickerSheet } from "@/features/tasks/components/shared/PersonPickerSheet";
import { useTaskDetailScreen } from "@/features/tasks/hooks/useTaskDetailScreen";
import { getReportsTo, standInNote } from "@/features/tasks/utils/taskReporting";
import { usePullToRefresh } from "@/shared/hooks/usePullToRefresh";
import { Button } from "@/shared/ui/Button";
import { StateView } from "@/shared/ui/StateView";

/**
 * Task detail for both roles. Everyone sees the task, comments, attachments and (when assigned)
 * Submit Work; managers additionally get review, reassign and the actions sheet.
 * Data and actions live in `useTaskDetailScreen`; this file is layout only.
 */
export default function TaskDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const actionsSheetRef = useRef<ManagerTaskActionsSheetRef>(null);
  const reminderSheetRef = useRef<TaskReminderSheetRef>(null);
  const prioritySheetRef = useRef<TaskPrioritySheetRef>(null);
  const detail = useTaskDetailScreen(id, { actionsSheetRef, reminderSheetRef, prioritySheetRef });
  const { task, taskResponse, actions, review, reassign } = detail;
  const pullToRefresh = usePullToRefresh(detail.refreshAll);

  if (detail.isLoading) {
    return (
      <View className="flex-1 bg-screen">
        <TaskDetailHeader onBack={actions.goBack} />
        <TaskDetailSkeleton />
      </View>
    );
  }

  if (detail.isError || !task) {
    return (
      <View className="flex-1 bg-screen">
        <TaskDetailHeader onBack={actions.goBack} />
        <View className="flex-1 justify-center">
          {detail.isError ? (
            <StateView
              variant="error"
              title="Couldn't load this task"
              message="Check your connection and try again."
              actionLabel="Try again"
              onPressAction={() => void detail.refetch()}
            />
          ) : (
            <StateView
              variant="empty"
              icon="document-outline"
              title="Task not found"
              message="This task may have been removed or is unavailable."
            />
          )}
        </View>
      </View>
    );
  }

  const hasBottomBar = (!detail.showReviewBar && detail.isAssignee && Boolean(taskResponse)) || detail.showReviewBar;

  return (
    <View className="flex-1 bg-screen">
      <TaskDetailHeader
        onBack={actions.goBack}
        onMore={detail.isManagerView ? actions.openActions : undefined}
        onReminder={actions.openReminderSettings}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: (hasBottomBar ? 110 : 24) + Math.max(insets.bottom, 8) }}
        refreshControl={<RefreshControl refreshing={pullToRefresh.isRefreshing} onRefresh={pullToRefresh.onRefresh} />}
      >
        <View className="mx-4 mt-2 rounded-2xl bg-surface p-4">
          <TaskDetailHero
            task={task}
            parentTask={detail.parentTask}
            isOverdue={detail.isOverdue}
            isGroupTask={detail.isGroupTask}
            isSharedTask={detail.isSharedTask}
            onOpenParent={actions.openTask}
            onExplainAssignmentMode={actions.explainAssignmentMode}
          />
        </View>

        <View className="mt-3 gap-3 px-4">
          <TaskKeyFacts
            task={task}
            isOverdue={detail.isOverdue}
            isGroupTask={detail.isGroupTask}
            subtaskCount={detail.countableSubtaskCount}
            completedSubtaskCount={detail.completedSubtasks}
            onChangePriority={detail.isManagerView ? actions.openPriorityPicker : undefined}
            onReassign={detail.canReassign ? reassign.start : undefined}
            reportsTo={taskResponse ? getReportsTo(taskResponse) : []}
            reportsToNote={taskResponse ? standInNote(taskResponse) : null}
            onChangeReviewer={detail.reviewerPicker.canChange ? detail.reviewerPicker.open : undefined}
          />

          <TaskDetailSections detail={detail} />
        </View>

        <View className="h-6" />
      </ScrollView>

      {!detail.showReviewBar && detail.isAssignee && taskResponse ? (
        <TaskDetailActionBar
          status={task.status}
          isAssignee={detail.isAssignee}
          bottomInset={insets.bottom}
          onSubmitWork={actions.openSubmitWork}
        />
      ) : null}

      {detail.showReviewBar ? (
        <TaskReviewBar
          isLoading={review.reviewLoading}
          bottomInset={insets.bottom}
          onReject={() => review.setRejectModalVisible(true)}
          onApprove={() => review.setApproveModalVisible(true)}
        />
      ) : null}

      <TaskReminderSheet ref={reminderSheetRef} taskId={id} />

      {/* Whoever the work is reported to reviews it, an employee who created the task included. */}
      {detail.isReviewer ? (
        <>
          <ApproveSubmissionModal
            visible={review.approveModalVisible}
            taskTitle={task.title}
            submitting={review.reviewLoading}
            onClose={() => review.setApproveModalVisible(false)}
            onConfirm={(comment) => void review.approve(comment)}
          />
          <RejectReasonModal
            visible={review.rejectModalVisible}
            taskTitle={task.title}
            submitting={review.reviewLoading}
            onClose={() => review.setRejectModalVisible(false)}
            onConfirm={(reason) => void review.reject(reason)}
          />
        </>
      ) : null}

      {detail.reviewerPicker.canChange ? (
        <PersonPickerSheet
          visible={detail.reviewerPicker.isPickerVisible}
          title="Who else can approve it?"
          onClose={detail.reviewerPicker.close}
          people={detail.reviewerPicker.options}
          isLoading={detail.reviewerPicker.isLoading}
          selectionMode="single"
          selectedId={taskResponse?.reviewer?.id}
          onSelect={detail.reviewerPicker.select}
          footer={
            taskResponse?.reviewer ? (
              <Button
                label="Remove reviewer (only you review)"
                variant="outline"
                onPress={detail.reviewerPicker.clear}
              />
            ) : undefined
          }
        />
      ) : null}

      {detail.isManagerView ? (
        <>
          <ManagerTaskActionsSheet
            ref={actionsSheetRef}
            canReassign={!detail.isGroupTask}
            onReassign={reassign.start}
            onChangePriority={actions.openPriorityPicker}
            canDelete={detail.canDelete}
            onDelete={actions.confirmDelete}
          />
          {taskResponse ? (
            <TaskPrioritySheet
              ref={prioritySheetRef}
              current={taskResponse.priority}
              onSelect={actions.changePriority}
            />
          ) : null}
          <PersonPickerSheet
            visible={reassign.isPickerVisible}
            title="Reassign to"
            onClose={reassign.closePicker}
            people={reassign.options}
            isLoading={reassign.isLoading}
            selectionMode="single"
            selectedId={taskResponse?.assignee?.id}
            onSelect={reassign.select}
          />
        </>
      ) : null}
    </View>
  );
}
