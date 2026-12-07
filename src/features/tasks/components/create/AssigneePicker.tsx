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

  return (
    <View>
      <View className="flex-row flex-wrap items-center gap-2">
        {value.map((id) => {
          const employee = employees.find((item) => item.id === id);
          if (!employee) return null;

          return (
            <View
              key={id}
              className="flex-row items-center rounded-full bg-subtle px-2 py-1"
            >
              <Avatar name={employee.name} imageUrl={employee.avatar} size={24} />
              <Text className="ml-1 text-micro font-medium text-fg-sub">
                {employee.name}
              </Text>
              <Pressable
                onPress={() => removeAssignee(id)}
                className="ml-1"
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${employee.name}`}
              >
                <Icon name="close" size={14} color={colors.textMuted} />
              </Pressable>
            </View>
          );
        })}

        <Pressable
          onPress={onOpenPicker}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Add assignee"
          className="h-8 w-8 items-center justify-center rounded-full border border-dashed border-line-strong active:bg-subtle"
        >
          <Icon name="add" size={16} color={colors.textMuted} />
        </Pressable>
      </View>

      {error ? <Text className="mt-1 text-label text-error">{error}</Text> : null}
    </View>
  );
}
