// First, so it can hide library warnings that fire while later imports load.
import "@/config/logbox.config";
import "@/config/sentry.config";
import "../../global.css";
import "@/shared/ui/nativewind-interop";

import * as Sentry from "@sentry/react-native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { Fragment, useCallback, useEffect, useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { APP_FONTS } from "@/config/fonts";
import { useRouteGuards } from "@/features/auth/hooks/useRouteGuards";
import { ReminderAlarmPopup } from "@/features/tasks/components/reminders/ReminderAlarmPopup";
import {
  consumeInitialNotification,
  startPushListeners,
} from "@/features/notifications/services/pushNotifications";
import { useAuthStore } from "@/features/auth/stores/authStore";
import { AppProviders } from "@/shared/providers/AppProviders";
import { DoneMarkSplash } from "@/shared/ui/DoneMarkSplash";
import { colors, useColorSchemeName } from "@/shared/ui/theme";

// The native launch frame (a blank brand tile) stays up until the in-app splash draws the same
// picture, so the handoff between them is invisible. See DoneMarkSplash.
void SplashScreen.preventAutoHideAsync();

function AuthBootstrap({ children }: { children: ReactNode }) {
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const hydrate = useAuthStore((s) => s.hydrate);
  // The app font. If it fails to load, carry on with the system font rather than blocking the app.
  const [areFontsLoaded, fontError] = useFonts(APP_FONTS);
  const isFontReady = areFontsLoaded || Boolean(fontError);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    const stopListening = startPushListeners();
    return stopListening;
  }, []);

  useEffect(() => {
    if (isHydrated) {
      void consumeInitialNotification();
    }
  }, [isHydrated]);

  const isAppReady = isHydrated && isFontReady;
  const [isSplashDone, setIsSplashDone] = useState(false);
  const hideNativeSplash = useCallback(() => {
    void SplashScreen.hideAsync();
  }, []);
  const finishSplash = useCallback(() => setIsSplashDone(true), []);

  return (
    // Own full-size container: the splash covers it absolutely, and it gives the app a definite size.
    <View style={styles.bootstrap}>
      {/* The app mounts underneath while the splash plays, so it's ready the moment it fades. */}
      {isAppReady ? children : null}
      {isSplashDone ? null : (
        <DoneMarkSplash
          isAppReady={isAppReady}
          isWordmarkReady={isFontReady}
          onFirstFrame={hideNativeSplash}
          onFinish={finishSplash}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ bootstrap: { flex: 1 } });

/**
 * Route groups are gated here, so deep links and notification taps can't open
 * a screen the session isn't allowed to see. When a guard flips (sign-in,
 * sign-out, 401), Expo Router redirects to `index`, which picks the right home.
 */
function GuardedStack() {
  const { isSignedIn, canAccessEmployeeArea, canAccessManagerArea } = useRouteGuards();

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="auth" />
      </Stack.Protected>
      <Stack.Protected guard={canAccessEmployeeArea}>
        <Stack.Screen name="(employee)" />
      </Stack.Protected>
      <Stack.Protected guard={canAccessManagerArea}>
        <Stack.Screen name="(manager)" />
      </Stack.Protected>
    </Stack>
  );
}

function RootLayout() {
  // Light/dark switch: remount the screens so every colour is read again. Navigation state lives in
  // the router's container, so the user stays where they were; only unsaved local input resets.
  const colorScheme = useColorSchemeName();

  return (
    <AppProviders>
      <AuthBootstrap>
        <Fragment key={colorScheme}>
          <GuardedStack />
          <ReminderAlarmPopup />
        </Fragment>
      </AuthBootstrap>
    </AppProviders>
  );
}

export default Sentry.wrap(RootLayout);
