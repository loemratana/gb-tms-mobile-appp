import { Text, View } from "react-native";

import type { ProgressStreak } from "@/features/progress/types/progress.types";
import { streakMessage } from "@/features/progress/utils/progressText";
import { Icon } from "@/shared/ui/Icon";
import { colors, componentRadius, toneColors } from "@/shared/ui/theme";

/** Big flame and number: how many tasks in a row were delivered on time, next to the best run. */
export function StreakCard({ streak }: { streak: ProgressStreak }) {
  const isActive = streak.current > 0;
  const warm = toneColors.warning;

  return (
    <View
      className="bg-surface p-5"
      style={{ borderRadius: componentRadius.card }}
      accessible
      accessibilityLabel={`On-time streak ${streak.current}. Best ${streak.best}. ${streakMessage(streak)}`}
    >
      <View className="flex-row items-center gap-4">
        <View
          className="h-16 w-16 items-center justify-center rounded-full"
          style={{ backgroundColor: isActive ? warm.subtle : colors.mutedBg }}
        >
          <Icon name="flame" size={34} color={isActive ? warm.color : colors.textSubtle} />
        </View>

        <View className="min-w-0 flex-1">
          <View className="flex-row items-baseline gap-2">
            <Text className="text-display font-bold text-fg">{streak.current}</Text>
            <Text className="text-body-sm font-semibold text-fg-soft">on time in a row</Text>
          </View>
          <Text className="mt-0.5 text-caption text-fg-soft">{streakMessage(streak)}</Text>
        </View>
      </View>

      <View className="mt-4 flex-row items-center gap-2 border-t border-line-soft pt-3">
        <Icon name="trophy-outline" size={14} color={colors.textSecondary} />
        <Text className="text-caption text-fg-soft">
          Best streak <Text className="font-semibold text-fg">{streak.best}</Text>
        </Text>
      </View>
    </View>
  );
}
