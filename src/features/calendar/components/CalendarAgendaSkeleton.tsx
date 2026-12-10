import { Fragment } from "react";
import { View } from "react-native";

import { SkeletonBlock, SkeletonCircle, SkeletonText } from "@/shared/ui/Skeleton";
import { avatarSize } from "@/shared/ui/theme";

/** Placeholder for a day: heading, then checklist rows in one white group. */
export function CalendarAgendaSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View accessibilityLabel="Loading schedule">
      <SkeletonText className="mb-2 ml-1 text-body font-semibold" width="30%" />
      <View className="overflow-hidden rounded-2xl bg-surface">
        {Array.from({ length: count }).map((_, index) => (
          <Fragment key={index}>
            {index > 0 ? <View className="ml-[50px] h-px bg-line-soft" /> : null}
            <View className="flex-row items-center gap-3 px-4 py-3">
              <SkeletonCircle size={22} />
              <View className="min-w-0 flex-1 gap-1.5">
                <SkeletonText className="text-body-sm font-medium" width="70%" />
                <SkeletonBlock width={96} height={10} radius={999} />
              </View>
              <SkeletonCircle size={avatarSize.row} />
            </View>
          </Fragment>
        ))}
      </View>
    </View>
  );
}
