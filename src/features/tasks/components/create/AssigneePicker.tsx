import { Pressable, Text, View } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import { Avatar } from "@/features/users/components/Avatar";
import type { AssigneeOption } from "@/features/tasks/types/assignee.types";
import { colors } from "@/shared/ui/theme";

type AssigneePickerProps = {
  employees: readonly AssigneeOption[];
  value: string[];
  onChange: (ids: string[]) => void;
  onOpenPicker: () => void;
  error?: string;
};

/** Multi-assignee selector displaying removable chips cleanly on the card surface. */
export function AssigneePicker({
  employees,
  value,
  onChange,
  onOpenPicker,
  error,
}: AssigneePickerProps) {
  const removeAssignee = (id: string) => {
    onChange(value.filter((item) => item !== id));
  };

  const selectedEmployees = value
    .map((id) => employees.find((item) => item.id === id))
    .filter((item): item is AssigneeOption => Boolean(item));

  return (
    <View>
      <View className="flex-row flex-wrap items-center gap-2">
        {selectedEmployees.map((employee) => (
          <View
            key={employee.id}
            className="flex-row items-center gap-1.5 rounded-full border border-line bg-field py-1 pl-1 pr-2.5"
          >
            <Avatar name={employee.name} imageUrl={employee.avatar} size={24} />
            <Text className="max-w-[140px] text-micro font-semibold text-fg-sub" numberOfLines={1}>
              {employee.name}
            </Text>
            <Pressable
              onPress={() => removeAssignee(employee.id)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${employee.name}`}
            >
              <Icon name="close" size={13} color={colors.textMuted} />
            </Pressable>
          </View>
        ))}

        <Pressable
          onPress={onOpenPicker}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={selectedEmployees.length > 0 ? "Add assignee" : "Choose assignees"}
          className="flex-row items-center gap-1.5 rounded-full bg-brand-subtle px-3 py-1.5 active:opacity-80"
        >
          <Icon
            name={selectedEmployees.length > 0 ? "add" : "person-add-outline"}
            size={14}
            color={colors.brandStrong}
          />
          <Text className="text-micro font-semibold text-brand-strong">
            {selectedEmployees.length > 0 ? "Add" : "Choose assignees"}
          </Text>
        </Pressable>
      </View>

      {error ? (
        <View className="mt-2 flex-row items-center gap-1.5">
          <Icon name="alert-circle" size={14} color={colors.danger} />
          <Text className="flex-1 text-label font-medium text-error">{error}</Text>
        </View>
      ) : null}
    </View>
  );
}
