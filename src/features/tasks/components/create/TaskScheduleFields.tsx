import { Pressable, Text, View } from "react-native";

import type { PickerTarget } from "@/features/tasks/hooks/useTaskSchedulePicker";
import { Icon } from "@/shared/ui/Icon";
import { colors, getAndroidRipple, pressFeedback } from "@/shared/ui/theme";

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

function DateCard({
  label,
  value,
  isEmpty,
  hasError,
  onPress,
}: {
  label: string;
  value: string;
  isEmpty: boolean;
  hasError: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      android_ripple={getAndroidRipple()}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      className={`min-h-12 flex-1 flex-row items-center gap-2.5 rounded-xl border px-3.5 py-2 ${hasError ? "border-error bg-error-subtle" : "border-line bg-surface"
        } ${pressFeedback.showsPressedHighlight ? "active:bg-field" : ""}`}
    >
      <Icon
        name="calendar-outline"
        size={16}
        color={hasError ? colors.danger : colors.textMuted}
      />
      <View className="min-w-0 flex-1">
        <Text className="text-micro font-medium text-fg-faint">{label}</Text>
        <Text
          className={`text-caption font-medium ${hasError ? "text-error" : isEmpty ? "text-fg-soft" : "text-fg"
            }`}
          numberOfLines={1}
        >
          {value}
        </Text>
      </View>
    </Pressable>
  );
}

/** Side-by-side start and due date cards for task creation. */
export function TaskScheduleFields({ values, onOpenPicker, errors }: TaskScheduleFieldsProps) {
  const dateErrors = [errors?.startDate, errors?.dueDate].filter(Boolean).join(" · ");

  return (
    <View>
      <View className="flex-row items-center gap-2.5">
        <DateCard
          label="Start"
          value={formatDate(values.startDate)}
          isEmpty={!values.startDate}
          hasError={Boolean(errors?.startDate)}
          onPress={() => onOpenPicker("startDate")}
        />
        <DateCard
          label="Due"
          value={formatDate(values.dueDate)}
          isEmpty={!values.dueDate}
          hasError={Boolean(errors?.dueDate)}
          onPress={() => onOpenPicker("endDate")}
        />
      </View>

      {dateErrors ? (
        <View className="mt-2 flex-row items-center gap-1.5">
          <Icon name="alert-circle" size={14} color={colors.danger} />
          <Text className="flex-1 text-label font-medium text-error">{dateErrors}</Text>
        </View>
      ) : null}
    </View>
  );
}
