import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { useSendWish } from "@/features/celebrations/hooks/useCelebrations";
import type { Celebration, CelebrationGift } from "@/features/celebrations/types/celebration.types";
import { defaultGift, GIFTS, quickWishes } from "@/features/celebrations/utils/celebration.utils";
import { getApiErrorMessage } from "@/shared/api";
import { toast } from "@/shared/stores/toastStore";
import { Button } from "@/shared/ui/Button";
import { colors } from "@/shared/ui/theme";

const MAX_MESSAGE = 300;

type WishComposerProps = {
  celebration: Celebration;
  /** Called after the wish is sent, e.g. to burst confetti. */
  onSent?: () => void;
};

/** Pick a gift sticker, tap a ready-made wish or write your own, and send. */
export function WishComposer({ celebration, onSent }: WishComposerProps) {
  const [gift, setGift] = useState<CelebrationGift>(() => defaultGift(celebration));
  const [message, setMessage] = useState("");
  const send = useSendWish();

  const submit = async () => {
    try {
      await send.mutateAsync({
        occasionKey: celebration.occasionKey,
        recipientId: celebration.person.id,
        gift,
        message: message.trim() || undefined,
      });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSent?.();
    } catch (error) {
      toast.error("Couldn't send your wish", getApiErrorMessage(error));
    }
  };

  return (
    <View className="gap-3">
      <Text className="text-caption font-semibold text-fg-sub">Pick a gift</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {GIFTS.map((item) => {
          const isSelected = item.id === gift;
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                setGift(item.id);
                void Haptics.selectionAsync();
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={item.label}
              className={`h-14 w-14 items-center justify-center rounded-2xl border-2 ${
                isSelected ? "border-brand bg-brand-subtle" : "border-transparent bg-field"
              }`}
              style={{ transform: [{ scale: isSelected ? 1.06 : 1 }] }}
            >
              <Text style={{ fontSize: 26 }}>{item.emoji}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View className="flex-row flex-wrap gap-2">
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

      <TextInput
        value={message}
        onChangeText={setMessage}
        placeholder="Or write your own wish…"
        placeholderTextColor={colors.textSubtle}
        maxLength={MAX_MESSAGE}
        multiline
        className="min-h-[64px] rounded-2xl border border-line bg-surface px-3.5 py-3 text-body text-fg"
        style={{ textAlignVertical: "top" }}
        accessibilityLabel="Your wish"
      />

      <Button label="Send wish" icon="send" isLoading={send.isPending} onPress={() => void submit()} />
    </View>
  );
}
