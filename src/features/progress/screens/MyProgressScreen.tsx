import { useRouter } from "expo-router";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { StreakCard } from "@/features/progress/components/StreakCard";
import { WeekRecapCard } from "@/features/progress/components/WeekRecapCard";
import { useMyProgress } from "@/features/progress/hooks/useMyProgress";
import { usePullToRefresh } from "@/shared/hooks/usePullToRefresh";
import { StackHeader } from "@/shared/ui/layout/StackHeader";
import { SkeletonBlock } from "@/shared/ui/Skeleton";
import { StateView } from "@/shared/ui/StateView";
import { componentRadius } from "@/shared/ui/theme";

/** "Mon 7 – Sun 13 Dec" for a week's range. */
function formatWeek(from: string, to: string): string {
  const parse = (value: string) => {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  };
  const options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
  return `${parse(from).toLocaleDateString("en-GB", options)} – ${parse(to).toLocaleDateString("en-GB", options)}`;
}

/** The person's own momentum: on-time streak and this week's recap. Opened from Profile. */
export default function MyProgressScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const progress = useMyProgress();
  const pullToRefresh = usePullToRefresh(progress.refetch);
  const data = progress.data;

  const body = () => {
    if (progress.isLoading) {
      return (
        <View className="gap-6">
          <SkeletonBlock height={150} radius={componentRadius.card} className="w-full" />
          <SkeletonBlock height={260} radius={componentRadius.card} className="w-full" />
        </View>
      );
    }
    if (progress.isError || !data) {
      return (
        <StateView
          variant="error"
          icon="cloud-offline-outline"
          title="Couldn't load your progress"
          message="Check your connection and try again."
          actionLabel="Try again"
          onPressAction={() => void progress.refetch()}
        />
      );
    }
    return (
      <View className="gap-6">
        <View>
          <Text className="mb-3 text-title font-bold text-fg" accessibilityRole="header">
            Streak
          </Text>
          <StreakCard streak={data.streak} />
        </View>
        <View>
          <View className="mb-3 flex-row items-baseline justify-between">
            <Text className="text-title font-bold text-fg" accessibilityRole="header">
              This week
            </Text>
            <Text className="text-caption text-fg-faint">{formatWeek(data.thisWeek.from, data.thisWeek.to)}</Text>
          </View>
          <WeekRecapCard thisWeek={data.thisWeek} lastWeek={data.lastWeek} />
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-screen">
      <StackHeader title="My progress" onBack={router.back} />
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
        refreshControl={<RefreshControl refreshing={pullToRefresh.isRefreshing} onRefresh={pullToRefresh.onRefresh} />}
      >
        {body()}
      </ScrollView>
    </View>
  );
}
