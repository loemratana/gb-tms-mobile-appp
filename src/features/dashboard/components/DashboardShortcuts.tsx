import { Fragment } from "react";
import { Pressable, Text, View } from "react-native";

import { usePendingReviewCount } from "@/features/tasks/hooks/usePendingReviewCount";
import { Icon, type IconName } from "@/shared/ui/Icon";
import {
  colors,
  componentRadius,
  getAndroidRipple,
  getReadableTextColor,
  iconSize,
  layout,
  pressFeedback,
} from "@/shared/ui/theme";

type ShortcutRowProps = {
  icon: IconName;
  /** Solid fill of the icon square; the icon is drawn white on it. */
  iconBackground: string;
  title: string;
  subtitle: string;
  badgeCount?: number;
  onPress: () => void;
};

/** A list row: icon on a solid colour square, title, one line of context, chevron. */
function ShortcutRow({ icon, iconBackground, title, subtitle, badgeCount, onPress }: ShortcutRowProps) {
  const iconInk = getReadableTextColor(iconBackground);
  const badgeInk = getReadableTextColor(colors.warning);

  return (
    <Pressable
      onPress={onPress}
      android_ripple={getAndroidRipple()}
      accessibilityRole="button"
      accessibilityLabel={badgeCount ? `${title}, ${badgeCount} waiting` : title}
      accessibilityHint={subtitle}
      className={`flex-row items-center gap-3 px-4 py-2.5 ${pressFeedback.showsPressedHighlight ? "active:bg-field" : ""}`}
      style={{ minHeight: layout.rowMinHeight }}
    >
      <View className="h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: iconBackground }}>
        <Icon name={icon} size={iconSize.row} color={iconInk} />
      </View>
      <View className="min-w-0 flex-1">
        <Text className="text-body font-medium text-fg">{title}</Text>
        <Text className="text-caption text-fg-soft" numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      {badgeCount ? (
        <View className="min-w-6 items-center rounded-full bg-warning px-2 py-0.5">
          <Text className="text-label font-bold" style={{ color: badgeInk }}>
            {badgeCount}
          </Text>
        </View>
      ) : null}
      <Icon name="chevron-forward" size={iconSize.inline} color={colors.textSubtle} />
    </Pressable>
  );
}

type DashboardShortcutsProps = {
  /** Show the review queue row (and fetch its count). */
  canReview: boolean;
  /**
   * Keep the row when nothing is waiting. Off for employees: work reaches them only on tasks they
   * created, so the row appears just when someone has submitted to them.
   */
  isReviewQueueAlwaysShown?: boolean;
  onOpenReviewQueue?: () => void;
  onOpenMySubmissions: () => void;
  onOpenTeam: () => void;
  /** Second line of the Team row, e.g. "Your direct reports and department". */
  teamSubtitle: string;
};

/** Dashboard links: review queue (work submitted to the user), their own submissions, and their team. */
export function DashboardShortcuts({
  canReview,
  isReviewQueueAlwaysShown = true,
  onOpenReviewQueue,
  onOpenMySubmissions,
  onOpenTeam,
  teamSubtitle,
}: DashboardShortcutsProps) {
  const { count: pendingCount } = usePendingReviewCount(canReview);

  const rows: ShortcutRowProps[] = [
    ...(canReview && onOpenReviewQueue && (isReviewQueueAlwaysShown || pendingCount > 0)
      ? [
          {
            icon: "shield-checkmark-outline" as const,
            iconBackground: colors.warning,
            title: "Review queue",
            subtitle:
              pendingCount > 0
                ? `${pendingCount} submission${pendingCount === 1 ? "" : "s"} waiting for you`
                : "Nothing waiting for review",
            badgeCount: pendingCount,
            onPress: onOpenReviewQueue,
          },
        ]
      : []),
    { icon: "paper-plane-outline", iconBackground: colors.brand, title: "My submissions", subtitle: "Work you've submitted and its review results", onPress: onOpenMySubmissions },
    { icon: "people-outline", iconBackground: colors.success, title: "Team", subtitle: teamSubtitle, onPress: onOpenTeam },
  ];

  return (
    <View className="overflow-hidden bg-surface" style={{ borderRadius: componentRadius.list }}>
      {rows.map((row, index) => (
        <Fragment key={row.title}>
          {/* Hairline starts under the text, past the 36pt icon square. */}
          {index > 0 ? <View className="h-px bg-line-soft" style={{ marginLeft: 16 + 36 + 12 }} /> : null}
          <ShortcutRow {...row} />
        </Fragment>
      ))}
    </View>
  );
}
