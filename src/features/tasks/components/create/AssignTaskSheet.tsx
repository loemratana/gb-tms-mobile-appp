import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { Button } from "@/shared/ui/Button";
import { ModalSheet } from "@/shared/ui/ModalSheet";
import { SegmentedControl, type SegmentOption } from "@/shared/ui/SegmentedControl";
import { OptionList, type PickerOption } from "@/features/tasks/components/shared/OptionPickerSheet";
import { PersonList } from "@/features/tasks/components/shared/PersonPickerSheet";
import { ASSIGN_TARGET_OPTIONS, MODE_OPTIONS } from "@/features/tasks/utils/createTaskOptions";

import { AssigneePicker } from "./AssigneePicker";
import { AudienceNotice } from "./AudienceNotice";
import { CreateTaskSelectField } from "./CreateTaskSelectField";

import type { AssignTarget } from "@/features/tasks/hooks/useCreateTaskForm";
import type { AssigneeOption } from "@/features/tasks/types/assignee.types";
import type { AssignmentMode } from "@/features/tasks/types/task.types";
import type { AudienceSummary } from "@/features/tasks/utils/taskAudience";

type AssignStep = "main" | "department" | "position" | "people";

const TARGET_SEGMENTS: SegmentOption<AssignTarget>[] = [
  { value: "PEOPLE", label: "People" },
  { value: "DEPARTMENT", label: "Department" },
  { value: "POSITION", label: "Position" },
];

type AssignTaskSheetProps = {
  visible: boolean;
  onClose: () => void;
  /** Admins can hand a task to a whole department or position; everyone else picks people. */
  canPickDepartment: boolean;
  assignTo: AssignTarget;
  onChangeAssignTo: (target: AssignTarget) => void;
  audienceSummary: AudienceSummary | undefined;
  department: {
    isVisible: boolean;
    id: string | undefined;
    name: string | undefined;
    options: readonly PickerOption<string>[];
    isLoading: boolean;
    loadError: string | undefined;
    onSelect: (id: string) => void;
  };
  position: {
    id: string | undefined;
    name: string | undefined;
    departmentName: string | undefined;
    options: readonly PickerOption<string>[];
    isLoading: boolean;
    loadError: string | undefined;
    error: string | undefined;
    onSelect: (id: string) => void;
  };
  people: {
    title: string;
    options: readonly AssigneeOption[];
    selectedIds: string[];
    isLoading: boolean;
    loadError: string | undefined;
    error: string | undefined;
    onChange: (ids: string[]) => void;
    canSelectAll: boolean;
    selectAllLabel: string;
    onSelectAll: () => void;
  };
  mode: {
    isVisible: boolean;
    value: AssignmentMode;
    error: string | undefined;
    onChange: (mode: AssignmentMode) => void;
  };
};

/**
 * Everything about who gets a task, in one sheet opened from the create form's "Assign to" row.
 * Department, position and people lists open as steps inside this sheet (with a back arrow)
 * instead of a second modal, which iOS won't reliably stack.
 */
export function AssignTaskSheet({
  visible,
  onClose,
  canPickDepartment,
  assignTo,
  onChangeAssignTo,
  audienceSummary,
  department,
  position,
  people,
  mode,
}: AssignTaskSheetProps) {
  const [step, setStep] = useState<AssignStep>("main");
  const [wasVisible, setWasVisible] = useState(visible);
  // Always open on the overview (adjusting state during render, not in an effect).
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setStep("main");
  }

  const backToMain = () => setStep("main");

  const handleChangeTarget = (target: AssignTarget) => {
    onChangeAssignTo(target);
    // Go straight to the list the new choice needs, so it's one tap instead of two.
    if (target === "DEPARTMENT" && !department.id) setStep("department");
    if (target === "POSITION" && !position.id) setStep("position");
  };

  const togglePerson = (id: string) => {
    const ids = people.selectedIds;
    people.onChange(ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);
  };

  if (step === "department") {
    return (
      <ModalSheet visible={visible} title="Choose department" onClose={onClose} onBack={backToMain}>
        <OptionList
          options={department.options}
          value={department.id}
          isLoading={department.isLoading}
          loadingText="Loading departments…"
          loadError={department.loadError}
          emptyText="No active departments found."
          maxHeight={520}
          onSelect={(id) => {
            department.onSelect(id);
            backToMain();
          }}
        />
      </ModalSheet>
    );
  }

  if (step === "position") {
    return (
      <ModalSheet visible={visible} title="Choose position" onClose={onClose} onBack={backToMain}>
        <OptionList
          options={position.options}
          value={position.id}
          isLoading={position.isLoading}
          loadingText="Loading positions…"
          loadError={position.loadError}
          emptyText="No positions found."
          maxHeight={520}
          onSelect={(id) => {
            position.onSelect(id);
            backToMain();
          }}
        />
      </ModalSheet>
    );
  }

  if (step === "people") {
    const count = people.selectedIds.length;
    return (
      <ModalSheet
        visible={visible}
        title={people.title}
        onClose={onClose}
        onBack={backToMain}
        footer={<Button label={count > 0 ? `Done (${count})` : "Done"} onPress={backToMain} />}
      >
        <PersonList
          people={people.options}
          selectedIds={people.selectedIds}
          isMultiple
          isLoading={people.isLoading}
          loadError={people.loadError}
          maxHeight={480}
          onPress={togglePerson}
        />
      </ModalSheet>
    );
  }

  const targetDescription = ASSIGN_TARGET_OPTIONS.find((option) => option.value === assignTo)?.description;

  return (
    <ModalSheet
      visible={visible}
      title="Assign task"
      onClose={onClose}
      footer={<Button label="Done" onPress={onClose} />}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 20, paddingBottom: 4 }}>
        {canPickDepartment ? (
          <View>
            <SectionLabel>Assign to</SectionLabel>
            <SegmentedControl options={TARGET_SEGMENTS} value={assignTo} onChange={handleChangeTarget} />
            {targetDescription ? (
              <Text className="mt-2 text-label text-fg-faint">{targetDescription}</Text>
            ) : null}
          </View>
        ) : null}

        {department.isVisible || assignTo === "POSITION" ? (
          <View className="gap-2.5">
            <View className="overflow-hidden rounded-xl border border-line">
              {department.isVisible ? (
                <CreateTaskSelectField
                  icon="business-outline"
                  label={assignTo === "DEPARTMENT" ? "Department" : "Filed under"}
                  value={department.name}
                  placeholder="Choose"
                  hint={
                    assignTo === "PEOPLE"
                      ? "You don't belong to a department, so choose which one this task is filed under."
                      : undefined
                  }
                  accessibilityLabel={`Department: ${department.name ?? "none selected"}. Change department`}
                  onPress={() => setStep("department")}
                />
              ) : null}
              {assignTo === "POSITION" ? (
                <CreateTaskSelectField
                  icon="briefcase-outline"
                  label="Position"
                  value={position.name ? `${position.name} · ${position.departmentName ?? ""}` : undefined}
                  placeholder="Choose"
                  error={position.error}
                  accessibilityLabel={`Position: ${position.name ?? "none selected"}. Change position`}
                  onPress={() => setStep("position")}
                />
              ) : null}
            </View>
            {audienceSummary ? <AudienceNotice summary={audienceSummary} /> : null}
          </View>
        ) : null}

        {assignTo === "PEOPLE" ? (
          <View>
            <View className="mb-2.5 flex-row items-center justify-between gap-2">
              <SectionLabel isFlush>
                People{people.selectedIds.length > 0 ? ` · ${people.selectedIds.length}` : ""}
              </SectionLabel>
              {people.canSelectAll ? (
                <Pressable onPress={people.onSelectAll} hitSlop={8} accessibilityRole="button">
                  <Text className="text-label font-semibold text-brand-strong">{people.selectAllLabel}</Text>
                </Pressable>
              ) : null}
            </View>
            {people.loadError ? (
              <Text className="text-label font-medium text-error">{people.loadError}</Text>
            ) : (
              <AssigneePicker
                employees={people.options}
                value={people.selectedIds}
                onChange={people.onChange}
                onOpenPicker={() => setStep("people")}
                error={people.error}
              />
            )}
          </View>
        ) : null}

        {mode.isVisible ? (
          <View>
            <SectionLabel>How should they work on it?</SectionLabel>
            <OptionList options={MODE_OPTIONS} value={mode.value} onSelect={mode.onChange} />
            {mode.error ? <Text className="mt-1.5 text-label font-medium text-error">{mode.error}</Text> : null}
          </View>
        ) : null}
      </ScrollView>
    </ModalSheet>
  );
}

function SectionLabel({ children, isFlush = false }: { children: ReactNode; isFlush?: boolean }) {
  return (
    <Text className={`text-micro font-bold uppercase tracking-wider text-fg-faint ${isFlush ? "" : "mb-2.5"}`}>
      {children}
    </Text>
  );
}
