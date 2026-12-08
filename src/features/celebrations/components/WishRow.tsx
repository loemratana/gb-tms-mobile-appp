import { Text, View } from "react-native";

import { CelebrationStickerView } from "@/features/celebrations/components/CelebrationStickerView";
import type { CelebrationWish } from "@/features/celebrations/types/celebration.types";
import { formatNotificationTime } from "@/features/notifications/utils/notification.utils";
import { Avatar } from "@/features/users/components/Avatar";

/** One teammate's wish: who, when, their emoji and message, and their sticker playing beside it. */
export function WishRow({ wish }: { wish: CelebrationWish }) {
  return (
    <View className="flex-row items-start gap-3 py-2">
      <Avatar name={wish.senderName} imageUrl={wish.senderAvatarUrl} size={32} />
      <View className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-field px-3 py-2">
        <View className="flex-row items-baseline justify-between gap-2">
          <Text className="flex-1 text-caption font-semibold text-fg" numberOfLines={1}>
            {wish.senderName}
          </Text>
          {wish.createdAt ? <Text className="text-label text-fg-faint">{formatNotificationTime(wish.createdAt)}</Text> : null}
        </View>
        <Text className="mt-0.5 text-body-sm text-fg-sub">
          {wish.reaction ? `${wish.reaction} ` : ""}
          {wish.message}
        </Text>
      </View>
      {wish.sticker ? <CelebrationStickerView sticker={wish.sticker} size={48} /> : null}
    </View>
  );
}
