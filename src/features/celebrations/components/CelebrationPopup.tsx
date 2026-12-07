import { useEffect, useMemo, useState } from "react";
import { Dimensions, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";
import ConfettiCannon from "react-native-confetti-cannon";

import { useAuthStore } from "@/features/auth/stores/authStore";
import { CelebrationCard } from "@/features/celebrations/components/CelebrationCard";
import { useTodayCelebrations } from "@/features/celebrations/hooks/useCelebrations";
import { useSeenCelebrations } from "@/features/celebrations/hooks/useSeenCelebrations";
import { useCelebrationStore } from "@/features/celebrations/stores/celebrationStore";
import { celebrationId, sortCelebrations } from "@/features/celebrations/utils/celebration.utils";
import { usePendingAwards } from "@/features/team/hooks/usePerformanceAwards";
import { Icon } from "@/shared/ui/Icon";
import { colors, palette } from "@/shared/ui/theme";

const SCREEN_WIDTH = Dimensions.get("window").width;
const CONFETTI_COLORS = ["#F472B6", "#FB923C", "#FBBF24", "#34D399", "#60A5FA", "#A78BFA"];

/**
 * Pops up birthdays and top performers to celebrate, once a day each, after any top-performer
 * announcement has been closed. Teammates send a gift and a wish; your own shows the wishes you got.
 * Mount once inside the signed-in layouts.
 */
export function CelebrationPopup() {
  const userId = useAuthStore((state) => state.user?.id);
  const isRequested = useCelebrationStore((state) => state.isRequested);
  const closeRequest = useCelebrationStore((state) => state.close);
  const celebrations = useTodayCelebrations(Boolean(userId));
  const pendingAwards = usePendingAwards(Boolean(userId));
  const { seen, isReady, markSeen } = useSeenCelebrations(userId);
  const [index, setIndex] = useState(0);
  const [burst, setBurst] = useState(0);
  // Fixed when the popup opens, so sending a wish (which refetches) doesn't reshuffle the pages.
  const [shownIds, setShownIds] = useState<string[] | null>(null);

  const all = useMemo(() => sortCelebrations(celebrations.data ?? []), [celebrations.data]);
  const unseen = useMemo(() => all.filter((item) => !seen.includes(celebrationId(item))), [all, seen]);
  // The award popup goes first; this one follows once it's closed.
  const isAwardShowing = (pendingAwards.data?.length ?? 0) > 0;

  // Opens once everything is known: the pages are fixed here (React's "adjust state while rendering").
  const toShow = isRequested ? all : unseen;
  const canOpen = shownIds === null && isReady && !isAwardShowing && celebrations.isSuccess;
  if (canOpen && toShow.length > 0) {
    setShownIds(toShow.map(celebrationId));
    setIndex(0);
    setBurst((value) => value + 1);
  }

  // Asked to open (header, award popup, a wish notification) on a day with nothing to show.
  const isEmptyRequest = canOpen && isRequested && toShow.length === 0;
  useEffect(() => {
    if (isEmptyRequest) closeRequest();
  }, [isEmptyRequest, closeRequest]);

  const pages = useMemo(
    () => (shownIds ?? []).map((id) => all.find((item) => celebrationId(item) === id)).filter((item) => item !== undefined),
    [all, shownIds],
  );
  const current = pages[Math.min(index, pages.length - 1)];

  const close = () => {
    if (shownIds) markSeen(shownIds);
    setShownIds(null);
    closeRequest();
  };

  if (!current) return null;
  const isLast = index >= pages.length - 1;

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
        <View className="flex-1 items-center justify-center px-5" style={{ backgroundColor: colors.overlay }}>
          <View className="w-full max-w-[420px] overflow-hidden rounded-[28px] bg-surface" style={{ maxHeight: "88%" }}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bounces={false}>
              <CelebrationCard
                key={celebrationId(current)}
                celebration={current}
                onSent={() => setBurst((value) => value + 1)}
              />
            </ScrollView>

            <View className="flex-row items-center justify-between border-t border-line-soft px-5 py-3">
              <Pressable onPress={close} accessibilityRole="button" hitSlop={8} className="py-1 active:opacity-70">
                <Text className="text-body-sm font-semibold text-fg-soft">{isLast ? "Close" : "Maybe later"}</Text>
              </Pressable>

              {pages.length > 1 ? (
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
    </Modal>
  );
}
