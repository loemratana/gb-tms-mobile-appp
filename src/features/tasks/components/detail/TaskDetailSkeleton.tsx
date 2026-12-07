import { View } from "react-native";

import { StatusBadge } from "@/features/tasks/components/shared/StatusBadge";
import { SkeletonBlock, SkeletonShape, SkeletonText } from "@/shared/ui/Skeleton";

/** The facts grid shows these in two columns (status, due, priority, assignee…). */
const FACT_COUNT = 6;

/** One cell of TaskFactsGrid: icon + uppercase label, value, sub-line. */
function FactSkeleton({ index }: { index: number }) {
  const isRightColumn = index % 2 === 1;
  const isLastRow = index >= FACT_COUNT - 2;
  return (
    <View
      className={`w-1/2 px-3.5 py-3.5 ${isRightColumn ? "border-l border-line-soft" : ""} ${
        isLastRow ? "" : "border-b border-line-soft"
      }`}
    >
      <View className="flex-row items-center gap-1.5">
        <SkeletonBlock width={14} height={14} radius={4} />
        <View className="flex-1">
          <SkeletonText className="text-micro font-semibold uppercase tracking-wide" width="50%" />
        </View>
      </View>
      <View className="mt-1.5">
        <SkeletonText className="text-body-sm font-semibold" width="70%" />
      </View>
      <View className="mt-0.5">
        <SkeletonText className="text-label" width="45%" />
      </View>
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
      <View className="bg-surface px-4 pb-5 pt-2">
        <View className="mb-2.5 flex-row items-center gap-2">
          <SkeletonShape radius={999}>
            <StatusBadge status="in_progress" />
          </SkeletonShape>
        </View>

        <View className="py-1">
          <SkeletonText className="text-display font-bold" width="75%" />
        </View>
        <View className="mt-2">
          <SkeletonText className="text-body" lines={2} width="60%" />
        </View>
      </View>

      <View className="mt-4 gap-4 px-4">
        <View className="flex-row flex-wrap overflow-hidden rounded-2xl bg-surface">
          {Array.from({ length: FACT_COUNT }).map((_, index) => (
            <FactSkeleton key={index} index={index} />
          ))}
        </View>

        <View className="rounded-2xl bg-surface p-4">
          {/* SegmentedControl: p-1 track around h-9 segments. */}
          <View className="rounded-xl bg-subtle p-1">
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
