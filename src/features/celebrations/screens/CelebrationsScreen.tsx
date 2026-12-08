import { useRouter } from "expo-router";
import { useCallback, useMemo, useRef } from "react";
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CelebrationCard } from "@/features/celebrations/components/CelebrationCard";
import { TopPerformersCelebrationCard } from "@/features/celebrations/components/TopPerformersCelebrationCard";
import { WishComposerSheet, type WishComposerSheetRef } from "@/features/celebrations/components/WishComposerSheet";
import { WishListSheet, type WishListSheetRef } from "@/features/celebrations/components/WishListSheet";
import { WishRow } from "@/features/celebrations/components/WishRow";
import { useReceivedWishes, useTodayCelebrations } from "@/features/celebrations/hooks/useCelebrations";
import type { Celebration, ReceivedWishGroup } from "@/features/celebrations/types/celebration.types";
import {
  celebrationId,
  groupReceivedWishes,
  rankTopPerformers,
  receivedGroupTitle,
  sortCelebrations,
} from "@/features/celebrations/utils/celebration.utils";
import { usePullToRefresh } from "@/shared/hooks/usePullToRefresh";
import { toast } from "@/shared/stores/toastStore";
import { Card } from "@/shared/ui/Card";
import { StackHeader } from "@/shared/ui/layout/StackHeader";
import { SkeletonBlock } from "@/shared/ui/Skeleton";
import { StateView } from "@/shared/ui/StateView";
import { colors, componentRadius } from "@/shared/ui/theme";

function SectionTitle({ title, detail }: { title: string; detail?: string }) {
  return (
    <View className="mb-3 flex-row items-baseline justify-between">
      <Text className="text-title font-bold text-fg" accessibilityRole="header">
        {title}
      </Text>
      {detail ? <Text className="text-caption text-fg-faint">{detail}</Text> : null}
    </View>
  );
}

/** One celebration's wishes to you. */
function ReceivedGroupCard({ group }: { group: ReceivedWishGroup }) {
  const count = group.wishes.length;
  return (
    <Card className="mb-3">
      <View className="mb-1 flex-row items-baseline justify-between gap-2">
        <Text className="flex-1 text-body font-semibold text-fg" numberOfLines={1}>
          {receivedGroupTitle(group)}
        </Text>
        <Text className="text-caption text-fg-faint">{`${count} ${count === 1 ? "wish" : "wishes"}`}</Text>
      </View>
      {group.wishes.map((wish) => (
        <WishRow key={wish.id} wish={wish} />
      ))}
    </Card>
  );
}

type TodaySectionProps = {
  celebrations: Celebration[] | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onWish: (celebration: Celebration) => void;
  onShowWishes: (celebration: Celebration) => void;
};

/** Today's birthdays one card each, and this week's top places together on the podium card. */
function TodaySection({ celebrations, isLoading, isError, onRetry, onWish, onShowWishes }: TodaySectionProps) {
  const birthdays = sortCelebrations((celebrations ?? []).filter((item) => item.occasion === "BIRTHDAY"));
  const topPerformers = rankTopPerformers(celebrations ?? []);

  const body = () => {
    if (isLoading) return <SkeletonBlock height={220} radius={componentRadius.card} className="w-full" />;
    if (isError) {
      return (
        <StateView
          variant="error"
          icon="cloud-offline-outline"
          title="Couldn't load today's celebrations"
          actionLabel="Try again"
          onPressAction={onRetry}
          isCompact
        />
      );
    }
    if (birthdays.length === 0 && topPerformers.length === 0) {
      return (
        <Card variant="subtle">
          <Text className="text-center text-body-sm text-fg-soft">Nothing to celebrate today. Check back tomorrow 🎈</Text>
        </Card>
      );
    }
    return (
      <View className="gap-4">
        {birthdays.map((celebration) => (
          <Card key={celebrationId(celebration)} isFlush className="overflow-hidden">
            <CelebrationCard celebration={celebration} onWish={onWish} onShowWishes={onShowWishes} />
          </Card>
        ))}
        {topPerformers.length > 0 ? (
          <Card isFlush className="overflow-hidden">
            <TopPerformersCelebrationCard celebrations={topPerformers} onWish={onWish} onShowWishes={onShowWishes} />
          </Card>
        ) : null}
      </View>
    );
  };

  return (
    <View className="mb-8">
      <SectionTitle title="Today" />
      {body()}
    </View>
  );
}

/**
 * Everything to celebrate in one place: today's birthdays and top places (send a wish, read
 * everyone's), then every wish you have received, also after the day is over. Opened from Profile
 * and from wish notifications.
 */
export default function CelebrationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const today = useTodayCelebrations();
  const received = useReceivedWishes();
  const composerRef = useRef<WishComposerSheetRef>(null);
  const wishListRef = useRef<WishListSheetRef>(null);

  const refresh = useCallback(() => Promise.all([today.refetch(), received.refetch()]), [today, received]);
  const pullToRefresh = usePullToRefresh(refresh);

  const groups = useMemo(() => groupReceivedWishes(received.data?.pages.flatMap((page) => page.content) ?? []), [received.data]);
  const total = received.data?.pages[0]?.totalElements ?? 0;

  const handleWish = useCallback((celebration: Celebration) => composerRef.current?.present(celebration), []);
  const handleShowWishes = useCallback((celebration: Celebration) => wishListRef.current?.present(celebration), []);

  const receivedEmpty = () => {
    if (received.isLoading) return <SkeletonBlock height={160} radius={componentRadius.card} className="w-full" />;
    if (received.isError) {
      return (
        <StateView
          variant="error"
          icon="cloud-offline-outline"
          title="Couldn't load your wishes"
          message="Check your connection and try again."
          actionLabel="Try again"
          onPressAction={() => void received.refetch()}
        />
      );
    }
    return (
      <StateView
        variant="empty"
        icon="mail-outline"
        title="No wishes yet"
        message="Wishes from your team on your birthday or a top place will stay here."
      />
    );
  };

  return (
    <View className="flex-1 bg-screen">
      <StackHeader title="Celebrations" onBack={router.back} />
      <FlatList
        data={groups}
        keyExtractor={(group) => group.occasionKey}
        renderItem={({ item }) => <ReceivedGroupCard group={item} />}
        ListHeaderComponent={
          <>
            <TodaySection
              celebrations={today.data}
              isLoading={today.isLoading}
              isError={today.isError}
              onRetry={() => void today.refetch()}
              onWish={handleWish}
              onShowWishes={handleShowWishes}
            />
            <SectionTitle title="Wishes you received" detail={total > 0 ? `${total} in all` : undefined} />
          </>
        }
        ListEmptyComponent={receivedEmpty()}
        ListFooterComponent={
          received.isFetchingNextPage ? <ActivityIndicator className="py-4" color={colors.brand} /> : undefined
        }
        onEndReached={() => {
          if (received.hasNextPage && !received.isFetchingNextPage) void received.fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
        refreshControl={<RefreshControl refreshing={pullToRefresh.isRefreshing} onRefresh={pullToRefresh.onRefresh} />}
      />

      <WishComposerSheet ref={composerRef} onSent={() => toast.success("Wish sent", "They'll get a notification")} />
      <WishListSheet ref={wishListRef} />
    </View>
  );
}
