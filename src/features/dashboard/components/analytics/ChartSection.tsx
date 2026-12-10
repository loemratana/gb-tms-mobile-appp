import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { Icon, type IconName } from "@/shared/ui/Icon";
import { colors } from "@/shared/ui/theme";

type ChartSectionProps = {
  title: string;
  icon: IconName;
  /** Quiet text right of the title, e.g. a total. Hidden when there's an action. */
  meta?: string;
  /** "See all ›" right of the title, e.g. to open the Team ranking. */
  onPressSeeAll?: () => void;
  children: ReactNode;
};

/** One white card of the analytics report: a small icon and title on top, then its content. */
export function ChartSection({ title, icon, meta, onPressSeeAll, children }: ChartSectionProps) {
  return (
    <View className="rounded-2xl bg-surface p-4">
      <View className="mb-4 flex-row items-center gap-2.5">
        <Icon name={icon} size={20} color={colors.textSubtle} />
        <Text className="min-w-0 flex-1 text-body font-semibold text-fg" accessibilityRole="header" numberOfLines={1}>
          {title}
        </Text>
        {onPressSeeAll ? (
          <Pressable
            onPress={onPressSeeAll}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`See all ${title.toLowerCase()}`}
            className="flex-row items-center gap-0.5 active:opacity-60"
          >
            <Text className="text-caption font-medium text-fg-soft">See all</Text>
            <Icon name="chevron-forward" size={14} color={colors.textSubtle} />
          </Pressable>
        ) : meta ? (
          <Text className="text-caption text-fg-soft">{meta}</Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}
