import { View } from "react-native";

import { SkeletonCircle, SkeletonText } from "@/shared/ui/Skeleton";
import { avatarSize, iconSize, layout } from "@/shared/ui/theme";

import { TaskRowSeparator } from "./TaskRow";

/** Loading placeholder with TaskRow's layout: status circle, title, details line, avatar. */
function TaskRowSkeleton() {
  return (
    <View className="flex-row gap-3 bg-surface px-4 py-3" style={{ minHeight: layout.rowMinHeight }}>
      <View className="pt-0.5">
        <SkeletonCircle size={iconSize.row} />
      </View>
      <View className="min-w-0 flex-1">
        <SkeletonText className="text-body font-medium" width="70%" />
        <View className="mt-0.5">
          <SkeletonText className="text-caption" width="45%" />
        </View>
      </View>
      <View className="pt-0.5">
        <SkeletonCircle size={avatarSize.row} />
      </View>
    </View>
  );
}

/** Rows of {@link TaskRowSkeleton} with the list's hairlines, for a task list's first load. */
export function TaskListSkeleton({ count = 8 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index}>
          {index > 0 ? <TaskRowSeparator /> : null}
          <TaskRowSkeleton />
        </View>
      ))}
    </View>
  );
}
