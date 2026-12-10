import { Stack } from "expo-router";

import { NotificationSheetProvider } from "@/features/notifications/components/NotificationSheetProvider";
import { CreateTaskSheetProvider } from "@/features/tasks/components/create/CreateTaskSheetProvider";
import { CelebrationPopup } from "@/features/celebrations/components/CelebrationPopup";
import { PerformanceAwardPopup } from "@/features/team/components/PerformanceAwardPopup";

/**
 * The signed-in app, for everyone. Screens decide what to show from the user's permissions
 * (`useCapabilities`), so there is no separate manager or employee area.
 */
export default function MainLayout() {
  return (
    <NotificationSheetProvider>
      <CreateTaskSheetProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="tasks/[id]"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="submit-work/[id]"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="team/index"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="rooms/index"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="rooms/[id]"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="meetings/new"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="meetings/scan"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="meetings/check-in-code"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="meetings/[id]"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="team/[id]"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="reviews"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="my-progress"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="celebrations"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="settings"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="submissions"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="team-analytics"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
          <Stack.Screen
            name="my-tasks"
            options={{
              animation: "slide_from_right",
              presentation: "card",
            }}
          />
        </Stack>
        <PerformanceAwardPopup />
        <CelebrationPopup />
      </CreateTaskSheetProvider>
    </NotificationSheetProvider>
  );
}
