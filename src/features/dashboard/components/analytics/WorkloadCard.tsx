import { Text, View } from "react-native";

import type { EmployeeWorkloadDatum } from "@/features/dashboard/utils/analytics";
import { Avatar } from "@/features/users/components/Avatar";

import { ChartSection } from "./ChartSection";

type WorkloadCardProps = {
  data: EmployeeWorkloadDatum[];
  /** Everyone with open work; the list shows the busiest few. */
  totalMembers: number;
  averageWorkload: number;
};

/** Who carries the most open work: photo, full name and count, with a bar scaled to the busiest. */
export function WorkloadCard({ data, totalMembers, averageWorkload }: WorkloadCardProps) {
  if (data.length === 0) return null;
  const busiest = Math.max(...data.map((item) => item.tasks), 1);
  const moreCount = Math.max(totalMembers - data.length, 0);

  return (
    <ChartSection title="Workload" icon="people-outline" meta={`Avg ${averageWorkload} open per person`}>
      {data.map((item, index) => (
        <View
          key={item.id}
          className={`flex-row items-center gap-3 py-2 ${index > 0 ? "border-t border-line-soft" : ""}`}
          accessible
          accessibilityLabel={`${item.name}, ${item.tasks} open ${item.tasks === 1 ? "task" : "tasks"}`}
        >
          <Avatar name={item.name} imageUrl={item.avatarUrl} size={32} />
          <View className="min-w-0 flex-1">
            <View className="flex-row items-center gap-2">
              {/* No fixed line height: names may be Khmer. */}
              <Text className="min-w-0 flex-1 text-body-sm font-medium text-fg" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className="text-caption font-semibold text-fg">{item.tasks}</Text>
            </View>
            <View className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-subtle">
              <View
                className="h-full rounded-full bg-brand"
                style={{ width: `${Math.max((item.tasks / busiest) * 100, 4)}%` }}
              />
            </View>
          </View>
        </View>
      ))}
      {moreCount > 0 ? (
        <Text className="mt-1 text-center text-label text-fg-soft">
          +{moreCount} more {moreCount === 1 ? "person" : "people"}
        </Text>
      ) : null}
    </ChartSection>
  );
}
