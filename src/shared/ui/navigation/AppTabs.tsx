import Ionicons from "@expo/vector-icons/Ionicons";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { requireOptionalNativeModule } from "expo-modules-core";
import { Tabs } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";
import { Platform } from "react-native";

import { APP_FONT_FAMILY, colors } from "@/shared/ui/theme";

import type { TabIconConfig } from "./tabIcons";

type AppTabsProps<TabName extends string> = {
  /** One entry per tab route, in display order. Keys are the route file names. */
  tabs: Record<TabName, TabIconConfig>;
  /** Count badges, e.g. work waiting for review. Zero or missing hides the badge. */
  badgeCounts?: Partial<Record<TabName, number>>;
};

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
// NativeTabs on Android relies on `expo-font`'s `ExpoFontUtils.renderToImageAsync` (SDK 58) and
// `react-native-screens` native tab views. Fall back to JS tabs in Expo Go or older native builds.
export const canUseNativeTabs =
  !isExpoGo && (Platform.OS !== "android" || Boolean(requireOptionalNativeModule("ExpoFontUtils")));

/**
 * The bottom tab bar, drawn by the platform with the same rounded Ionicons: a UITabBar on iOS (Liquid
 * Glass on iOS 26) and a Material 3 navigation bar on Android (falling back to JS Tabs if native tab support is absent).
 */
export function AppTabs<TabName extends string>({ tabs, badgeCounts }: AppTabsProps<TabName>) {
  const entries = Object.entries(tabs) as [TabName, TabIconConfig][];

  if (!canUseNativeTabs) {
    return (
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.brand,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
          tabBarLabelStyle: {
            fontFamily: APP_FONT_FAMILY,
            fontSize: 12,
          },
        }}
      >
        {entries.map(([name, tab]) => {
          const badgeCount = badgeCounts?.[name] ?? 0;
          return (
            <Tabs.Screen
              key={name}
              name={name}
              options={{
                title: tab.label,
                tabBarBadge: badgeCount > 0 ? (badgeCount > 99 ? "99+" : badgeCount) : undefined,
                tabBarBadgeStyle: { backgroundColor: colors.danger, color: colors.textInverse },
                tabBarIcon: ({ focused, size }) => (
                  <Ionicons
                    name={focused ? tab.ion.selected : tab.ion.default}
                    size={size}
                    color={focused ? colors.brand : colors.textMuted}
                  />
                ),
              }}
            />
          );
        })}
      </Tabs>
    );
  }

  return (
    <NativeTabs
      tintColor={colors.brand}
      iconColor={{ default: colors.textMuted, selected: colors.brand }}
      backgroundColor={colors.surface}
      badgeBackgroundColor={colors.danger}
      indicatorColor={colors.brandSubtle}
      rippleColor={colors.brandSubtle}
      labelVisibilityMode="labeled"
      labelStyle={{
        default: { fontFamily: APP_FONT_FAMILY, color: colors.textMuted },
        selected: { fontFamily: APP_FONT_FAMILY, color: colors.brand },
      }}
    >
      {entries.map(([name, tab]) => {
        const badgeCount = badgeCounts?.[name] ?? 0;
        return (
          <NativeTabs.Trigger key={name} name={name}>
            {/* The same rounded Ionicons on iOS and Android, outline at rest and filled when selected. */}
            <NativeTabs.Trigger.Icon
              src={{
                default: <NativeTabs.Trigger.VectorIcon family={Ionicons} name={tab.ion.default} />,
                selected: <NativeTabs.Trigger.VectorIcon family={Ionicons} name={tab.ion.selected} />,
              }}
            />
            <NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
            {badgeCount > 0 ? (
              <NativeTabs.Trigger.Badge>{badgeCount > 99 ? "99+" : String(badgeCount)}</NativeTabs.Trigger.Badge>
            ) : null}
          </NativeTabs.Trigger>
        );
      })}
    </NativeTabs>
  );
}
