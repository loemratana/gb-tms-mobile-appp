import { Text, View } from "react-native";

import { SkeletonBlock } from "@/shared/ui/Skeleton";
import { StateView } from "@/shared/ui/StateView";
import { SubmissionListItem } from "./SubmissionListItem";
import type { TaskSubmissionResponse } from "@/features/tasks/types/submission.types";

type SubmissionListProps = {
  submissions: TaskSubmissionResponse[] | undefined;
  /** Total across all pages, from the API's PageResponse. */
  totalElements: number | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  emptyTitle: string;
  emptyMessage: string;
  showSubmitter?: boolean;
  onOpenSubmission: (submission: TaskSubmissionResponse) => void;
};

/** Loading / error / empty / list states for the cross-task submission screens. */
export function SubmissionList({
  submissions,
  totalElements,
  isLoading,
  isError,
  onRetry,
  emptyTitle,
  emptyMessage,
  showSubmitter = false,
  onOpenSubmission,
}: SubmissionListProps) {
  if (isLoading) {
    return (
      <View className="gap-3">
        {[0, 1, 2].map((index) => (
          <SkeletonBlock key={index} height={120} radius={16} />
        ))}
      </View>
    );
  }

  if (isError) {
    return (
      <StateView
        variant="error"
        icon="cloud-offline-outline"
        title="Couldn't load submissions"
        actionLabel="Try again"
        onPressAction={onRetry}
        isCompact
      />
    );
  }

  if (!submissions || submissions.length === 0) {
    return (
      <StateView
        variant="empty"
        icon="file-tray-outline"
        title={emptyTitle}
        message={emptyMessage}
      />
    );
  }

  const hasMore = totalElements !== undefined && totalElements > submissions.length;

  return (
    <View className="gap-3">
      {submissions.map((submission) => (
        <SubmissionListItem
          key={submission.id}
          submission={submission}
          showSubmitter={showSubmitter}
          onPress={() => onOpenSubmission(submission)}
        />
      ))}
      {hasMore ? (
        <Text className="py-2 text-center text-label text-fg-faint">
          Showing {submissions.length} of {totalElements}
        </Text>
      ) : null}
    </View>
  );
}
