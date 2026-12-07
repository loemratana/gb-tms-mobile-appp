import type { PropsWithChildren, ReactNode } from "react";
import { RefreshControl, ScrollView, View } from "react-native";

import { Container } from "./Container";
import { usePullToRefresh } from "@/shared/hooks/usePullToRefresh";
import { useTabBarInset } from "@/shared/ui/navigation/useTabBarInset";

type ScreenProps = PropsWithChildren<{
  /** Optional fixed header above scroll content (per-tab flexible). */
  header?: ReactNode;
  /** Scroll body content. Default true. */
  scrollable?: boolean;
  /** Horizontal padding on body. Default true. */
  padded?: boolean;
  /** A tab screen: pads the bottom with `useTabBarInset` instead of the default 24. */
  floatingTabBar?: boolean;
  /** Enables pull-to-refresh on the scroll body; the spinner shows until the returned promise settles. */
  onRefresh?: () => Promise<unknown> | unknown;
}>;

/**
 * Flexible tab screen layout:
 *
 * ┌──────────────┐
 * │ header?      │  fixed (optional)
 * ├──────────────┤
 * │ content      │  flex-1 (scroll or static)
 * └──────────────┘
 * │ bottom tabs  │  handled by NativeTabs
 * └──────────────┘
 */
export function Screen({
  header,
  children,
  scrollable = true,
  padded = true,
  floatingTabBar = false,
  onRefresh,
}: ScreenProps) {
  const tabBarInset = useTabBarInset();
  const pullToRefresh = usePullToRefresh(onRefresh);
  const bottomPadding = floatingTabBar ? tabBarInset : 24;

  return (
    <View className="flex-1 bg-subtle">
      {header}

      {scrollable ? (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: bottomPadding }}
          refreshControl={
            onRefresh ? (
              <RefreshControl refreshing={pullToRefresh.isRefreshing} onRefresh={pullToRefresh.onRefresh} />
            ) : undefined
          }
        >
          <Container padded={padded} className="pt-2">
            {children}
          </Container>
        </ScrollView>
      ) : (
        <Container padded={padded} className="pt-2 pb-6" style={{ paddingBottom: floatingTabBar ? tabBarInset : undefined }}>
          {children}
        </Container>
      )}
    </View>
  );
}
