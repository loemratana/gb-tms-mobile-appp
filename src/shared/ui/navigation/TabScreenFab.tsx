import type { ComponentProps } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-screens/experimental";

import { canUseNativeTabs } from "./AppTabs";
import { FAB_GAP, FAB_SIZE } from "./constants";
import { FloatingActionButton } from "./FloatingActionButton";

type TabScreenFabProps = Omit<ComponentProps<typeof FloatingActionButton>, "size">;

const containerStyle = { position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 50 } as const;

/**
 * A FAB pinned to the bottom-right of a tab screen, above the tab bar on both platforms.
 * The native safe-area view includes the tab bar's height on iOS (where screens extend under the
 * translucent bar); on Android or JS fallback tabs the screen already ends above the bar.
 */
export function TabScreenFab(props: TabScreenFabProps) {
  const content = (
    <View pointerEvents="box-none" className="items-end" style={{ padding: FAB_GAP }}>
      <FloatingActionButton size={FAB_SIZE} {...props} />
    </View>
  );

  if (!canUseNativeTabs) {
    return (
      <View pointerEvents="box-none" style={containerStyle}>
        {content}
      </View>
    );
  }

  return (
    <SafeAreaView edges={{ bottom: true }} pointerEvents="box-none" style={containerStyle}>
      {content}
    </SafeAreaView>
  );
}
