import { View } from "react-native";

import { SkeletonCircle, SkeletonText } from "@/shared/ui/Skeleton";

/** Loading placeholder with {@link TeamMemberRow}'s layout: avatar, name, role, rating, two actions. */
function TeamMemberRowSkeleton({ hasDivider }: { hasDivider: boolean }) {
  return (
    <View className="flex-row items-center gap-3 px-4 py-3">
      {hasDivider ? <View className="absolute left-[80px] right-0 top-0 h-px bg-line-soft" /> : null}
      <SkeletonCircle size={52} />
      <View className="min-w-0 flex-1">
        <SkeletonText className="text-body font-semibold" width="55%" />
        <View className="mt-0.5">
          <SkeletonText className="text-caption" width="35%" />
        </View>
        <View className="mt-1">
          <SkeletonText className="text-label font-semibold" width={110} />
        </View>
      </View>
      <SkeletonCircle size={36} />
      <SkeletonCircle size={36} />
    </View>
  );
}

/** Section title + roster placeholders for the Team screen's initial load. */
export function TeamListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <View>
      <View className="mb-3 px-4">
        <SkeletonText className="text-title font-semibold" width="35%" />
      </View>
      <View className="mx-4 overflow-hidden rounded-2xl bg-surface">
        {Array.from({ length: count }).map((_, index) => (
          <TeamMemberRowSkeleton key={index} hasDivider={index > 0} />
        ))}
      </View>
    </View>
  );
}
