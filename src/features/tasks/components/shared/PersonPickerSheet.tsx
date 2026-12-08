import { useState, type ReactNode } from "react";
import { FlatList, Pressable, Text, View } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import { Avatar } from "@/features/users/components/Avatar";
import { Button } from "@/shared/ui/Button";
import { ModalSheet } from "@/shared/ui/ModalSheet";
import type { AssigneeOption } from "@/features/tasks/types/assignee.types";
import { selectionFeedback } from "@/shared/lib/haptics";
import { colors, getAndroidRipple, pressFeedback } from "@/shared/ui/theme";

type BaseProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  people: readonly AssigneeOption[];
  isLoading?: boolean;
  loadError?: string;
};

type SingleSelectProps = BaseProps & {
  selectionMode: "single";
  /** Shown with a check mark, e.g. the current assignee. */
  selectedId?: string;
  /** Picking a person closes the sheet; the caller decides what happens next. */
  onSelect: (id: string) => void;
  /** Optional action under the list, e.g. "Remove reviewer". */
  footer?: ReactNode;
};

type MultiSelectProps = BaseProps & {
  selectionMode: "multiple";
  /** Selection when the sheet opens; changes stay local until Confirm. */
  selectedIds: string[];
  onConfirm: (ids: string[]) => void;
};

type PersonPickerSheetProps = SingleSelectProps | MultiSelectProps;

/**
 * Choose one person (reassign) or several (assign a new task) from a scrollable list.
 * A sheet, not Alert.alert: a department can have dozens of members, and Alert.alert only
 * renders a handful of buttons reliably (Android caps at 3).
 */
export function PersonPickerSheet(props: PersonPickerSheetProps) {
  const { visible, title, onClose, people, isLoading = false, loadError } = props;
  const isMultiple = props.selectionMode === "multiple";
  const initialIds = isMultiple ? props.selectedIds : props.selectedId ? [props.selectedId] : [];

  const [draftIds, setDraftIds] = useState<string[]>(initialIds);
  const [wasVisible, setWasVisible] = useState(visible);
  // Re-seed the draft each time the sheet opens (adjusting state during render, not in an effect).
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setDraftIds(initialIds);
  }

  const handlePress = (id: string) => {
    if (props.selectionMode === "single") {
      props.onSelect(id);
      return;
    }
    setDraftIds((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
  };

  const body = (
    <PersonList
      people={people}
      isLoading={isLoading}
      loadError={loadError}
      selectedIds={draftIds}
      isMultiple={isMultiple}
      onPress={handlePress}
    />
  );

  return (
    <ModalSheet
      visible={visible}
      title={title}
      onClose={onClose}
      footer={
        props.selectionMode === "multiple" ? (
          <Button
            label={draftIds.length > 0 ? `Confirm (${draftIds.length})` : "Confirm"}
            onPress={() => props.onConfirm(draftIds)}
          />
        ) : (
          props.footer
        )
      }
    >
      {body}
    </ModalSheet>
  );
}

type PersonListProps = {
  people: readonly AssigneeOption[];
  selectedIds: readonly string[];
  /** Checkboxes when true, radio buttons otherwise. */
  isMultiple: boolean;
  onPress: (id: string) => void;
  isLoading?: boolean;
  loadError?: string;
  maxHeight?: number;
};

/** People rows with avatar and a check, plus loading / error / empty states. */
export function PersonList({
  people,
  selectedIds,
  isMultiple,
  onPress,
  isLoading = false,
  loadError,
  maxHeight = 360,
}: PersonListProps) {
  return isLoading ? (
    <Text className="py-6 text-center text-caption text-fg-soft">Loading team members…</Text>
  ) : loadError ? (
    <Text className="py-6 text-center text-caption text-error">{loadError}</Text>
  ) : people.length === 0 ? (
    <Text className="py-6 text-center text-caption text-fg-soft">No team members found.</Text>
  ) : (
    <FlatList
      data={people}
      keyExtractor={(item) => item.id}
      style={{ maxHeight }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
      renderItem={({ item }) => {
        const isSelected = selectedIds.includes(item.id);
        return (
          <Pressable
            onPress={() => {
              selectionFeedback();
              onPress(item.id);
            }}
            android_ripple={getAndroidRipple()}
            accessibilityRole={isMultiple ? "checkbox" : "radio"}
            accessibilityState={isMultiple ? { checked: isSelected } : { selected: isSelected }}
            accessibilityLabel={item.name}
            className={`flex-row items-center rounded-xl px-3.5 py-2.5 ${
              isSelected
                ? "bg-brand-subtle"
                : `bg-field ${pressFeedback.showsPressedHighlight ? "active:bg-subtle" : ""}`
            }`}
          >
            <Avatar name={item.name} imageUrl={item.avatar} size={40} />
            <Text
              className={`ml-3 flex-1 text-body-sm font-semibold ${
                isSelected ? "text-brand-strong" : "text-fg"
              }`}
            >
              {item.name}
            </Text>
            <View
              className={`h-5 w-5 items-center justify-center rounded-full ${
                isSelected ? "bg-brand" : "border border-line-strong bg-surface"
              }`}
            >
              {isSelected ? <Icon name="checkmark" size={12} color={colors.textInverse} /> : null}
            </View>
          </Pressable>
        );
      }}
    />
  );
}
