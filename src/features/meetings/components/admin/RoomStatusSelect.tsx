import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { OptionPickerSheet, type PickerOption } from "@/features/tasks/components/shared/OptionPickerSheet";
import type { RoomStatus } from "@/features/meetings/types/meeting.types";
import { ROOM_STATUS_META, ROOM_STATUSES } from "@/features/meetings/utils/roomStatus";
import { Icon } from "@/shared/ui/Icon";
import { colors, toneColors } from "@/shared/ui/theme";

const STATUS_ICON = {
  ACTIVE: "checkmark-circle",
  MAINTENANCE: "construct-outline",
  INACTIVE: "close-circle",
} as const satisfies Record<RoomStatus, PickerOption<RoomStatus>["icon"]>;

type RoomStatusSelectProps = {
  value: RoomStatus;
  onChange: (status: RoomStatus) => void;
};

/**
 * Select field for a room's status, styled like the form's text fields. Opens a list of the three
 * statuses, each with what it means for booking.
 */
export function RoomStatusSelect({ value, onChange }: RoomStatusSelectProps) {
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const meta = ROOM_STATUS_META[value];

  // Built on render: the tone colours follow the light/dark scheme.
  const options: PickerOption<RoomStatus>[] = ROOM_STATUSES.map((status) => ({
    value: status,
    label: ROOM_STATUS_META[status].label,
    description: ROOM_STATUS_META[status].hint,
    icon: STATUS_ICON[status],
    iconColor: toneColors[ROOM_STATUS_META[status].tone].color,
  }));

  const handleSelect = (status: RoomStatus) => {
    onChange(status);
    setIsPickerVisible(false);
  };

  return (
    <>
      <Pressable
        onPress={() => setIsPickerVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={`Status: ${meta.label}`}
        accessibilityHint="Opens the list of statuses"
        className="h-12 flex-row items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5 active:bg-field"
      >
        <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: toneColors[meta.tone].color }} />
        <Text className="min-w-0 flex-1 text-body font-medium text-fg" numberOfLines={1}>
          {meta.label}
        </Text>
        <Icon name="chevron-down" size={18} color={colors.textMuted} />
      </Pressable>

      <OptionPickerSheet
        visible={isPickerVisible}
        title="Room status"
        options={options}
        value={value}
        onSelect={handleSelect}
        onClose={() => setIsPickerVisible(false)}
      />
    </>
  );
}
