import { View } from "react-native";

import { TaskListSkeleton } from "@/features/tasks/components/list/TaskRowSkeleton";
import { SkeletonText } from "@/shared/ui/Skeleton";
import { StatCardSkeleton } from "@/shared/ui/StatCard";
import { componentRadius } from "@/shared/ui/theme";

/** Section title, sized like SectionHeader. */
function SectionTitleSkeleton({ width }: { width: `${number}%` }) {
  return (
    <View className="mb-3">
      <SkeletonText className="text-title font-semibold" width={width} />
    </View>
  );
}

/** Loading placeholder with the dashboard's layout: Overview cards, then My work (tabs and rows). */
export function EmployeeDashboardSkeleton() {
  return (
    <View className="gap-6">
      <View>
        <SectionTitleSkeleton width="30%" />
        <View className="gap-3">
          <View className="flex-row gap-3">
            <StatCardSkeleton />
            <StatCardSkeleton />
          </View>
          <View className="flex-row gap-3">
            <StatCardSkeleton />
            <StatCardSkeleton />
          </View>
        </View>
      </View>
      <View>
        <SectionTitleSkeleton width="25%" />
        {/* SegmentedControl: p-1 track around h-9 segments. */}
        <View className="rounded-xl bg-subtle p-1">
          <View className="h-9" />
        </View>
        <View className="mt-3 bg-surface" style={{ borderRadius: componentRadius.list }}>
          <View className="overflow-hidden" style={{ borderRadius: componentRadius.list }}>
            <TaskListSkeleton count={3} />
          </View>
        </View>
      </View>
    </View>
  );
}
