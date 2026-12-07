import { fireEvent, render, screen } from "@testing-library/react-native";
import { Platform } from "react-native";

import { Button } from "./Button";

describe(`Button (${Platform.OS})`, () => {
  it("calls onPress", async () => {
    const handlePress = jest.fn();
    await render(<Button label="Save" onPress={handlePress} />);

    await fireEvent.press(screen.getByRole("button", { name: "Save" }));

    expect(handlePress).toHaveBeenCalledTimes(1);
  });

  it("blocks presses and reports busy while loading", async () => {
    const handlePress = jest.fn();
    await render(<Button label="Save" isLoading onPress={handlePress} />);

    const button = screen.getByRole("button", { name: "Save" });
    await fireEvent.press(button);

    expect(handlePress).not.toHaveBeenCalled();
    expect(button.props.accessibilityState).toMatchObject({ disabled: true, busy: true });
  });

  it("uses the platform's press feedback", async () => {
    await render(<Button label="Save" onPress={jest.fn()} />);

    // Pressable turns `android_ripple` into a native foreground drawable on the view it renders.
    const foreground = screen.getByRole("button", { name: "Save" }).props.nativeForegroundAndroid;
    if (Platform.OS === "android") {
      expect(foreground).toMatchObject({ type: "RippleAndroid" });
    } else {
      expect(foreground).toBeUndefined();
    }
  });
});
