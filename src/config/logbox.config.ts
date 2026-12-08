import { LogBox } from "react-native";

/**
 * Warnings from libraries that the app can't fix itself. Imported first in src/app/_layout.tsx,
 * because the ImageBackground one fires while NativeWind loads. This only hides the in-app yellow
 * box; Metro's terminal still prints them.
 */
LogBox.ignoreLogs([
  // react-native-css-interop (NativeWind) registers className support for ImageBackground at
  // startup, which touches React Native's deprecated export. Nothing in src/ uses ImageBackground.
  // Remove once a NativeWind / css-interop update stops touching it.
  "ImageBackground is deprecated",
]);
