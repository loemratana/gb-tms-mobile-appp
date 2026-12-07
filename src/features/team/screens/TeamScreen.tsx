import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SectionHeader } from "@/shared/ui/SectionHeader";
import { StateView } from "@/shared/ui/StateView";
import { Tabs, type TabOption } from "@/shared/ui/Tabs";
import { canAccessManagerArea, getTeamMemberPathForRole } from "@/features/auth/utils/navigation";
import { TeamHeader } from "@/features/team/components/TeamHeader";
import { TeamListSkeleton } from "@/features/team/components/TeamListSkeleton";
import { TeamMemberRow } from "@/features/team/components/TeamMemberRow";
import { TeamState } from "@/features/team/components/TeamState";
import { useTeamPerformance } from "@/features/team/hooks/useTeamPerformance";
import { useTeamRoster, type TeamScope } from "@/features/team/hooks/useTeamRoster";
import type { TeamRosterMember } from "@/features/team/types/team.types";
import { formatSelection } from "@/features/team/utils/leaderboardPeriod";
import { sortByPerformance } from "@/features/team/utils/teamPerformance";
import { useCurrentUser } from "@/features/users/hooks/useUsers";
import { useBackAction } from "@/shared/hooks/useBackAction";
import { useAuthStore } from "@/features/auth/stores/authStore";

const SCOPE_TABS: TabOption<TeamScope>[] = [
  { value: "department", label: "Teammates" },
  { value: "directReports", label: "Direct reports" },
];

type TeamScreenProps = {
  bottomInset?: number;
};

export default function TeamScreen({ bottomInset }: TeamScreenProps) {
  const router = useRouter();
  const role = useAuthStore((state) => state.user?.role);
  const insets = useSafeAreaInsets();
  const backAction = useBackAction();
  // Managers can narrow the list to the people who report to them; everyone else sees the department.
  const isManager = role ? canAccessManagerArea(role) : false;
  const [scope, setScope] = useState<TeamScope>("department");
  const isReportsScope = isManager && scope === "directReports";
  const roster = useTeamRoster(isReportsScope ? "directReports" : "department");
  const { data: me } = useCurrentUser();
  // Rankings are per department, so performance shows only for viewers who belong to one.
  // This month's ranking (last month while nobody is rated yet); direct reports sit in the viewer's
  // department, so it covers both tabs.
  const hasPerformance = Boolean(me?.department?.id);
  const performance = useTeamPerformance(hasPerformance);
  const members = useMemo(
    () => sortByPerformance(roster.visibleMembers, performance.entriesByUserId),
    [roster.visibleMembers, performance.entriesByUserId],
  );

  const openMemberById = (memberId: string) => {
    if (!role) return;
    router.push(getTeamMemberPathForRole(role, memberId));
  };
  const openMember = (member: TeamRosterMember) => openMemberById(member.id);
  const refresh = () => {
    void roster.refresh();
    if (hasPerformance) performance.refetch();
  };

  const contentStyle = { paddingTop: 16, paddingBottom: bottomInset ?? insets.bottom + 16 };
  const refreshControl = <RefreshControl refreshing={roster.isRefreshing} onRefresh={refresh} />;

  const header = (
    <>
      <TeamHeader
        title={roster.team.title}
        countNoun={isReportsScope ? "direct report" : "member"}
        memberCount={roster.members.length}
        query={roster.query}
        onChangeQuery={roster.setQuery}
        onBack={backAction}
      />
    </>
  );

  const scopeTabs = isManager ? (
    <View className="mb-3 px-4">
      <Tabs options={SCOPE_TABS} value={isReportsScope ? "directReports" : "department"} onChange={setScope} />
    </View>
  ) : null;

  // Loading and problem states are short and fixed, so a plain scroll view (with pull-to-refresh) is enough.
  if (roster.status !== "ready") {
    return (
      <View className="flex-1 bg-screen">
        {header}
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, ...contentStyle }}
          refreshControl={refreshControl}
        >
          {scopeTabs}
          {roster.status === "loading" ? (
            <TeamListSkeleton count={6} />
          ) : (
            <View className="px-4">
              <TeamState variant={roster.status} onRetry={refresh} />
            </View>
          )}
        </ScrollView>
      </View>
    );
  }

  const listHeader = (
    <View>
      {scopeTabs}
      <View className="mb-2 px-4">
        <SectionHeader
          title={isReportsScope ? "Direct reports" : "Teammates"}
          meta={roster.query ? `${roster.visibleMembers.length} of ${roster.members.length}` : String(roster.members.length)}
        />
      </View>
      {hasPerformance && performance.isLastMonth ? (
        <Text className="mb-2 px-4 text-caption text-fg-soft">
          Performance for {formatSelection(performance.selection)} · no ratings yet this month
        </Text>
      ) : null}
      {performance.isError ? (
        <Text className="mb-2 px-4 text-label text-error" onPress={performance.refetch}>
          Couldn&apos;t load performance. Tap to retry.
        </Text>
      ) : null}
    </View>
  );

  return (
    <View className="flex-1 bg-screen">
      {header}
      {/* Virtualized: a department can have many members. */}
      <FlashList
        data={members}
        keyExtractor={(member) => member.id}
        extraData={performance}
        renderItem={({ item: member, index }) => (
          <View className="bg-surface">
            <TeamMemberRow
              member={member}
              performance={performance.entriesByUserId.get(member.id)}
              hasPerformance={hasPerformance && !performance.isError}
              isPerformanceLoading={performance.isLoading}
              isMe={member.id === me?.id}
              hasDivider={index > 0}
              onPress={openMember}
            />
          </View>
        )}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <View className="px-4">
            <StateView
              variant="empty"
              icon="search-outline"
              title="No teammates found"
              message="Try a different name, role or phone number."
              isCompact
            />
          </View>
        }
        contentContainerStyle={contentStyle}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshing={roster.isRefreshing}
        onRefresh={refresh}
      />
    </View>
  );
}
