import { View } from "react-native";

import { ChipRow, type ChipOption } from "@/shared/ui/ChipRow";
import type { StatusFilter } from "@/features/tasks/types/taskView.types";
import { palette } from "@/shared/ui/theme";

const STATUS_OPTIONS: ChipOption<StatusFilter>[] = [
  { key: "all", label: "All", get color() { return palette.gray[700]; } },
  { key: "todo", label: "To Do", get color() { return palette.amber[600]; } },
  { key: "in_progress", label: "In Progress", get color() { return palette.blue[600]; } },
  { key: "review", label: "In Review", get color() { return palette.violet[500]; } },
  { key: "done", label: "Done", get color() { return palette.green[600]; } },
  { key: "overdue", label: "Overdue", get color() { return palette.red[600]; } },
  { key: "cancelled", label: "Cancelled", get color() { return palette.gray[500]; } },
];

type StatusFilterChipsProps = {
  active: StatusFilter;
  onChange: (status: StatusFilter) => void;
  counts?: Record<StatusFilter, number>;
};

export function StatusFilterChips({
  active,
  onChange,
  counts,
}: StatusFilterChipsProps) {
  const options = counts
    ? STATUS_OPTIONS.map((option) => ({
        ...option,
        count: counts[option.key],
      }))
    : STATUS_OPTIONS;

  return (
    <View className="pb-3 pt-0.5">
      <ChipRow
        options={options}
        active={active}
        onChange={onChange}
        selectedVariant="solid"
      />
    </View>
  );
}