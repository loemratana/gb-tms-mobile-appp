import { BottomSheetModal, BottomSheetScrollView } from "@gorhom/bottom-sheet";
import * as Haptics from "expo-haptics";
import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CelebrationStickerView } from "@/features/celebrations/components/CelebrationStickerView";
import { EmojiPickerSheet } from "@/features/celebrations/components/EmojiPickerSheet";
import { useSendWish } from "@/features/celebrations/hooks/useCelebrations";
import type { Celebration } from "@/features/celebrations/types/celebration.types";
import { composerHeading, defaultReaction, quickReactions, quickWishes } from "@/features/celebrations/utils/celebration.utils";
import { stickersFor } from "@/features/celebrations/utils/stickers";
import { getApiErrorMessage } from "@/shared/api";
import { toast } from "@/shared/stores/toastStore";
import { SheetHeader, sheetBackgroundStyle, sheetHandleIndicatorStyle, useSheetAnimationConfigs, useSheetBackdrop } from "@/shared/ui/BottomSheet";
import { Button } from "@/shared/ui/Button";
import { Icon } from "@/shared/ui/Icon";
import { TextField } from "@/shared/ui/TextField";
import { colors } from "@/shared/ui/theme";

const MAX_MESSAGE = 300;

export type WishComposerSheetRef = {
  present: (celebration: Celebration) => void;
  dismiss: () => void;
};

type WishComposerSheetProps = {
  /** Called once the wish is in, e.g. to burst confetti. */
  onSent?: (celebration: Celebration) => void;
};

function SectionLabel({ children }: { children: string }) {
  return <Text className="mb-2 text-caption font-semibold text-fg-sub">{children}</Text>;
}

/**
 * Write a wish (or tap a ready-made one), optionally add an emoji reaction (any emoji, through the
 * emoji keyboard) and an animated sticker, and send. Present with the celebration to wish.
 */
export const WishComposerSheet = forwardRef<WishComposerSheetRef, WishComposerSheetProps>(function WishComposerSheet(
  { onSent },
  ref,
) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const insets = useSafeAreaInsets();
  const snapPoints = useMemo(() => ["88%"], []);
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  const [message, setMessage] = useState("");
  const [reaction, setReaction] = useState<string | null>(null);
  const [sticker, setSticker] = useState<string | null>(null);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const send = useSendWish();
  const renderBackdrop = useSheetBackdrop(!send.isPending);
  const animationConfigs = useSheetAnimationConfigs();

  useImperativeHandle(ref, () => ({
    present: (next) => {
      setCelebration(next);
      setMessage("");
      setReaction(defaultReaction(next));
      setSticker(null);
      sheetRef.current?.present();
    },
    dismiss: () => sheetRef.current?.dismiss(),
  }));

  const canSend = message.trim().length > 0 && !send.isPending;

  const handleSend = async () => {
    if (!celebration || !canSend) return;
    try {
      await send.mutateAsync({
        occasionKey: celebration.occasionKey,
        recipientId: celebration.person.id,
        message: message.trim(),
        reaction: reaction ?? undefined,
        sticker: sticker ?? undefined,
      });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      sheetRef.current?.dismiss();
      onSent?.(celebration);
    } catch (error) {
      toast.error("Couldn't send your wish", getApiErrorMessage(error));
    }
  };

  const handleSelectReaction = (emoji: string) => {
    setReaction((current) => (current === emoji ? null : emoji));
    void Haptics.selectionAsync();
  };

  const handleSelectSticker = (key: string) => {
    setSticker((current) => (current === key ? null : key));
    void Haptics.selectionAsync();
  };

  // An emoji picked from the keyboard shows up front, so it stays visible as the selected one.
  const reactions = celebration ? quickReactions(celebration) : [];
  const shownReactions = reaction && !reactions.includes(reaction) ? [reaction, ...reactions] : reactions;
  const heading = celebration ? composerHeading(celebration) : null;

  return (
    <>
      <BottomSheetModal
        animationConfigs={animationConfigs}
        ref={sheetRef}
        snapPoints={snapPoints}
        enablePanDownToClose={!send.isPending}
        enableDynamicSizing={false}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize"
        backdropComponent={renderBackdrop}
        backgroundStyle={sheetBackgroundStyle}
        handleIndicatorStyle={sheetHandleIndicatorStyle}
        onDismiss={() => setIsEmojiPickerOpen(false)}
      >
      {celebration && heading ? (
        <BottomSheetScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: Math.max(insets.bottom, 16) + 16 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <SheetHeader
            title={heading.title}
            subtitle={heading.subtitle}
            onClose={send.isPending ? undefined : () => sheetRef.current?.dismiss()}
          />

          <View className="mb-5">
            <SectionLabel>Your wish</SectionLabel>
            <View className="mb-3 flex-row flex-wrap gap-2">
              {quickWishes(celebration).map((wish) => {
                const isPicked = message === wish;
                return (
                  <Pressable
                    key={wish}
                    onPress={() => setMessage(isPicked ? "" : wish)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isPicked }}
                    className={`rounded-full border px-3 py-1.5 ${isPicked ? "border-brand bg-brand-subtle" : "border-line bg-surface"}`}
                  >
                    <Text className={`text-caption ${isPicked ? "font-semibold text-brand-strong" : "text-fg-sub"}`}>{wish}</Text>
                  </Pressable>
                );
              })}
            </View>
            <TextField
              value={message}
              onChangeText={setMessage}
              placeholder="Write your wish…"
              maxLength={MAX_MESSAGE}
              multiline
              isInBottomSheet
              accessibilityLabel="Your wish"
            />
            <Text className="mt-1 self-end text-label text-fg-faint">
              {message.length}/{MAX_MESSAGE}
            </Text>
          </View>

          <View className="mb-5">
            <SectionLabel>Reaction (optional)</SectionLabel>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {shownReactions.map((emoji) => {
                const isSelected = emoji === reaction;
                return (
                  <Pressable
                    key={emoji}
                    onPress={() => handleSelectReaction(emoji)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`React with ${emoji}`}
                    className={`h-12 w-12 items-center justify-center rounded-2xl border-2 ${
                      isSelected ? "border-brand bg-brand-subtle" : "border-transparent bg-field"
                    }`}
                  >
                    <Text style={{ fontSize: 24 }}>{emoji}</Text>
                  </Pressable>
                );
              })}
              <Pressable
                onPress={() => setIsEmojiPickerOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="More emoji"
                className="h-12 w-12 items-center justify-center rounded-2xl border border-dashed border-line bg-surface active:opacity-70"
              >
                <Icon name="add" size={22} color={colors.textMuted} />
              </Pressable>
            </ScrollView>
          </View>

          <View className="mb-6">
            <SectionLabel>Sticker (optional)</SectionLabel>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {stickersFor(celebration.occasion).map((item) => {
                const isSelected = item.key === sticker;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => handleSelectSticker(item.key)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`${item.label} sticker`}
                    className={`w-[84px] items-center rounded-2xl border-2 pb-1.5 ${
                      isSelected ? "border-brand bg-brand-subtle" : "border-transparent bg-field"
                    }`}
                  >
                    <CelebrationStickerView sticker={item.key} size={68} />
                    <Text className={`text-label ${isSelected ? "font-semibold text-brand-strong" : "text-fg-soft"}`}>{item.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <Button label="Send wish" icon="send" isLoading={send.isPending} disabled={!canSend} onPress={() => void handleSend()} />
        </BottomSheetScrollView>
      ) : null}

      </BottomSheetModal>

      <EmojiPickerSheet
        visible={isEmojiPickerOpen}
        onClose={() => setIsEmojiPickerOpen(false)}
        onSelect={(emoji) => {
          setReaction(emoji);
          void Haptics.selectionAsync();
        }}
      />
    </>
  );
});
