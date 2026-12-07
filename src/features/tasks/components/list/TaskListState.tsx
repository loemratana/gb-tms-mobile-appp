import { StateView } from "@/shared/ui/StateView";

type TaskListStateProps = {
  variant: "empty" | "error";
  /** Empty because of a search or filter (vs. nothing exists yet); changes the wording. */
  isFiltered?: boolean;
  /** For an unfiltered empty list: what tasks will appear here, e.g. "Tasks assigned to you…". */
  emptyMessage?: string;
  /** Shown as a button under the message, e.g. "Retry" or "Clear filters". */
  actionLabel?: string;
  onPressAction?: () => void;
};

/** Empty / error message for the task list, using the shared StateView. */
export function TaskListState({
  variant,
  isFiltered = true,
  emptyMessage = "Tasks assigned to you will show up here.",
  actionLabel,
  onPressAction,
}: TaskListStateProps) {
  return variant === "empty" ? (
    <StateView
      variant="empty"
      icon="clipboard-outline"
      title={isFiltered ? "No tasks found" : "No tasks yet"}
      message={isFiltered ? "Try a different search, status or filter." : emptyMessage}
      actionLabel={actionLabel}
      onPressAction={onPressAction}
    />
  ) : (
    <StateView
      variant="error"
      title="Couldn't load tasks"
      message="Check your connection and try again."
      actionLabel={actionLabel}
      onPressAction={onPressAction}
    />
  );
}
