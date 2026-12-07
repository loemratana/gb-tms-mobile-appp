import { Pressable, Text, View } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import { FormField } from "@/shared/ui/FormField";
import type { PickerTarget } from "@/features/tasks/hooks/useTaskSchedulePicker";
import { colors } from "@/shared/ui/theme";

/** The task's dates, "YYYY-MM-DD". The API stores dates only — tasks have no times. */
export type TaskDateValues = {
  startDate: string;
  dueDate: string;
};

type TaskScheduleFieldsProps = {
  values: TaskDateValues;
  onOpenPicker: (target: PickerTarget) => void;
  errors?: { startDate?: string; dueDate?: string };
};

function formatDate(dateKey: string) {
  if (!dateKey) return "Pick a date";
  return new Date(`${dateKey}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function DateFieldButton({
  label,
  value,
  hasError,
  onPress,
}: {
  label: string;
  value: string;
  hasError: boolean;
  onPress: () => void;
}) {
  return (
    <View style={{ flex: 1 }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        style={({ pressed }) => ({
          minHeight: 48,
          flexDirection: "row",
          alignItems: "center",
          borderRadius: 12,
          borderWidth: 1,
          borderColor: hasError ? colors.danger : colors.border,
          backgroundColor: colors.inputBg,
          paddingHorizontal: 12,
          opacity: pressed ? 0.75 : 1,
        })}
      >
        <Icon name="calendar-outline" size={16} color={colors.textMuted} />
        <View style={{ marginLeft: 8, flex: 1, minWidth: 0 }}>
          <Text className="text-micro font-medium text-fg-faint">{label}</Text>
          <Text className="text-caption text-fg" numberOfLines={1}>
            {value}
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

/** Start date → due date for a new task (the API's `startDate` / `dueDate`). */
export function TaskScheduleFields({ values, onOpenPicker, errors }: TaskScheduleFieldsProps) {
  // Both can be wrong at once (e.g. neither picked), so show both rather than only the first.
  const dateErrors = [errors?.startDate, errors?.dueDate].filter(Boolean).join(" · ");
  return (
    <FormField label="Dates" error={dateErrors || undefined}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <DateFieldButton
          label="Start"
          value={formatDate(values.startDate)}
          hasError={Boolean(errors?.startDate)}
          onPress={() => onOpenPicker("startDate")}
        />
        <Icon name="arrow-forward" size={16} color={colors.textSubtle} />
        <DateFieldButton
          label="Due"
          value={formatDate(values.dueDate)}
          hasError={Boolean(errors?.dueDate)}
          onPress={() => onOpenPicker("endDate")}
        />
      </View>
    </FormField>
  );
}
