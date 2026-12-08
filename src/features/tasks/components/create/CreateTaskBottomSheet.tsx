import { BottomSheetModal, BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { forwardRef, useState, type ReactNode } from "react";
import { Controller } from "react-hook-form";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PersonPickerSheet } from "@/features/tasks/components/shared/PersonPickerSheet";
import {
  useCreateTaskForm,
  type CreateTaskBottomSheetRef,
} from "@/features/tasks/hooks/useCreateTaskForm";
import { SchedulePickerOverlay } from "@/features/tasks/hooks/useTaskSchedulePicker";
import {
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_TITLE_MAX_LENGTH,
} from "@/features/tasks/schemas/createTask.schema";
import { MODE_OPTIONS, PRIORITY_PICKER_OPTIONS } from "@/features/tasks/utils/createTaskOptions";
import {
  ExpandableSheetBackground,
  ExpandableSheetHandle,
  useSheetBackdrop,
} from "@/shared/ui/BottomSheet";
import { Button } from "@/shared/ui/Button";
import { Icon } from "@/shared/ui/Icon";
import { TextField } from "@/shared/ui/TextField";
import { colors, getAndroidRipple } from "@/shared/ui/theme";

import { AssignTaskSheet } from "./AssignTaskSheet";
import { CreateTaskSheetHeader } from "./CreateTaskSheetHeader";
import { TaskPickerField } from "./TaskPickerField";
import { TaskScheduleFields } from "./TaskScheduleFields";

export type { CreateTaskBottomSheetRef };

function FieldGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View>
      <Text className="mb-2 text-caption font-semibold text-fg-sub">{label}</Text>
      {children}
    </View>
  );
}

export const CreateTaskBottomSheet = forwardRef<CreateTaskBottomSheetRef>(
  function CreateTaskBottomSheet(_, ref) {
    const insets = useSafeAreaInsets();
    const { sheetRef, ...form } = useCreateTaskForm(ref);
    const { control, errors, priority, assignmentMode } = form;

    // Once something is entered, a backdrop tap asks before discarding instead of closing.
    const renderBackdrop = useSheetBackdrop(!form.isSubmitting, form.hasChanges ? form.requestClose : undefined);
    const [openSelect, setOpenSelect] = useState<"assign" | "reviewer" | null>(null);
    const closeSelect = () => setOpenSelect(null);

    const modeLabel = MODE_OPTIONS.find((option) => option.value === assignmentMode)?.label;
    const assignError =
      form.assigneeLoadError ?? errors.assignees?.message ?? form.positionError ?? errors.assignmentMode?.message;

    return (
      <>
        <BottomSheetModal
          ref={sheetRef}
          index={0}
          snapPoints={form.snapPoints}
          animationConfigs={form.animationConfigs}
          enableDynamicSizing={false}
          // Swiping away would silently lose what was typed; the close button asks first.
          enablePanDownToClose={!form.hasChanges && !form.isSubmitting}
          enableContentPanningGesture
          enableHandlePanningGesture
          backdropComponent={renderBackdrop}
          backgroundComponent={ExpandableSheetBackground}
          handleComponent={ExpandableSheetHandle}
          keyboardBehavior="interactive"
          keyboardBlurBehavior="restore"
          android_keyboardInputMode="adjustResize"
        >
          <View className="flex-1 bg-surface">
            <CreateTaskSheetHeader topInset={insets.top} onClose={form.requestClose} />

            <BottomSheetScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24, gap: 20 }}
            >
              <Controller
                control={control}
                name="title"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField
                    label="Title"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="What needs to be done?"
                    maxLength={TASK_TITLE_MAX_LENGTH}
                    error={errors.title?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="description"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField
                    label="Description (optional)"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Add details, links, or what done looks like"
                    multiline
                    maxLength={TASK_DESCRIPTION_MAX_LENGTH}
                    error={errors.description?.message}
                  />
                )}
              />

              <FieldGroup label="Priority">
                <View className="flex-row gap-2">
                  {PRIORITY_PICKER_OPTIONS.map((option) => {
                    const isSelected = option.value === priority;
                    return (
                      <Pressable
                        key={option.value}
                        onPress={() => form.setPriority(option.value)}
                        android_ripple={getAndroidRipple()}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected }}
                        accessibilityLabel={`Priority: ${option.label}`}
                        className={`h-11 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border ${
                          isSelected ? "border-brand bg-brand-subtle" : "border-line bg-surface"
                        }`}
                      >
                        <Icon name="flag" size={13} color={option.iconColor ?? colors.textMuted} />
                        <Text
                          className={`text-caption ${isSelected ? "font-bold text-brand-strong" : "font-medium text-fg-soft"}`}
                          numberOfLines={1}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                {errors.priority?.message ? (
                  <Text className="mt-1.5 px-1 text-label font-medium text-error">{errors.priority.message}</Text>
                ) : null}
              </FieldGroup>

              <FieldGroup label="Dates">
                <TaskScheduleFields
                  values={{ startDate: form.startDate, dueDate: form.dueDate }}
                  onOpenPicker={form.openPicker}
                  errors={{ startDate: errors.startDate?.message, dueDate: errors.dueDate?.message }}
                />
              </FieldGroup>

              <FieldGroup label="Assign to">
                <TaskPickerField
                  icon="people-outline"
                  value={form.assignmentSummary}
                  placeholder="Choose who does this task"
                  hint={form.assignmentSummary && form.showAssignmentMode ? modeLabel : undefined}
                  error={assignError}
                  accessibilityLabel={`Assign to: ${form.assignmentSummary ?? "nobody yet"}. Change`}
                  onPress={() => setOpenSelect("assign")}
                />
              </FieldGroup>

              <FieldGroup label="Reviewer (optional)">
                <TaskPickerField
                  icon="shield-checkmark-outline"
                  value={form.reviewerName}
                  placeholder="Only you approve it"
                  accessibilityLabel={`Reviewer: ${form.reviewerName ?? "only you"}. Change`}
                  onClear={form.reviewerId ? () => form.setReviewerId(undefined) : undefined}
                  onPress={() => setOpenSelect("reviewer")}
                />
              </FieldGroup>
            </BottomSheetScrollView>

            <View className="bg-surface px-5 pt-3" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
              <Button label="Create task" icon="add" isLoading={form.isSubmitting} onPress={form.onSubmit} />
            </View>
          </View>
        </BottomSheetModal>

        <AssignTaskSheet
          visible={openSelect === "assign"}
          onClose={closeSelect}
          canPickDepartment={form.canPickDepartment}
          assignTo={form.assignTo}
          onChangeAssignTo={form.setAssignTo}
          audienceSummary={form.audienceSummary}
          department={{
            isVisible: form.showDepartmentField,
            id: form.departmentId,
            name: form.departmentName,
            options: form.departmentOptions,
            isLoading: form.isLoadingDepartments,
            loadError: form.departmentLoadError,
            onSelect: form.selectDepartment,
          }}
          position={{
            id: form.positionId,
            name: form.positionName,
            departmentName: form.positionDepartmentName,
            options: form.positionOptions,
            isLoading: form.isLoadingAudience,
            loadError: form.audienceLoadError,
            error: form.positionError,
            onSelect: form.selectPosition,
          }}
          people={{
            title: form.assigneePickerTitle,
            options: form.assigneeOptions,
            selectedIds: form.selectedAssignees,
            isLoading: form.isLoadingAssignees,
            loadError: form.assigneeLoadError,
            error: errors.assignees?.message,
            onChange: form.setAssignees,
            canSelectAll: form.canSelectAllAssignees,
            selectAllLabel: form.selectAllLabel,
            onSelectAll: form.selectAllAssignees,
          }}
          mode={{
            isVisible: form.showAssignmentMode,
            value: assignmentMode,
            error: errors.assignmentMode?.message,
            onChange: form.setAssignmentMode,
          }}
        />

        <PersonPickerSheet
          visible={openSelect === "reviewer"}
          title="Who else can approve it?"
          onClose={closeSelect}
          people={form.reviewerOptions}
          isLoading={form.isLoadingReviewers}
          selectionMode="single"
          selectedId={form.reviewerId}
          onSelect={(id) => {
            form.setReviewerId(id);
            closeSelect();
          }}
        />

        <SchedulePickerOverlay overlayProps={form.overlayProps} />
      </>
    );
  },
);
