import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { StateView } from "@/shared/ui/StateView";
import { IconButton } from "@/shared/ui/IconButton";
import { useCapabilities } from "@/features/auth/hooks/useCapabilities";
import { getTeamMemberPath } from "@/features/auth/utils/navigation";
import { canViewAllReports } from "@/features/auth/utils/permissions";
import { PerformanceRangeSheet } from "@/features/team/components/PerformanceRangeSheet";
import { ReportFilterBar } from "@/features/team/components/ReportFilterBar";
import { TeamHeader } from "@/features/team/components/TeamHeader";
import { TeamListSkeleton } from "@/features/team/components/TeamListSkeleton";
import { TeamMemberRow } from "@/features/team/components/TeamMemberRow";
import { TeamState } from "@/features/team/components/TeamState";
import { useTeamPerformance } from "@/features/team/hooks/useTeamPerformance";
import { useTeamRoster, type TeamScope } from "@/features/team/hooks/useTeamRoster";
import type { ReportFilter } from "@/features/team/types/reportFilter.types";
import type { TeamRosterMember } from "@/features/team/types/team.types";
import { formatSelection } from "@/features/team/utils/leaderboardPeriod";
import {
  TEAM_PERFORMANCE_PRESETS,
  formatPerformanceRange,
  type PerformanceRange,
} from "@/features/team/utils/performancePeriod";
import { sortByPerformance } from "@/features/team/utils/teamPerformance";
import { useCurrentUser } from "@/features/users/hooks/useUsers";
import { useBackAction } from "@/shared/hooks/useBackAction";

type TeamScreenProps = {
  bottomInset?: number;
};

export default function TeamScreen({ bottomInset }: TeamScreenProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const backAction = useBackAction();
  // Anyone allowed to see others' tasks (team, department or all) can narrow the list to the people who
  // report to them; everyone else sees the department.
  const { canViewTeamTasks: canSeeReports } = useCapabilities();
  const [scope, setScope] = useState<TeamScope>("department");
  const isReportsScope = canSeeReports && scope === "directReports";
  const { data: me } = useCurrentUser();
  // Teammates tab: viewers with reports:view:all may open any department, everyone may narrow it to
  // a position. Direct reports always sit in the viewer's own department, unfiltered.
  const canPickDepartment = canViewAllReports(me);
  const [filter, setFilter] = useState<ReportFilter>({});
  const departmentOverride = isReportsScope ? undefined : filter.departmentId;
  const departmentId = departmentOverride ?? me?.department?.id;
  const positionId = isReportsScope ? undefined : filter.positionId;
  const roster = useTeamRoster(isReportsScope ? "directReports" : "department", departmentOverride);
  // Rankings are per department, so performance shows only once there is one.
  // This month's ranking (last month while nobody is rated yet); direct reports sit in the viewer's
  // department, so it covers both tabs.
  const hasPerformance = Boolean(departmentId);
  // null = "now" (this month, or last month while nobody is rated yet); otherwise the chosen days.
  const [range, setRange] = useState<PerformanceRange | null>(null);
  const [isRangeSheetOpen, setIsRangeSheetOpen] = useState(false);
  // The department is always sent: with none, the server ranks the whole company for some viewers.
  const performance = useTeamPerformance(hasPerformance, range, { departmentId, positionId });
  const periodLabel = range ? formatPerformanceRange(range) : formatSelection(performance.selection);
  // A ranking for one position lists exactly the people holding it, so it narrows the roster too
  // (once loaded: while loading or failed, keep everyone rather than flash an empty list).
  const isPositionFiltered = Boolean(positionId) && !performance.isLoading && !performance.isError;
  const members = useMemo(() => {
    const ranked = sortByPerformance(roster.visibleMembers, performance.entriesByUserId);
    return isPositionFiltered ? ranked.filter((member) => performance.entriesByUserId.has(member.id)) : ranked;
  }, [roster.visibleMembers, performance.entriesByUserId, isPositionFiltered]);

  const openMemberById = (memberId: string) => {
    router.push(getTeamMemberPath(memberId));
  };
  const openMember = (member: TeamRosterMember) => openMemberById(member.id);
  const refresh = () => {
    void roster.refresh();
    if (hasPerformance) performance.refetch();
  };

  const contentStyle = { paddingTop: 8, paddingBottom: bottomInset ?? insets.bottom + 16 };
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
        actions={
          canSeeReports ? (
            // Toggles between the whole department and only the people who report to this manager.
            <IconButton
              icon={isReportsScope ? "people" : "git-network-outline"}
              variant={isReportsScope ? "brand" : "surface"}
              accessibilityLabel={isReportsScope ? "Show all teammates" : "Show direct reports"}
              onPress={() => setScope(isReportsScope ? "department" : "directReports")}
            />
          ) : null
        }
      />
    </>
  );

  // Department (viewers who may pick one), position (Teammates tab) and the ratings period, in one bar.
  const filterBar = (
    <View className="mb-3 px-4">
      <ReportFilterBar
        value={{ departmentId, positionId }}
        onChange={setFilter}
        showDepartment={canPickDepartment && !isReportsScope}
        fixedDepartmentId={departmentId}
        showPosition={!isReportsScope}
        period={
          hasPerformance
            ? {
                label: periodLabel,
                accessibilityHint: "Choose the dates the ratings cover",
                onPress: () => setIsRangeSheetOpen(true),
              }
            : undefined
        }
      />
    </View>
  );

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
          {/* Lets a viewer who may see every department pick one, e.g. when they have none of their own. */}
          {canPickDepartment && !isReportsScope ? filterBar : null}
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
      {filterBar}
      {roster.query || isPositionFiltered ? (
        <Text className="mb-2 px-4 text-caption text-fg-soft">
          Showing {members.length} of {roster.members.length}
        </Text>
      ) : null}
      {hasPerformance && performance.isLastMonth ? (
        <Text className="mb-2 px-4 text-caption text-fg-soft">
          Showing {formatSelection(performance.selection)} · no ratings yet this month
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
          // One white rounded card holds the whole list: round the first and last rows.
          <View
            className={`mx-4 overflow-hidden bg-surface ${index === 0 ? "rounded-t-2xl" : ""} ${
              index === members.length - 1 ? "rounded-b-2xl" : ""
            }`}
          >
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

      {hasPerformance ? (
        <PerformanceRangeSheet
          visible={isRangeSheetOpen}
          title="Ratings period"
          presets={TEAM_PERFORMANCE_PRESETS}
          value={range ?? { kind: "month" }}
          onClose={() => setIsRangeSheetOpen(false)}
          onApply={(next) => {
            // "This month" goes back to the automatic month, which falls back to last month early on.
            setRange(next.kind === "month" ? null : next);
            setIsRangeSheetOpen(false);
          }}
        />
      ) : null}
    </View>
  );
}
