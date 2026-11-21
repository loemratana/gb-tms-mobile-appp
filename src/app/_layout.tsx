import "@/config/sentry.config";
import "../../global.css";
import "@/shared/ui/nativewind-interop";

import * as Sentry from "@sentry/react-native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { useEffect, type ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";

import { APP_FONTS } from "@/config/fonts";
import { useRouteGuards } from "@/features/auth/hooks/useRouteGuards";
import { ReminderAlarmPopup } from "@/features/tasks/components/reminders/ReminderAlarmPopup";
import {
  consumeInitialNotification,
  startPushListeners,
} from "@/features/notifications/services/pushNotifications";
import { useAuthStore } from "@/features/auth/stores/authStore";
import { AppProviders } from "@/shared/providers/AppProviders";
import { colors } from "@/shared/ui/theme";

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

  if (!isHydrated || !isFontReady) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.mutedBg,
        }}
      >
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  return children;
}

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
  return (
    <AppProviders>
      <AuthBootstrap>
        <GuardedStack />
        <ReminderAlarmPopup />
      </AuthBootstrap>
    </AppProviders>
  );
}

export default Sentry.wrap(RootLayout);
