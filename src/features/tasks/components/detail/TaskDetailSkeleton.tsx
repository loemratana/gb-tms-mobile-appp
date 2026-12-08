import { View } from "react-native";

import { StatusBadge } from "@/features/tasks/components/shared/StatusBadge";
import { SkeletonBlock, SkeletonShape, SkeletonText } from "@/shared/ui/Skeleton";

/** Rows in the Details card (due, priority, assignee, reports to, progress). */
const FACT_COUNT = 5;

/** One row of TaskFactsList: icon tile, label + hint, value. */
function FactSkeleton() {
  return (
    <View className="flex-row items-center gap-3 px-4 py-3">
      <SkeletonBlock width={32} height={32} radius={8} />
      <View className="flex-1 gap-1">
        <SkeletonText className="text-body-sm font-medium" width="40%" />
        <SkeletonText className="text-label" width="30%" />
      </View>
      <SkeletonText className="text-body-sm font-semibold" width={64} />
    </View>
  );
}

/**
 * Loading placeholder with the task detail body's layout — badges, title, description, the facts
 * grid and the section tabs. Rendered under `TaskDetailHeader` inside the same padding as the
 * loaded screen, so nothing jumps when the task arrives.
 */
export function TaskDetailSkeleton() {
  return (
    <View>
      <View className="mx-4 mt-2 rounded-2xl bg-surface p-4">
        <View className="py-0.5">
          <SkeletonText className="text-heading font-bold" width="75%" />
        </View>
        <View className="mt-2.5 flex-row items-center gap-2">
          <SkeletonShape radius={6}>
            <StatusBadge status="in_progress" />
          </SkeletonShape>
        </View>
        <View className="mt-2">
          <SkeletonText className="text-body" lines={2} width="60%" />
        </View>
      </View>

      <View className="mt-3 gap-3 px-4">
        <View className="overflow-hidden rounded-2xl bg-surface py-2">
          {Array.from({ length: FACT_COUNT }).map((_, index) => (
            <FactSkeleton key={index} />
          ))}
        </View>

        <View className="rounded-2xl bg-surface p-4">
          {/* SegmentedControl: p-1 track around h-9 segments. */}
          <View className="rounded-xl bg-line p-1">
            <View className="h-9" />
          </View>

          <View className="mt-4 gap-3">
            <SkeletonText className="text-title font-semibold" width="35%" />
            <SkeletonBlock height={64} radius={16} />
          </View>
        </View>
      </View>
    </View>
  );
}
