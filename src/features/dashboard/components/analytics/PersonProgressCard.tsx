import { Pressable, Text, View } from "react-native";

import type { PersonProgressDatum } from "@/features/dashboard/utils/analytics";
import { Avatar } from "@/features/users/components/Avatar";
import { toneColors } from "@/shared/ui/theme";

import { ChartSection } from "./ChartSection";

type PersonProgressCardProps = {
  data: PersonProgressDatum[];
  onPressMember?: (memberId: string) => void;
};

const SEGMENTS = [
  { key: "done", label: "Done", tone: "success" },
  { key: "overdue", label: "Overdue", tone: "error" },
  { key: "open", label: "Open", tone: "info" },
] as const;

/**
 * Where each person's assigned tasks stand: one bar split into done, overdue and still open, so a
 * manager sees who is on track and who is behind.
 */
export function PersonProgressCard({ data, onPressMember }: PersonProgressCardProps) {
  if (data.length === 0) return null;

  return (
    <ChartSection title="Progress by person" icon="stats-chart">
      {data.map((person, index) => (
        <Pressable
          key={person.id}
          onPress={onPressMember ? () => onPressMember(person.id) : undefined}
          disabled={!onPressMember}
          accessibilityRole={onPressMember ? "button" : undefined}
          accessibilityLabel={`${person.name}: ${person.done} done, ${person.overdue} overdue, ${person.open} open, of ${person.total}`}
          className={`flex-row items-center gap-3 py-2 active:opacity-70 ${index > 0 ? "border-t border-line-soft" : ""}`}
        >
          <Avatar name={person.name} imageUrl={person.avatarUrl} size={32} />
          <View className="min-w-0 flex-1">
            <View className="flex-row items-center gap-2">
              <Text className="min-w-0 flex-1 text-body-sm font-medium text-fg" numberOfLines={1}>
                {person.name}
              </Text>
              <Text className="text-label text-fg-soft">
                <Text className="font-semibold text-fg">{person.done}</Text>/{person.total} done
              </Text>
            </View>
            <View className="mt-1.5 h-2 flex-row overflow-hidden rounded-full bg-subtle">
              {SEGMENTS.map((segment, segmentIndex) =>
                person[segment.key] > 0 ? (
                  <View
                    key={segment.key}
                    style={{
                      flex: person[segment.key],
                      backgroundColor: toneColors[segment.tone].color,
                      marginLeft: segmentIndex > 0 ? 2 : 0,
                    }}
                  />
                ) : null,
              )}
            </View>
          </View>
        </Pressable>
      ))}

      <View className="mt-3 flex-row justify-center gap-4">
        {SEGMENTS.map((segment) => (
          <View key={segment.key} className="flex-row items-center gap-1.5">
            <View className="h-2 w-2 rounded-full" style={{ backgroundColor: toneColors[segment.tone].color }} />
            <Text className="text-label text-fg-soft">{segment.label}</Text>
          </View>
        ))}
      </View>
    </ChartSection>
  );
}
