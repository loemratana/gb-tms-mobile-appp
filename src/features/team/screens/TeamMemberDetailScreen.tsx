import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";

import { StackHeader } from "@/shared/ui/layout/StackHeader";
import { usePullToRefresh } from "@/shared/hooks/usePullToRefresh";
import { Avatar } from "@/features/users/components/Avatar";
import { Badge } from "@/shared/ui/Badge";
import { IconButton } from "@/shared/ui/IconButton";
import { ModalSheet } from "@/shared/ui/ModalSheet";
import { SectionHeader } from "@/shared/ui/SectionHeader";
import { SkeletonBlock, SkeletonCircle } from "@/shared/ui/Skeleton";
import { StateView } from "@/shared/ui/StateView";
import { getTaskDetailPathForRole } from "@/features/auth/utils/navigation";
import { canViewUserPerformance } from "@/features/auth/utils/permissions";
import { TaskRow, TaskRowSeparator } from "@/features/tasks/components/list/TaskRow";
import { TaskListSkeleton } from "@/features/tasks/components/list/TaskRowSkeleton";
import { componentRadius } from "@/shared/ui/theme";
import { MemberRatingCard } from "@/features/team/components/MemberRatingCard";
import { PerformanceOverview } from "@/features/team/components/PerformanceOverview";
import { useTeamMemberDetail } from "@/features/team/hooks/useTeamMemberDetail";
import { useCurrentUser } from "@/features/users/hooks/useUsers";
import { formatBirthday } from "@/features/celebrations/utils/celebration.utils";
import { useAuthStore } from "@/features/auth/stores/authStore";

/** Loading placeholder shaped like the profile section + task list. */
function MemberDetailSkeleton() {
  return (
    <View className="gap-6">
      <View className="bg-surface px-4 pb-5 pt-3">
        <View className="flex-row items-center gap-4">
          <SkeletonCircle size={72} />
          <View className="flex-1 gap-2">
            <SkeletonBlock height={18} className="w-2/3" />
            <SkeletonBlock height={13} className="w-1/3" />
            <SkeletonBlock height={20} radius={999} className="w-1/2" />
          </View>
        </View>
      </View>
      <View className="gap-3 px-4">
        <SkeletonBlock height={16} className="w-1/3" />
        <View className="bg-surface" style={{ borderRadius: componentRadius.list }}>
          <View className="overflow-hidden" style={{ borderRadius: componentRadius.list }}>
            <TaskListSkeleton count={2} />
          </View>
        </View>
      </View>
    </View>
  );
}

export default function TeamMemberDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: currentUser } = useCurrentUser();
  const viewerRole = useAuthStore((state) => state.user?.role);
  const detail = useTeamMemberDetail(id);
  const pullToRefresh = usePullToRefresh(detail.refresh);
  const { member } = detail;
  const [isRatingVisible, setIsRatingVisible] = useState(false);

  const goBack = () => router.back();
  const openTask = (taskId: string) => {
    if (!viewerRole) return;
    router.push(getTaskDetailPathForRole(viewerRole, taskId));
  };

  if (detail.isLoadingMember) {
    return (
      <View className="flex-1 bg-screen">
        <StackHeader title="Team member" onBack={goBack} />
        <MemberDetailSkeleton />
      </View>
    );
  }

  if (detail.isMemberError || !member) {
    return (
      <View className="flex-1 bg-screen">
        <StackHeader title="Team member" onBack={goBack} />
        <View className="flex-1 justify-center px-4">
          <StateView
            variant={detail.isMemberError ? "error" : "empty"}
            icon={detail.isMemberError ? "cloud-offline-outline" : "person-outline"}
            title={detail.isMemberError ? "Couldn't load this teammate" : "Teammate not found"}
            message={
              detail.isMemberError
                ? "Check your connection and try again."
                : "This person may no longer be on the team."
            }
            actionLabel={detail.isMemberError ? "Try again" : undefined}
            onPressAction={detail.isMemberError ? detail.refetchMember : undefined}
          />
        </View>
      </View>
    );
  }

  const departmentId = member.department?.id;
  const birthday = formatBirthday(member.birthday, member.age);

  return (
    <View className="flex-1 bg-screen">
      <StackHeader
        title="Team member"
        onBack={goBack}
        actions={
          departmentId ? (
            <IconButton
              icon="star"
              variant="brand"
              accessibilityLabel="Star rating"
              onPress={() => setIsRatingVisible(true)}
            />
          ) : null
        }
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={pullToRefresh.isRefreshing} onRefresh={pullToRefresh.onRefresh} />}
      >
        {/* Profile */}
        <View className="bg-surface px-4 pb-5 pt-3">
          {/* Header: avatar + identity */}
          <View className="flex-row items-center gap-4">
            <Avatar name={member.fullName} imageUrl={member.avatarUrl} size={72} />
            <View className="min-w-0 flex-1">
              <Text className="text-display font-bold text-fg" numberOfLines={2}>
                {member.fullName}
              </Text>
              <Text className="mt-0.5 text-body-sm text-fg-soft" numberOfLines={1}>
                {member.position?.name ?? "Team member"}
              </Text>
              <View className="mt-2 flex-row flex-wrap gap-1.5">
                {detail.isMemberManager ? <Badge label="Manager" tone="success" /> : null}
                <Badge label={member.department?.name ?? "No department"} icon="business" />
                {birthday ? <Badge label={`🎂 ${birthday}`} tone="warning" /> : null}
              </View>
            </View>
          </View>
        </View>

        {/* Detailed performance: only for the person themselves or someone with users:view (the server's
            rule). Without that the request is refused, so employees see a teammate's star rating only. */}
        {canViewUserPerformance(currentUser, id) ? (
          <View className="mt-6 px-4">
            <PerformanceOverview title="Performance" userId={id} />
          </View>
        ) : null}

        {/* Assigned tasks */}
        <View className="mt-6 px-4">
          <SectionHeader title="Assigned tasks" meta={String(detail.tasks.length)} />
          {detail.isLoadingTasks ? (
            <View className="bg-surface" style={{ borderRadius: componentRadius.list }}>
              <View className="overflow-hidden" style={{ borderRadius: componentRadius.list }}>
                <TaskListSkeleton count={3} />
              </View>
            </View>
          ) : detail.tasks.length === 0 ? (
            <StateView
              variant="empty"
              title="No tasks assigned"
              message="Nothing on their plate right now."
              isCompact
            />
          ) : (
            // Same rows as the Tasks screen, grouped in one rounded white section.
            <View className="bg-surface" style={{ borderRadius: componentRadius.list }}>
              <View className="overflow-hidden" style={{ borderRadius: componentRadius.list }}>
                {detail.tasks.map((task, index) => (
                  <View key={task.id}>
                    {index > 0 ? <TaskRowSeparator /> : null}
                    <TaskRow task={task} currentUserId={currentUser?.id} onPress={(pressedTask) => openTask(pressedTask.id)} />
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Star rating (header button): their place in their department's monthly / quarterly ranking. */}
      {departmentId ? (
        <ModalSheet visible={isRatingVisible} title="Star rating" onClose={() => setIsRatingVisible(false)}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <MemberRatingCard userId={member.id} departmentId={departmentId} />
          </ScrollView>
        </ModalSheet>
      ) : null}
    </View>
  );
}