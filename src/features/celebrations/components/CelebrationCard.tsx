import { LinearGradient } from "expo-linear-gradient";
import { Pressable, Text, View } from "react-native";

import { CelebrationStickerView } from "@/features/celebrations/components/CelebrationStickerView";
import { WishRow } from "@/features/celebrations/components/WishRow";
import type { Celebration, CelebrationWish } from "@/features/celebrations/types/celebration.types";
import { celebrationHeadline, composerHeading, wishesSummary } from "@/features/celebrations/utils/celebration.utils";
import { AvatarStack } from "@/features/tasks/components/shared/AvatarStack";
import { Avatar } from "@/features/users/components/Avatar";
import { Button } from "@/shared/ui/Button";
import { Icon } from "@/shared/ui/Icon";
import { colors } from "@/shared/ui/theme";

/** Warm party colours for birthdays, gold for top places. Decorative, so the same in both themes. */
const HEADER_COLORS = {
  BIRTHDAY: ["#F472B6", "#FB923C"],
  TOP_PERFORMER: ["#F59E0B", "#FBBF24"],
} as const;

/** Your own card shows this many wishes; the rest are one tap away. */
const INLINE_WISHES = 3;

/** What you sent, shown in place of the composer once your wish is in. */
function SentWish({ wish }: { wish: CelebrationWish }) {
  return (
    <View className="items-center rounded-2xl bg-success-subtle px-4 py-4">
      {wish.sticker ? (
        <CelebrationStickerView sticker={wish.sticker} size={96} />
      ) : (
        <Text style={{ fontSize: 34 }}>{wish.reaction ?? "💌"}</Text>
      )}
      <Text className="mt-1 text-body font-semibold text-fg">Your wish is on its way!</Text>
      <Text className="mt-0.5 text-center text-caption text-fg-soft" numberOfLines={2}>
        {wish.sticker && wish.reaction ? `${wish.reaction} ` : ""}
        {`“${wish.message}”`}
      </Text>
    </View>
  );
}

type CelebrationCardProps = {
  celebration: Celebration;
  /** Opens the wish composer for this celebration. */
  onWish?: (celebration: Celebration) => void;
  /** Opens everyone's wishes for this celebration. */
  onShowWishes?: (celebration: Celebration) => void;
};

/** One celebration: a colourful header with the person, who already wished them, and your wish. */
export function CelebrationCard({ celebration, onWish, onShowWishes }: CelebrationCardProps) {
  const headline = celebrationHeadline(celebration);
  const hasWishes = celebration.wishCount > 0;
  const senders = celebration.wishes.map((wish) => ({ id: wish.senderId, name: wish.senderName, avatarUrl: wish.senderAvatarUrl ?? undefined }));

  return (
    <View>
      <LinearGradient
        colors={[...HEADER_COLORS[celebration.occasion]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ alignItems: "center", paddingTop: 24, paddingBottom: 20, paddingHorizontal: 20 }}
      >
        <View>
          <View className="rounded-full p-1" style={{ backgroundColor: "rgba(255,255,255,0.55)" }}>
            <Avatar name={celebration.person.fullName} imageUrl={celebration.person.avatarUrl} size={88} />
          </View>
          <View
            className="absolute -bottom-1 -right-1 h-10 w-10 items-center justify-center rounded-full bg-white"
            style={{ elevation: 3, shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } }}
          >
            <Text style={{ fontSize: 22 }}>{headline.emoji}</Text>
          </View>
        </View>
        <Text className="mt-3 text-center text-title font-bold text-white" accessibilityRole="header">
          {headline.title}
        </Text>
        <Text className="mt-0.5 text-center text-body-sm font-medium" style={{ color: "rgba(255,255,255,0.9)" }}>
          {headline.subtitle}
        </Text>
        {celebration.person.positionName && !celebration.mine ? (
          <View className="mt-2 rounded-full px-2.5 py-0.5" style={{ backgroundColor: "rgba(255,255,255,0.25)" }}>
            <Text className="text-label font-semibold text-white">{celebration.person.positionName}</Text>
          </View>
        ) : null}
      </LinearGradient>

      <View className="gap-4 p-5">
        <Pressable
          onPress={hasWishes ? () => onShowWishes?.(celebration) : undefined}
          disabled={!hasWishes}
          accessibilityRole={hasWishes ? "button" : undefined}
          accessibilityHint={hasWishes ? "Shows everyone's wishes" : undefined}
          className="flex-row items-center gap-2.5 active:opacity-70"
        >
          {senders.length > 0 ? <AvatarStack people={senders} maxVisible={4} size={24} /> : <Text style={{ fontSize: 18 }}>💌</Text>}
          <Text className="flex-1 text-caption text-fg-soft">{wishesSummary(celebration)}</Text>
          {hasWishes ? (
            <View className="flex-row items-center">
              <Text className="text-caption font-semibold text-brand">See all</Text>
              <Icon name="chevron-forward" size={14} color={colors.brand} />
            </View>
          ) : null}
        </Pressable>

        {celebration.mine ? (
          hasWishes ? (
            <View>
              {celebration.wishes.slice(0, INLINE_WISHES).map((wish) => (
                <WishRow key={wish.id} wish={wish} />
              ))}
              {celebration.wishCount > INLINE_WISHES ? (
                <Button
                  label={`See all ${celebration.wishCount} wishes`}
                  variant="outline"
                  size="sm"
                  onPress={() => onShowWishes?.(celebration)}
                />
              ) : null}
            </View>
          ) : null
        ) : celebration.myWish ? (
          <SentWish wish={celebration.myWish} />
        ) : (
          <Button label={composerHeading(celebration).title} icon="send" onPress={() => onWish?.(celebration)} />
        )}
      </View>
    </View>
  );
}
