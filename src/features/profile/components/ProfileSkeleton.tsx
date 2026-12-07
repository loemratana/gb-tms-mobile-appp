import { View } from "react-native";

import { Badge } from "@/shared/ui/Badge";
import { Button } from "@/shared/ui/Button";
import { SkeletonCircle, SkeletonShape, SkeletonText } from "@/shared/ui/Skeleton";
import { componentRadius } from "@/shared/ui/theme";

const DETAIL_ROW_COUNT = 5;

/** Loading placeholder with ProfileScreen's layout: centred identity, then the Details group. */
export function ProfileSkeleton() {
  return (
    <View className="gap-6">
      <View className="items-center bg-surface px-4 pb-6 pt-3">
        <SkeletonCircle size={88} />
        <View className="mt-3 w-2/3 items-center">
          <SkeletonText className="text-display font-bold" />
        </View>
        <View className="mt-2">
          <SkeletonShape radius={999}>
            <Badge label="Employee" tone="info" />
          </SkeletonShape>
        </View>
        <View className="mt-4">
          <SkeletonShape radius={999}>
            <Button label="Edit profile" icon="create-outline" size="sm" isFullWidth={false} />
          </SkeletonShape>
        </View>
      </View>

      <View>
        <View className="mb-2 px-5">
          <SkeletonText className="text-label font-semibold uppercase tracking-wide" width={60} />
        </View>
        <View className="mx-4 overflow-hidden bg-surface" style={{ borderRadius: componentRadius.list }}>
          {Array.from({ length: DETAIL_ROW_COUNT }).map((_, row) => (
            <View key={row}>
              {row > 0 ? <View className="ml-[64px] h-px bg-line-soft" /> : null}
              <View className="min-h-[56px] flex-row items-center gap-3 px-4 py-2.5">
                <View className="h-9 w-9 rounded-lg bg-subtle" />
                <View className="min-w-0 flex-1">
                  <SkeletonText className="text-body font-medium" width="30%" />
                  <View className="mt-0.5">
                    <SkeletonText className="text-caption" width="55%" />
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
