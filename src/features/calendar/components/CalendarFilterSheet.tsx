import { Text, View } from "react-native";

import type { CalendarItemFilter } from "@/features/calendar/utils/calendarTasks";
import { Button } from "@/shared/ui/Button";
import { ModalSheet } from "@/shared/ui/ModalSheet";
import { SegmentedControl } from "@/shared/ui/SegmentedControl";
import { colors, toneColors, type Tone } from "@/shared/ui/theme";

const FILTER_OPTIONS: { value: CalendarItemFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "tasks", label: "Tasks" },
  { value: "meetings", label: "Meetings" },
];

/** What each dot in the month grid and edge on a row means, in the order they're drawn. */
const STATUS_KEY: { tone: Tone; label: string }[] = [
  { tone: "error", label: "Overdue" },
  { tone: "warning", label: "To do" },
  { tone: "info", label: "In progress" },
  { tone: "violet", label: "Review" },
  { tone: "success", label: "Done" },
];

type CalendarFilterSheetProps = {
  visible: boolean;
  value: CalendarItemFilter;
  onChange: (value: CalendarItemFilter) => void;
  onClose: () => void;
};

/** The calendar's options, opened from the header: what to show, and what the colours mean. */
export function CalendarFilterSheet({ visible, value, onChange, onClose }: CalendarFilterSheetProps) {
  return (
    <ModalSheet
      visible={visible}
      title="Calendar options"
      onClose={onClose}
      footer={<Button label="Done" onPress={onClose} />}
    >
      <Text className="mb-2 text-label font-semibold uppercase tracking-wide text-fg-soft">Show</Text>
      <SegmentedControl options={FILTER_OPTIONS} value={value} onChange={onChange} />

      <Text className="mb-2 mt-6 text-label font-semibold uppercase tracking-wide text-fg-soft">Colours</Text>
      <View className="flex-row flex-wrap rounded-2xl bg-subtle px-3 py-2">
        {STATUS_KEY.map((item) => (
          <View key={item.tone} className="w-1/2 flex-row items-center gap-2 py-1.5">
            <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: toneColors[item.tone].color }} />
            <Text className="text-caption text-fg">{item.label}</Text>
          </View>
        ))}
        <View className="w-1/2 flex-row items-center gap-2 py-1.5">
          <View className="h-2.5 w-2.5 rounded-full border-[1.5px]" style={{ borderColor: colors.brand }} />
          <Text className="text-caption text-fg">Meeting</Text>
        </View>
      </View>
    </ModalSheet>
  );
}
