import { render } from "@testing-library/react-native";
import { Platform } from "react-native";

import { Icon } from "./Icon";

/** Name of the component type at the root of the rendered tree. */
async function renderedTypeName(element: React.ReactElement): Promise<string> {
  const { toJSON } = await render(element);
  const tree = toJSON();
  return tree && !Array.isArray(tree) ? String(tree.type) : "";
}

describe(`Icon (${Platform.OS})`, () => {
  it("resolves the platform implementation", async () => {
    const type = await renderedTypeName(<Icon name="trash-outline" color="#000" />);
    // iOS draws a native SF Symbol view; Android and the fallback draw a font glyph (Text).
    if (Platform.OS === "ios") {
      expect(type).not.toBe("Text");
    } else {
      expect(type).toBe("Text");
    }
  });

  it("falls back to the Ionicon for unmapped names", async () => {
    expect(await renderedTypeName(<Icon name="planet-outline" color="#000" />)).toBe("Text");
  });
});
