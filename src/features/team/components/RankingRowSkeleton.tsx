import { View } from "react-native";

import { SkeletonBlock, SkeletonCircle, SkeletonText } from "@/shared/ui/Skeleton";

/** One rank row placeholder, matching the award popup's full-ranking rows. */
export function RankingRowSkeleton() {
  return (
    <View className="flex-row items-center gap-3 rounded-xl px-2.5 py-2">
      <SkeletonBlock width={24} height={14} radius={4} />
      <SkeletonCircle size={28} />
      <View className="min-w-0 flex-1">
        <SkeletonText className="text-caption font-semibold" width="55%" />
        <SkeletonBlock width={60} height={10} radius={4} className="mt-1" />
      </View>
      <SkeletonText className="text-body-sm font-bold" width={28} />
    </View>
  );
}
