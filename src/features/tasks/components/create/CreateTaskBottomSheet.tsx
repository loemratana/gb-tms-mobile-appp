import { BottomSheetModal, BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { Controller } from "react-hook-form";
import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  ExpandableSheetBackground,
  ExpandableSheetHandle,
  useSheetBackdrop,
} from "@/shared/ui/BottomSheet";
import { Button } from "@/shared/ui/Button";
import { FormField, FormSection } from "@/shared/ui/FormField";
import { TextField } from "@/shared/ui/TextField";
import { OptionPickerSheet } from "@/features/tasks/components/shared/OptionPickerSheet";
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
import { ASSIGN_TARGET_OPTIONS, MODE_OPTIONS, PRIORITY_PICKER_OPTIONS } from "@/features/tasks/utils/createTaskOptions";

import { AssigneePicker } from "./AssigneePicker";
import { AudienceNotice } from "./AudienceNotice";
import { CreateTaskSelectField } from "./CreateTaskSelectField";
import { CreateTaskSheetHeader } from "./CreateTaskSheetHeader";
import { TaskScheduleFields } from "./TaskScheduleFields";

export type { CreateTaskBottomSheetRef };

export const CreateTaskBottomSheet = forwardRef<CreateTaskBottomSheetRef>(
  function CreateTaskBottomSheet(_, ref) {
    const insets = useSafeAreaInsets();

    const {
      sheetRef,
      snapPoints,
      animationConfigs,
      control,
      errors,
      isSubmitting,
      hasChanges,
      requestClose,
      startDate,
      dueDate,
      priority,
      setPriority,
      assignmentMode,
      setAssignmentMode,
      selectedAssignees,
      setAssignees,
      assigneeOptions,
      isLoadingAssignees,
      assigneeLoadError,
      showAssignmentMode,
      canSelectAllAssignees,
      selectAllAssignees,
      selectAllLabel,
      assigneePickerTitle,
      canPickDepartment,
      showDepartmentField,
      departmentName,
      departmentOptions,
      isLoadingDepartments,
      departmentLoadError,
      departmentPickerVisible,
      openDepartmentPicker,
      closeDepartmentPicker,
      selectDepartment,
      departmentId,
      assignTo,
      setAssignTo,
      audienceSummary,
      isLoadingAudience,
      audienceLoadError,
      positionId,
      positionName,
      positionDepartmentName,
      positionOptions,
      positionError,
      positionPickerVisible,
      openPositionPicker,
      closePositionPicker,
      selectPosition,
      openPicker,
      overlayProps,
      onSubmit,
    } = useCreateTaskForm(ref);

    // Once something is entered, a backdrop tap asks before discarding instead of closing.
    const renderBackdrop = useSheetBackdrop(!isSubmitting, hasChanges ? requestClose : undefined);

    // Which select dropdown is open (only one at a time).
    const [openSelect, setOpenSelect] = useState<"priority" | "assignTo" | "mode" | "assignees" | null>(null);
    const deptTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearPendingDepartmentPicker = useCallback(() => {
      if (deptTimerRef.current !== null) {
        clearTimeout(deptTimerRef.current);
        deptTimerRef.current = null;
      }
    }, []);

    useEffect(() => clearPendingDepartmentPicker, [clearPendingDepartmentPicker]);

    const scheduleOpenDepartmentPicker = useCallback(() => {
      clearPendingDepartmentPicker();
      // Give the "Assign to" Modal time to dismiss on UIKit before presenting the department Modal.
      deptTimerRef.current = setTimeout(
        () => {
          deptTimerRef.current = null;
          openDepartmentPicker();
        },
        Platform.OS === "ios" ? 320 : 50,
      );
    }, [clearPendingDepartmentPicker, openDepartmentPicker]);
    const assignTargetOption =
      ASSIGN_TARGET_OPTIONS.find((option) => option.value === assignTo) ?? ASSIGN_TARGET_OPTIONS[0];
    const selectedPriorityOption = PRIORITY_PICKER_OPTIONS.find((option) => option.value === priority);
    const selectedModeOption = MODE_OPTIONS.find((option) => option.value === assignmentMode);

    return (
      <>
        <BottomSheetModal
          ref={sheetRef}
          index={0}
          snapPoints={snapPoints}
          animationConfigs={animationConfigs}
          enableDynamicSizing={false}
          // Swiping away would silently lose what was typed; the close button asks first.
          enablePanDownToClose={!hasChanges && !isSubmitting}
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
            <CreateTaskSheetHeader topInset={insets.top} onClose={requestClose} />

            <BottomSheetScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled
              style={{ flex: 1 }}
              contentContainerStyle={{
                paddingHorizontal: 20,
                paddingTop: 0,
                paddingBottom: 24,
                flexGrow: 1,
              }}
            >
              <FormSection title="What">
                <FormField label="Title" error={errors.title?.message}>
                  <Controller
                    control={control}
                    name="title"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextField
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        placeholder="e.g. Update sprint board"
                        maxLength={TASK_TITLE_MAX_LENGTH}
                        accessibilityLabel="Title"
                        isInvalid={Boolean(errors.title)}
                      />
                    )}
                  />
                </FormField>

                <FormField label="Description" isOptional error={errors.description?.message}>
                  <Controller
                    control={control}
                    name="description"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextField
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        placeholder="Details, links, what done looks like…"
                        multiline
                        maxLength={TASK_DESCRIPTION_MAX_LENGTH}
                        accessibilityLabel="Description"
                        isInvalid={Boolean(errors.description)}
                      />
                    )}
                  />
                </FormField>

                <FormField label="Priority" error={errors.priority?.message}>
                  <CreateTaskSelectField
                    icon="flag"
                    iconColor={selectedPriorityOption?.iconColor}
                    value={selectedPriorityOption?.label}
                    placeholder="Choose a priority"
                    accessibilityLabel={`Priority: ${selectedPriorityOption?.label ?? "none selected"}. Change`}
                    onPress={() => setOpenSelect("priority")}
                  />
                </FormField>
              </FormSection>

              <FormSection title="Who">
                {canPickDepartment ? (
                  <FormField label="Assign to">
                    <CreateTaskSelectField
                      icon={assignTargetOption.icon ?? "people-outline"}
                      value={assignTargetOption.label}
                      placeholder="Choose who gets this task"
                      accessibilityLabel={`Assign to: ${assignTargetOption.label}. Change`}
                      onPress={() => setOpenSelect("assignTo")}
                    />
                  </FormField>
                ) : null}

                {showDepartmentField ? (
                  <FormField
                    label={assignTo === "DEPARTMENT" ? "Which department?" : "Filed under department"}
                    hint={
                      assignTo === "PEOPLE"
                        ? "You don't belong to a department, so choose which one this task is filed under."
                        : undefined
                    }
                  >
                    <CreateTaskSelectField
                      icon="business-outline"
                      value={departmentName}
                      placeholder="Choose a department"
                      accessibilityLabel={`Department: ${departmentName ?? "none selected"}. Change department`}
                      onPress={openDepartmentPicker}
                    />
                  </FormField>
                ) : null}

                {assignTo === "POSITION" ? (
                  <FormField label="Which position?" error={positionError}>
                    <CreateTaskSelectField
                      icon="briefcase-outline"
                      value={positionName ? `${positionName} · ${positionDepartmentName ?? ""}` : undefined}
                      placeholder="Choose a position"
                      accessibilityLabel={`Position: ${positionName ?? "none selected"}. Change position`}
                      onPress={openPositionPicker}
                    />
                  </FormField>
                ) : null}

                {audienceSummary ? <AudienceNotice summary={audienceSummary} /> : null}

                {assignTo === "PEOPLE" ? (
                  <FormField
                    label="Assignees"
                    error={errors.assignees?.message}
                    action={
                      canSelectAllAssignees ? (
                        <Pressable onPress={selectAllAssignees} hitSlop={8} accessibilityRole="button">
                          <Text className="text-label font-semibold text-brand-strong">{selectAllLabel}</Text>
                        </Pressable>
                      ) : null
                    }
                  >
                    <AssigneePicker
                      employees={assigneeOptions}
                      value={selectedAssignees}
                      onChange={setAssignees}
                      onOpenPicker={() => setOpenSelect("assignees")}
                      error={errors.assignees?.message}
                    />
                  </FormField>
                ) : null}

                {showAssignmentMode ? (
                  <FormField label="How should they work on it?" error={errors.assignmentMode?.message}>
                    <CreateTaskSelectField
                      icon={selectedModeOption?.icon ?? "person-outline"}
                      value={selectedModeOption?.label}
                      placeholder="Choose how they work on it"
                      accessibilityLabel={`Work mode: ${selectedModeOption?.label ?? "none selected"}. Change`}
                      onPress={() => setOpenSelect("mode")}
                    />
                    {selectedModeOption?.description ? (
                      <Text className="mt-1.5 px-1 text-label text-fg-soft">
                        {selectedModeOption.description}
                      </Text>
                    ) : null}
                  </FormField>
                ) : null}
              </FormSection>

              <FormSection title="When">
                <TaskScheduleFields
                  values={{ startDate, dueDate }}
                  onOpenPicker={openPicker}
                  errors={{
                    startDate: errors.startDate?.message,
                    dueDate: errors.dueDate?.message,
                  }}
                />
              </FormSection>
            </BottomSheetScrollView>

            <View
              className="border-t border-line-soft bg-surface px-5 pt-3"
              style={{ paddingBottom: Math.max(insets.bottom, 8) }}
            >
              <Button label="Create task" icon="add" isLoading={isSubmitting} onPress={onSubmit} />
            </View>
          </View>
        </BottomSheetModal>

        {canPickDepartment ? (
          <OptionPickerSheet
            visible={departmentPickerVisible}
            title="Which department?"
            options={departmentOptions}
            value={departmentId}
            isLoading={isLoadingDepartments}
            loadingText="Loading departments…"
            loadError={departmentLoadError}
            emptyText="No active departments found."
            onSelect={selectDepartment}
            onClose={closeDepartmentPicker}
          />
        ) : null}

        {canPickDepartment ? (
          <PersonPickerSheet
            visible={positionPickerVisible}
            title="Assign to everyone in"
            onClose={closePositionPicker}
            people={positionOptions}
            isLoading={isLoadingAudience}
            loadError={audienceLoadError}
            selectionMode="single"
            selectedId={positionId}
            onSelect={selectPosition}
          />
        ) : null}

        <OptionPickerSheet
          visible={openSelect === "priority"}
          title="Priority"
          options={PRIORITY_PICKER_OPTIONS}
          value={priority}
          onSelect={(value) => {
            setPriority(value);
            setOpenSelect(null);
          }}
          onClose={() => setOpenSelect(null)}
        />

        {canPickDepartment ? (
          <OptionPickerSheet
            visible={openSelect === "assignTo"}
            title="Assign to"
            options={ASSIGN_TARGET_OPTIONS}
            value={assignTo}
            onSelect={(target) => {
              setAssignTo(target);
              setOpenSelect(null);
              if (target === "DEPARTMENT") {
                scheduleOpenDepartmentPicker();
              }
            }}
            onClose={() => setOpenSelect(null)}
          />
        ) : null}

        <OptionPickerSheet
          visible={openSelect === "mode"}
          title="How should they work on it?"
          options={MODE_OPTIONS}
          value={assignmentMode}
          onSelect={(mode) => {
            setAssignmentMode(mode);
            setOpenSelect(null);
          }}
          onClose={() => setOpenSelect(null)}
        />

        <PersonPickerSheet
          visible={openSelect === "assignees"}
          title={assigneePickerTitle}
          onClose={() => setOpenSelect(null)}
          people={assigneeOptions}
          isLoading={isLoadingAssignees}
          loadError={assigneeLoadError}
          selectionMode="multiple"
          selectedIds={selectedAssignees}
          onConfirm={(ids) => {
            setAssignees(ids);
            setOpenSelect(null);
          }}
        />

        <SchedulePickerOverlay overlayProps={overlayProps} />
      </>
    );
  },
);
