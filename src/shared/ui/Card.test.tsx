import { fireEvent, render, screen } from "@testing-library/react-native";
import { Platform, Text } from "react-native";

import { Card } from "./Card";

describe(`Card (${Platform.OS})`, () => {
  it("renders a flat surface without a border or shadow on the default variant", async () => {
    await render(
      <Card accessibilityLabel="Details card">
        <Text>Content</Text>
      </Card>,
    );

    const card = screen.getByLabelText("Details card");
    expect(card.props.className).not.toContain("border");
    expect(card.props.style).toBeUndefined();
  });

  it("omits borders and shadows on the subtle variant", async () => {
    await render(
      <Card variant="subtle" accessibilityLabel="Summary card">
        <Text>Summary</Text>
      </Card>,
    );

    const card = screen.getByLabelText("Summary card");
    expect(card.props.className).not.toContain("border");
    expect(card.props.style).toBeUndefined();
  });

  it("renders as a pressable button without border or shadow when onPress is provided", async () => {
    const handlePress = jest.fn();
    await render(
      <Card onPress={handlePress} accessibilityLabel="Open item">
        <Text>Tap me</Text>
      </Card>,
    );

    const button = screen.getByRole("button", { name: "Open item" });
    expect(button.props.className).not.toContain("border");
    expect(button.props.style).toBeUndefined();

    await fireEvent.press(button);
    expect(handlePress).toHaveBeenCalledTimes(1);
  });
});
