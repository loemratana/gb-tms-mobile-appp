type AppearanceListener = (preferences: { colorScheme: "light" | "dark" | null }) => void;

describe("live colour scheme", () => {
  // Other modules (NativeWind) listen too, so keep every listener and notify them all.
  let appearanceListeners: AppearanceListener[] = [];
  const emitAppearance: AppearanceListener = (preferences) => {
    for (const listener of appearanceListeners) listener(preferences);
  };

  beforeEach(() => {
    jest.resetModules();
    appearanceListeners = [];
    // The fresh module registry's react-native, which the theme module will import.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Appearance } = require("react-native") as typeof import("react-native");
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue("light");
    jest.spyOn(Appearance, "addChangeListener").mockImplementation((listener) => {
      appearanceListeners.push(listener as AppearanceListener);
      return { remove: () => undefined };
    });
  });

  it("updates JS colour tokens in place when the phone switches to dark", () => {
    // Required after the mocks so the module reads the mocked appearance.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const theme = require("./index") as typeof import("./index");
    const lightSurface = theme.colors.surface;
    const lightGray = theme.palette.gray[900];

    emitAppearance({ colorScheme: "dark" });

    expect(theme.getColorScheme()).toBe("dark");
    expect(theme.isDarkMode()).toBe(true);
    expect(theme.colors.surface).not.toBe(lightSurface);
    expect(theme.palette.gray[900]).not.toBe(lightGray);
    expect(theme.toneColors.info.subtle).toBeDefined();
  });

  it("switches back to the light values", () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const theme = require("./index") as typeof import("./index");
    const lightSurface = theme.colors.surface;

    emitAppearance({ colorScheme: "dark" });
    emitAppearance({ colorScheme: "light" });

    expect(theme.colors.surface).toBe(lightSurface);
  });
});
