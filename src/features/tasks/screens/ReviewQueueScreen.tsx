import { useRouter } from "expo-router";
import { Text, View } from "react-native";

import { StackHeader } from "@/shared/ui/layout/StackHeader";
import { Screen } from "@/shared/ui/layout/Screen";
import { SubmissionList } from "@/features/tasks/components/submissions/SubmissionList";
import { usePendingReviewSubmissions } from "@/features/tasks/hooks/useSubmissions";
import { getTaskDetailPathForRole } from "@/features/auth/utils/navigation";
import { useAuthStore } from "@/features/auth/stores/authStore";
import { useRefetchOnFocus } from "@/shared/hooks/useRefetchOnFocus";

const PAGE_SIZE = 50;

/**
 * Submissions waiting for the current user's review, oldest first (GET /submissions/pending-review):
 * work on tasks they created or were named reviewer of, whatever their role. Their own submissions
 * never appear. Approve / Reject happen on the task screen.
 */
export default function ReviewQueueScreen() {
  const router = useRouter();
  const role = useAuthStore((state) => state.user?.role);
  const { data, isLoading, isError, refetch } = usePendingReviewSubmissions({ size: PAGE_SIZE });
  useRefetchOnFocus(refetch);

  return (
    <Screen header={<StackHeader title="Review queue" onBack={() => router.back()} />} onRefresh={refetch}>
      <View className="mb-4 px-1">
        <Text className="text-caption text-fg-soft">
          Oldest first. Open a submission to see its files and approve or reject it.
        </Text>
      </View>
      <SubmissionList
        submissions={data?.content}
        totalElements={data?.totalElements}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => void refetch()}
        emptyTitle="Nothing to review"
        emptyMessage="When someone submits work on a task you created, it waits here for your review."
        showSubmitter
        onOpenSubmission={(submission) => {
          if (role) router.push(getTaskDetailPathForRole(role, submission.taskId));
        }}
      />
    </Screen>
  );
}
