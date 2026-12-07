import { View } from "react-native";

import { StatCardSkeleton } from "@/shared/ui/StatCard";

/** Loading placeholder shaped like ManagerDashboardScreen's 2x2 status stat cards. */
export function ManagerDashboardSkeleton() {
  return (
    <View className="gap-3">
      <View className="flex-row gap-3">
        <StatCardSkeleton />
        <StatCardSkeleton />
      </View>
      <View className="flex-row gap-3">
        <StatCardSkeleton />
        <StatCardSkeleton />
      </View>
    </View>
  );
}
