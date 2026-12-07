import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { Fragment, type ReactNode } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { queryClient } from "@/config/query.config";
import { ToastHost } from "@/shared/ui/ToastHost";
import { getThemeVars, useColorSchemeName } from "@/shared/ui/theme";

/** App-wide providers: server-state cache, safe areas, gestures, theme variables, sheets and toasts. */
export function AppProviders({ children }: { children: ReactNode }) {
  // Re-renders when the phone switches light/dark, so the class variables below follow it.
  const colorScheme = useColorSchemeName();

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          {/* Colour-class variables for the light/dark token set; wraps the sheet provider so
              bottom sheets (rendered in its portal) resolve them too. */}
          <View className="flex-1" style={getThemeVars()}>
            <StatusBar style="auto" />
            <BottomSheetModalProvider>{children}</BottomSheetModalProvider>
            {/* After the sheets, so success / error toasts draw on top of them. Keyed on the
                scheme so it redraws in the new colours. */}
            <Fragment key={colorScheme}>
              <ToastHost />
            </Fragment>
          </View>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
