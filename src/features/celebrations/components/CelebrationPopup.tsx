import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { useEffect, useMemo, useRef, useState } from "react";
import { Dimensions, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";
import ConfettiCannon from "react-native-confetti-cannon";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { useAuthStore } from "@/features/auth/stores/authStore";
import { CelebrationCard } from "@/features/celebrations/components/CelebrationCard";
import { TopPerformersCelebrationCard } from "@/features/celebrations/components/TopPerformersCelebrationCard";
import { WishComposerSheet, type WishComposerSheetRef } from "@/features/celebrations/components/WishComposerSheet";
import { WishListSheet, type WishListSheetRef } from "@/features/celebrations/components/WishListSheet";
import { useTodayCelebrations } from "@/features/celebrations/hooks/useCelebrations";
import { useFirstDayCelebrations } from "@/features/celebrations/hooks/useFirstDayCelebrations";
import { useSeenCelebrations } from "@/features/celebrations/hooks/useSeenCelebrations";
import { useCelebrationStore } from "@/features/celebrations/stores/celebrationStore";
import {
  celebrationId,
  filterCelebrations,
  nextOccasionToShow,
  sortCelebrations,
} from "@/features/celebrations/utils/celebration.utils";
import { usePendingAwards } from "@/features/team/hooks/usePerformanceAwards";
import { Icon } from "@/shared/ui/Icon";
import { colors, palette } from "@/shared/ui/theme";

const SCREEN_WIDTH = Dimensions.get("window").width;
const CONFETTI_COLORS = ["#F472B6", "#FB923C", "#FBBF24", "#34D399", "#60A5FA", "#A78BFA"];

/**
 * Pops up birthdays and top performers to celebrate, once each on the day they first appear, after any top-performer
 * announcement has been closed. The two never share a popup: birthdays come first, and top
 * performers open as their own popup once that one is closed. Teammates send a wish (with an optional emoji or sticker); your own
 * shows the wishes you got.
 * Mount once inside the signed-in layouts.
 */
export function CelebrationPopup() {
  const userId = useAuthStore((state) => state.user?.id);
  const requested = useCelebrationStore((state) => state.requested);
  const closeRequest = useCelebrationStore((state) => state.close);
  const celebrations = useTodayCelebrations(Boolean(userId));
  const pendingAwards = usePendingAwards(Boolean(userId));
  const { seen, isReady: isSeenReady, markSeen } = useSeenCelebrations(userId);
  const firstDay = useFirstDayCelebrations(userId, celebrations.data);
  const isReady = isSeenReady && firstDay.isReady;
  const [index, setIndex] = useState(0);
  const [burst, setBurst] = useState(0);
  const composerRef = useRef<WishComposerSheetRef>(null);
  const wishListRef = useRef<WishListSheetRef>(null);
  // Fixed when the popup opens, so sending a wish (which refetches) doesn't reshuffle the pages.
  const [shownIds, setShownIds] = useState<string[] | null>(null);

  const all = useMemo(() => sortCelebrations(celebrations.data ?? []), [celebrations.data]);
  // Pops up by itself only on a celebration's first day (a top-3 place stays listed for a week).
  const unseen = useMemo(
    () => sortCelebrations(firstDay.celebrations).filter((item) => !seen.includes(celebrationId(item))),
    [firstDay.celebrations, seen],
  );
  // The award popup goes first; this one follows once it's closed.
  const isAwardShowing = (pendingAwards.data?.length ?? 0) > 0;

  // Opens once everything is known: the pages are fixed here (React's "adjust state while rendering").
  const toShow = useMemo(() => {
    if (requested) return filterCelebrations(all, requested);
    const occasion = nextOccasionToShow(unseen);
    return occasion ? filterCelebrations(unseen, occasion) : [];
  }, [all, requested, unseen]);
  const canOpen = shownIds === null && isReady && !isAwardShowing && celebrations.isSuccess;
  if (canOpen && toShow.length > 0) {
    setShownIds(toShow.map(celebrationId));
    setIndex(0);
    setBurst((value) => value + 1);
  }

  // Asked to open (header, award popup, a wish notification) on a day with nothing to show.
  const isEmptyRequest = canOpen && requested !== null && toShow.length === 0;
  useEffect(() => {
    if (isEmptyRequest) closeRequest();
  }, [isEmptyRequest, closeRequest]);

  const pages = useMemo(
    () => (shownIds ?? []).map((id) => all.find((item) => celebrationId(item) === id)).filter((item) => item !== undefined),
    [all, shownIds],
  );
  const current = pages[Math.min(index, pages.length - 1)];

  const close = () => {
    composerRef.current?.dismiss();
    wishListRef.current?.dismiss();
    if (shownIds) markSeen(shownIds);
    setShownIds(null);
    closeRequest();
  };

  if (!current) return null;
  // Top performers sit together on one podium card; birthdays page through one person at a time.
  const isPodium = pages.every((page) => page.occasion === "TOP_PERFORMER");
  const isLast = isPodium || index >= pages.length - 1;

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      {/* A Modal is its own native window, so gestures and bottom sheets need their own roots inside it. */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        <BottomSheetModalProvider>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
            <View className="flex-1 items-center justify-center px-5" style={{ backgroundColor: colors.overlay }}>
              <View className="w-full max-w-[420px] overflow-hidden rounded-[28px] bg-surface" style={{ maxHeight: "88%" }}>
                <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bounces={false}>
                  {isPodium ? (
                    <TopPerformersCelebrationCard
                      celebrations={pages}
                      onWish={(celebration) => composerRef.current?.present(celebration)}
                      onShowWishes={(celebration) => wishListRef.current?.present(celebration)}
                    />
                  ) : (
                    <CelebrationCard
                      key={celebrationId(current)}
                      celebration={current}
                      onWish={(celebration) => composerRef.current?.present(celebration)}
                      onShowWishes={(celebration) => wishListRef.current?.present(celebration)}
                    />
                  )}
                </ScrollView>

                <View className="flex-row items-center justify-between border-t border-line-soft px-5 py-3">
                  <Pressable onPress={close} accessibilityRole="button" hitSlop={8} className="py-1 active:opacity-70">
                    <Text className="text-body-sm font-semibold text-fg-soft">{isLast ? "Close" : "Maybe later"}</Text>
                  </Pressable>

                  {!isPodium && pages.length > 1 ? (
                    <View className="flex-row gap-1.5" accessibilityLabel={`${index + 1} of ${pages.length}`}>
                      {pages.map((page, dot) => (
                        <View
                          key={celebrationId(page)}
                          className="h-1.5 rounded-full"
                          style={{ width: dot === index ? 16 : 6, backgroundColor: dot === index ? colors.brand : colors.divider }}
                        />
                      ))}
                    </View>
                  ) : null}

                  {isLast ? (
                    <View className="w-16" />
                  ) : (
                    <Pressable
                      onPress={() => setIndex((value) => value + 1)}
                      accessibilityRole="button"
                      accessibilityLabel="Next celebration"
                      hitSlop={8}
                      className="flex-row items-center gap-1 py-1 active:opacity-70"
                    >
                      <Text className="text-body-sm font-semibold text-brand">Next</Text>
                      <Icon name="chevron-forward" size={16} color={colors.brand} />
                    </Pressable>
                  )}
                </View>
              </View>
            </View>
          </KeyboardAvoidingView>

          <WishComposerSheet ref={composerRef} onSent={() => setBurst((value) => value + 1)} />
          <WishListSheet ref={wishListRef} />

          {burst > 0 ? (
            <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>
              <ConfettiCannon
                key={burst}
                count={120}
                origin={{ x: SCREEN_WIDTH / 2, y: -20 }}
                autoStart
                fadeOut
                colors={[...CONFETTI_COLORS, palette.white]}
              />
            </View>
          ) : null}
        </BottomSheetModalProvider>
      </GestureHandlerRootView>
    </Modal>
  );
}
