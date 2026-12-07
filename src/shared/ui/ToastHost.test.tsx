import { act, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { toast, useToastStore } from "@/shared/stores/toastStore";

import { ToastHost } from "./ToastHost";

// Reanimated's native runtime isn't available under Jest; the toast only needs a plain view and
// its enter/exit presets, and the mark is stubbed so the test can see which icon was chosen.
jest.mock("react-native-reanimated", () => {
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  const preset = { duration: () => preset };
  return { __esModule: true, default: { View }, FadeInUp: preset, FadeOutUp: preset };
});
jest.mock("./DoneMark", () => {
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  return { DoneMark: () => <View testID="done-mark" /> };
});
jest.mock("expo-haptics", () => ({
  notificationAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: "success", Error: "error", Warning: "warning" },
}));

const SAFE_AREA = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

function renderHost() {
  return render(
    <SafeAreaProvider initialMetrics={SAFE_AREA}>
      <ToastHost />
    </SafeAreaProvider>,
  );
}

describe("ToastHost", () => {
  afterEach(async () => {
    await act(async () => useToastStore.setState({ current: null }));
  });

  it("plays the Done Mark for a success", async () => {
    await renderHost();
    await act(async () => toast.success("Task created", "Assigned to Dara."));

    expect(screen.getByText("Task created")).toBeTruthy();
    expect(screen.queryByTestId("done-mark")).not.toBeNull();
  });

  it("keeps the plain icon for errors", async () => {
    await renderHost();
    await act(async () => toast.error("Couldn't delete the task"));

    expect(screen.getByText("Couldn't delete the task")).toBeTruthy();
    expect(screen.queryByTestId("done-mark")).toBeNull();
  });
});
