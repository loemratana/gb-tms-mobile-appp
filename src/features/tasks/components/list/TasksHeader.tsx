import { forwardRef } from "react";
import { Text } from "react-native";
import type { TextInputInstance } from "react-native";

import { IconButton } from "@/shared/ui/IconButton";
import { ScreenHeader } from "@/shared/ui/layout/ScreenHeader";
import { SearchInput } from "@/shared/ui/SearchInput";

type TasksHeaderProps = {
  title?: string;
  activeCount: number;
  overdueCount: number;
  query: string;
  onChangeQuery: (query: string) => void;
  hasActiveFilters?: boolean;
  onPressFilter?: () => void;
  /** Shows a back button — pass it only when the screen was pushed (not a tab root). */
  onBack?: () => void;
};

/** Large title, a one-line workload summary, a plain filter action and the search field. */
export const TasksHeader = forwardRef<TextInputInstance, TasksHeaderProps>(function TasksHeader(
  {
    title = "My Tasks",
    activeCount,
    overdueCount,
    query,
    onChangeQuery,
    hasActiveFilters = false,
    onPressFilter,
    onBack,
  },
  searchRef,
) {
  return (
    <ScreenHeader
      title={title}
      onBack={onBack}
      // The status pills continue the header below; the screen draws one hairline under both.
      subtitle={
        <Text className="mt-0.5 text-caption text-fg-soft" numberOfLines={1}>
          {activeCount} open
          {overdueCount > 0 ? <Text className="font-semibold text-error">{` · ${overdueCount} overdue`}</Text> : null}
        </Text>
      }
      actions={
        <IconButton
          icon="options-outline"
          variant="surface"
          hasIndicator={hasActiveFilters}
          accessibilityLabel={hasActiveFilters ? "Filter tasks, filters applied" : "Filter tasks"}
          onPress={onPressFilter}
        />
      }
    >
      <SearchInput
        ref={searchRef}
        value={query}
        onChangeText={onChangeQuery}
        placeholder="Search tasks"
        accessibilityLabel="Search tasks"
      />
    </ScreenHeader>
  );
});
