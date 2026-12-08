import { View } from "react-native";

import { TaskListSkeleton } from "@/features/tasks/components/list/TaskRowSkeleton";
import { SkeletonBlock, SkeletonText } from "@/shared/ui/Skeleton";
import { StatCardSkeleton } from "@/shared/ui/StatCard";
import { componentRadius } from "@/shared/ui/theme";

/** Loading placeholder shaped like ManagerDashboardScreen's overview grid, shortcuts, and my-work list. */
export function ManagerDashboardSkeleton() {
  return (
    <View className="gap-6">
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

      <View className="overflow-hidden bg-surface" style={{ borderRadius: componentRadius.list }}>
        {Array.from({ length: 3 }).map((_, index) => (
          <View key={index} className="flex-row items-center gap-3 px-4 py-3">
            <SkeletonBlock width={36} height={36} radius={8} />
            <View className="flex-1 gap-1.5">
              <SkeletonText className="text-body" width="42%" />
              <SkeletonText className="text-caption" width="72%" />
            </View>
          </View>
        ))}
      </View>

      <View className="overflow-hidden bg-surface" style={{ borderRadius: componentRadius.list }}>
        <TaskListSkeleton count={2} />
      </View>
    </View>
  );
}
