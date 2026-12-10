import type { ReactNode } from "react";
import { View } from "react-native";

import { SkeletonBlock, SkeletonCircle } from "@/shared/ui/Skeleton";

/** A white card with an icon-and-title row, like `ChartSection`. */
function CardSkeleton({ children }: { children: ReactNode }) {
  return (
    <View className="rounded-2xl bg-surface p-4">
      <View className="mb-4 flex-row items-center gap-2.5">
        <SkeletonCircle size={20} />
        <SkeletonBlock height={14} className="w-1/3" />
      </View>
      {children}
    </View>
  );
}

/** Loading placeholder shaped like the report: overview ring card, then the titled cards. */
export function ManagerAnalyticsSkeleton() {
  return (
    <View className="gap-4">
      <View className="flex-row items-center gap-4 rounded-2xl bg-surface p-4">
        <SkeletonCircle size={104} />
        <View className="flex-1 gap-2.5">
          <SkeletonBlock height={14} className="w-1/2" />
          <SkeletonBlock height={8} radius={4} className="w-full" />
          <SkeletonBlock height={28} className="mt-2 w-full" />
        </View>
      </View>

      <CardSkeleton>
        <View className="flex-row justify-around">
          {[0, 1, 2].map((column) => (
            <View key={column} className="items-center gap-2">
              <SkeletonCircle size={48} />
              <SkeletonBlock width={56} height={12} />
            </View>
          ))}
        </View>
      </CardSkeleton>

      <CardSkeleton>
        <View className="gap-4">
          {[0, 1, 2].map((row) => (
            <View key={row} className="flex-row items-center gap-3">
              <SkeletonCircle size={32} />
              <View className="flex-1 gap-1.5">
                <SkeletonBlock height={12} className="w-1/2" />
                <SkeletonBlock height={8} radius={4} className="w-full" />
              </View>
            </View>
          ))}
        </View>
      </CardSkeleton>
    </View>
  );
}
