import { View } from "react-native";

import { SkeletonBlock, SkeletonCircle, SkeletonText } from "@/shared/ui/Skeleton";
import { avatarSize } from "@/shared/ui/theme";

/** Placeholder for calendar day cards (meetings and tasks). */
export function CalendarAgendaSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View className="gap-2.5" accessibilityLabel="Loading schedule">
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} className="rounded-xl bg-surface">
          <View className="flex-row overflow-hidden rounded-xl">
            <View className="w-1 bg-subtle" />
            <View className="min-w-0 flex-1 gap-2.5 px-3.5 py-3">
              <View className="flex-row items-center gap-2.5">
                <SkeletonCircle size={18} />
                <SkeletonText className="text-body-sm font-semibold" width="68%" />
              </View>
              <View className="flex-row items-center justify-between pl-[28px]">
                <SkeletonBlock width={76} height={22} radius={999} />
                <SkeletonCircle size={avatarSize.row} />
              </View>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}
