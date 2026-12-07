import { View } from "react-native";

import { SubmissionHistory } from "@/features/tasks/components/submissions/SubmissionHistory";
import type { DetailSection, TaskDetailScreenModel } from "@/features/tasks/hooks/useTaskDetailScreen";
import { SegmentedControl, type SegmentOption } from "@/shared/ui/SegmentedControl";
import { SkeletonBlock } from "@/shared/ui/Skeleton";

import { AttachmentsSection } from "./AttachmentsSection";
import { CommentsPreview } from "./CommentsPreview";
import { SubtaskWorkList } from "./SubtaskWorkList";

type TaskDetailSectionsProps = {
  detail: TaskDetailScreenModel;
};

/** "Everything else, one tab at a time": Work (subtasks + submissions), Comments, Files. */
export function TaskDetailSections({ detail }: TaskDetailSectionsProps) {
  const { subtasks, conversation, attachments } = detail;
  const hasSubtasks = subtasks.length > 0;

  const sectionTabs: SegmentOption<DetailSection>[] = [
    { value: "work", label: hasSubtasks ? "Work" : "Submissions" },
    { value: "comments", label: conversation.count > 0 ? `Comments ${conversation.count}` : "Comments" },
    { value: "files", label: attachments.length > 0 ? `Files ${attachments.length}` : "Files" },
  ];

  const renderBody = () => {
    // The lower sections wait for the push animation to finish, so the screen slides in smoothly.
    if (!detail.isScreenSettled) {
      return (
        <View className="gap-3">
          <SkeletonBlock height={14} className="w-1/3" />
          <SkeletonBlock height={64} radius={16} className="w-full" />
        </View>
      );
    }

    if (detail.activeSection === "work") {
      return (
        <View className="gap-6">
          {hasSubtasks ? (
            <SubtaskWorkList
              title={detail.isGroupTask ? "Members" : "Subtasks"}
              subtasks={subtasks}
              allTasks={detail.subtaskTasks}
              onSubtaskPress={detail.actions.openTask}
            />
          ) : null}
          <SubmissionHistory
            submissions={detail.submissions}
            isLoading={detail.isLoadingSubmissions}
            isError={detail.isSubmissionsError}
            onRetry={() => void detail.refetchSubmissions()}
            // With subtasks the tab reads "Work", so the list needs its own title.
            showTitle={hasSubtasks}
          />
        </View>
      );
    }

    if (detail.activeSection === "comments") {
      return (
        <CommentsPreview
          comments={conversation.comments}
          count={conversation.count}
          isLoading={conversation.isLoading}
          currentUserId={conversation.currentUserId}
          roleOf={conversation.roleOf}
          onOpenChat={detail.actions.openChat}
          showTitle={false}
        />
      );
    }

    return (
      <AttachmentsSection
        taskId={detail.id}
        attachments={attachments}
        currentUserId={detail.currentUser?.id}
        canDeleteAny={detail.isManagerView}
      />
    );
  };

  return (
    <View className="rounded-2xl bg-surface p-4">
      <SegmentedControl options={sectionTabs} value={detail.activeSection} onChange={detail.setActiveSection} />
      <View className="mt-4">{renderBody()}</View>
    </View>
  );
}
