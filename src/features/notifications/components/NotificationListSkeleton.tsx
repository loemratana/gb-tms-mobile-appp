import { View } from "react-native";

import { SkeletonCircle, SkeletonText } from "@/shared/ui/Skeleton";

const AVATAR_SIZE = 40;

/** Placeholders with the inbox's layout: a group header, then rows shaped like NotificationItem. */
export function NotificationListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <View>
      <View className="bg-surface px-4 pb-1.5 pt-4">
        <SkeletonText className="text-caption font-semibold" width={64} />
      </View>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} className="flex-row gap-3 px-4 py-3">
          <SkeletonCircle size={AVATAR_SIZE} />
          <View className="min-w-0 flex-1">
            <SkeletonText className="text-body-sm" lines={2} width="70%" />
            <View className="mt-0.5">
              <SkeletonText className="text-caption" width="45%" />
            </View>
          </View>
          <View className="w-2" />
        </View>
      ))}
    </View>
  );
}
