import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { IconButton } from "@/shared/ui/IconButton";

type ScreenHeaderProps = {
  title: string;
  /** Scales the title down on dense headers with multiple right actions (e.g. CalendarHeader). */
  titleSize?: "hero" | "heading";
  /** One line of context under the title (counts, date…). */
  subtitle?: ReactNode;
  /** Right-aligned actions, usually `IconButton`s. */
  actions?: ReactNode;
  /** Full-width content under the title row, e.g. a `SearchInput` or `SegmentedControl`. */
  children?: ReactNode;
  /** Shows a back button before the title, for the same header on a pushed (non-tab) screen. */
  onBack?: () => void;
};

/** Header for tab screens: safe-area aware, white, large title (iOS style), no bottom border. */
export function ScreenHeader({ title, titleSize = "hero", subtitle, actions, children, onBack }: ScreenHeaderProps) {
  const titleClass = titleSize === "heading" ? "text-display font-bold tracking-tight text-fg" : "text-hero font-bold tracking-tight text-fg";

  return (
    <SafeAreaView edges={["top"]} className="bg-screen">
      <View className="px-4 pb-3 pt-2">
        <View className="min-h-[44px] flex-row items-center justify-between gap-3">
          {onBack ? (
            <View className="-ml-1">
              <IconButton icon="arrow-back" variant="surface" accessibilityLabel="Go back" onPress={onBack} />
            </View>
          ) : null}
          <View className="min-w-0 flex-1">
            <Text className={titleClass} accessibilityRole="header" numberOfLines={1}>
              {title}
            </Text>
            {typeof subtitle === "string" ? (
              <Text className="mt-0.5 text-caption text-fg-soft" numberOfLines={1}>
                {subtitle}
              </Text>
            ) : (
              subtitle ?? null
            )}
          </View>
          {actions ? <View className="flex-row items-center gap-2">{actions}</View> : null}
        </View>
        {children ? <View className="mt-3">{children}</View> : null}
      </View>
    </SafeAreaView>
  );
}
