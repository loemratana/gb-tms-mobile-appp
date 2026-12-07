import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";

import { WishComposer } from "@/features/celebrations/components/WishComposer";
import type { Celebration, CelebrationWish } from "@/features/celebrations/types/celebration.types";
import { celebrationHeadline, giftEmoji, wishesSummary } from "@/features/celebrations/utils/celebration.utils";
import { AvatarStack } from "@/features/tasks/components/shared/AvatarStack";
import { Avatar } from "@/features/users/components/Avatar";

/** Warm party colours for birthdays, gold for top places. Decorative, so the same in both themes. */
const HEADER_COLORS = {
  BIRTHDAY: ["#F472B6", "#FB923C"],
  TOP_PERFORMER: ["#F59E0B", "#FBBF24"],
} as const;

function WishRow({ wish }: { wish: CelebrationWish }) {
  return (
    <View className="flex-row items-start gap-3 py-2">
      <Avatar name={wish.senderName} imageUrl={wish.senderAvatarUrl} size={32} />
      <View className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-field px-3 py-2">
        <Text className="text-caption font-semibold text-fg">{wish.senderName}</Text>
        <Text className="mt-0.5 text-body-sm text-fg-sub">
          {giftEmoji(wish.gift)} {wish.message ?? "Sent you a gift"}
        </Text>
      </View>
    </View>
  );
}

/** What you sent, shown in place of the composer once your wish is in. */
function SentWish({ wish, name }: { wish: CelebrationWish; name: string }) {
  return (
    <View className="items-center rounded-2xl bg-success-subtle px-4 py-4">
      <Text style={{ fontSize: 34 }}>{giftEmoji(wish.gift)}</Text>
      <Text className="mt-1 text-body font-semibold text-fg">Your wish is on its way!</Text>
      <Text className="mt-0.5 text-center text-caption text-fg-soft" numberOfLines={2}>
        {wish.message ? `“${wish.message}”` : `You sent ${name} a gift`}
      </Text>
    </View>
  );
}

type CelebrationCardProps = {
  celebration: Celebration;
  onSent?: () => void;
};

/** One celebration: a colourful header with the person, who already wished them, and your wish. */
export function CelebrationCard({ celebration, onSent }: CelebrationCardProps) {
  const headline = celebrationHeadline(celebration);
  const senders = celebration.wishes.map((wish) => ({ id: wish.senderId, name: wish.senderName, avatarUrl: wish.senderAvatarUrl ?? undefined }));
  const firstName = celebration.person.fullName.split(" ")[0];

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
        <View className="flex-row items-center gap-2.5">
          {senders.length > 0 ? <AvatarStack people={senders} maxVisible={4} size={24} /> : <Text style={{ fontSize: 18 }}>💌</Text>}
          <Text className="flex-1 text-caption text-fg-soft">{wishesSummary(celebration)}</Text>
        </View>

        {celebration.mine ? (
          celebration.wishes.length > 0 ? (
            <View>
              {celebration.wishes.slice(0, 6).map((wish) => (
                <WishRow key={wish.id} wish={wish} />
              ))}
            </View>
          ) : null
        ) : celebration.myWish ? (
          <SentWish wish={celebration.myWish} name={firstName} />
        ) : (
          <WishComposer celebration={celebration} onSent={onSent} />
        )}
      </View>
    </View>
  );
}
