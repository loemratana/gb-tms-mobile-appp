import { Pressable, Text, View } from "react-native";

import {
  formatNotificationTime,
  getNotificationActionText,
  getNotificationContentText,
  getSenderAvatarUrl,
} from "@/features/notifications/utils/notification.utils";
import { Icon } from "@/shared/ui/Icon";
import { Avatar } from "@/features/users/components/Avatar";
import type { Notification, NotificationType } from "@/features/notifications/types/notification.types";
import { colors, getAndroidRipple, palette, pressFeedback, withAlpha } from "@/shared/ui/theme";

const AVATAR_SIZE = 40 as const;

const TYPE_ACCENT: Record<NotificationType, string> = {
  get TASK_ASSIGNED() { return colors.brand; },
  get TASK_APPROVED() { return colors.brand; },
  get TASK_REJECTED() { return colors.danger; },
  get COMMENT() { return palette.blue[500]; },
  get STATUS_UPDATE() { return palette.violet[500]; },
  get TASK_REMINDER() { return colors.warning; },
  get MEETING() { return colors.success; },
  get REVIEW_REQUEST() { return palette.violet[500]; },
  get MENTION() { return palette.blue[500]; },
  get AWARD() { return colors.warning; },
  get CELEBRATION() { return palette.violet[500]; },
  get SYSTEM() { return colors.textMuted; },
};

/** Small white glyph shown on the avatar's type badge. */
function TypeGlyph({ type }: { type: NotificationType }) {
  const props = { size: 11, color: colors.textInverse };
  switch (type) {
    case "TASK_ASSIGNED":
    case "TASK_APPROVED":
      return <Icon name="checkmark-circle-outline" {...props} />;
    case "TASK_REJECTED":
      return <Icon name="close-circle" {...props} />;
    case "COMMENT":
      return <Icon name="chatbubble" {...props} />;
    case "TASK_REMINDER":
      return <Icon name="notifications" {...props} />;
    case "MEETING":
      return <Icon name="calendar" {...props} />;
    case "REVIEW_REQUEST":
      return <Icon name="document-text" {...props} />;
    case "MENTION":
      return <Icon name="at" {...props} />;
    case "AWARD":
      return <Icon name="trophy" {...props} />;
    case "CELEBRATION":
      return <Icon name="gift" {...props} />;
    case "SYSTEM":
      return <Icon name="megaphone" {...props} />;
    default:
      return <Icon name="refresh" {...props} />;
  }
}

type NotificationItemProps = {
  notification: Notification;
  onPress: (notification: Notification) => void;
  onLongPress: (notification: Notification) => void;
};

/** One notification row: avatar with type badge, "Sender action", preview text and time. */
export function NotificationItem({ notification, onPress, onLongPress }: NotificationItemProps) {
  const actionText = getNotificationActionText(notification);
  const contentText = getNotificationContentText(notification);
  const avatarUrl = getSenderAvatarUrl(notification.senderAvatarUrl);
  const accent = TYPE_ACCENT[notification.type];
  const isUnread = !notification.isRead;

  return (
    <Pressable
      onPress={() => onPress(notification)}
      onLongPress={() => onLongPress(notification)}
      delayLongPress={350}
      accessibilityRole="button"
      accessibilityLabel={`${isUnread ? "Unread. " : ""}${notification.sender} ${actionText}. ${contentText}`}
      accessibilityHint="Opens the task. Long press for more options."
      android_ripple={getAndroidRipple()}
      className={`flex-row gap-3 px-4 py-3 ${pressFeedback.showsPressedHighlight ? "active:bg-subtle" : ""}`}
      style={{ backgroundColor: isUnread ? withAlpha(colors.brand, 0.06) : colors.card }}
    >
      <View>
        <Avatar name={notification.sender} imageUrl={avatarUrl} size={AVATAR_SIZE} />
        <View
          className="absolute -bottom-0.5 -right-0.5 h-5 w-5 items-center justify-center rounded-full border-2 border-surface"
          style={{ backgroundColor: accent }}
        >
          <TypeGlyph type={notification.type} />
        </View>
      </View>

      <View className="min-w-0 flex-1">
        <View className="flex-row items-start gap-2">
          <Text className="flex-1 text-body-sm text-fg-sub" numberOfLines={2}>
            <Text className="font-semibold text-fg">{notification.sender}</Text>{" "}
            {actionText.charAt(0).toLowerCase() + actionText.slice(1)}
          </Text>
          <Text className="mt-0.5 text-micro text-fg-faint">
            {formatNotificationTime(notification.timestamp)}
          </Text>
        </View>

        <Text className="mt-0.5 text-caption text-fg-soft" numberOfLines={2}>
          {contentText}
        </Text>
      </View>

      <View className="w-2 items-center pt-1.5">
        {isUnread ? (
          <View className="h-2 w-2 rounded-full" style={{ backgroundColor: colors.brand }} />
        ) : null}
      </View>
    </Pressable>
  );
}
