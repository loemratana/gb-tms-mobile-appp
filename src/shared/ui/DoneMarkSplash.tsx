import { useEffect, useState } from "react";
// React Native's own Animated for the two containers: NativeWind wraps reanimated's Animated.View
// in this app, and that wrapper dropped these views' layout styles (the splash rendered in a corner).
import { Animated as RNAnimated, Easing as RNEasing, StyleSheet, Text } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { DoneMark } from "@/shared/ui/DoneMark";
import { colors } from "@/shared/ui/theme";

/**
 * Must equal `imageWidth` of the expo-splash-screen plugin in app.json: the native launch frame
 * shows the blank tile at this size, centred, and this view starts from exactly that picture.
 */
const TILE_SIZE = 96;
/** Gap between the tile and the wordmark. */
const WORDMARK_GAP = 18;
const WORDMARK = "Task Management";

const WORDMARK_AT = 860;
const WORDMARK_IN = 240;
/** The finished mark and wordmark rest briefly before the fade, so the name can be read. */
const SEQUENCE_END = 1350;
const FADE_OUT = 220;

type DoneMarkSplashProps = {
  /** True once the session is restored and the app can show its first screen. */
  isAppReady: boolean;
  /** True once the app font has loaded; the wordmark waits for it so it never swaps typeface. */
  isWordmarkReady: boolean;
  /** Called after the first frame is on screen — hide the native launch frame then. */
  onFirstFrame: () => void;
  /** Called when the splash has faded out and can be unmounted. */
  onFinish: () => void;
};

/**
 * The in-app half of the launch: starts from the native frame (a blank brand tile), then a short
 * list of tasks folds away into a checkmark — the product in one second — and the wordmark rises
 * in. It plays once (~1.35 s), holds on the last frame while the app is still loading, then fades
 * out. With "Reduce motion" on it shows the finished mark and only fades.
 */
export function DoneMarkSplash({ isAppReady, isWordmarkReady, onFirstFrame, onFinish }: DoneMarkSplashProps) {
  const isReducedMotion = useReducedMotion();
  const [isSequenceDone, setIsSequenceDone] = useState(isReducedMotion);

  // Created once for the life of the splash.
  const [wordmark] = useState(() => new RNAnimated.Value(0));
  const [screenOpacity] = useState(() => new RNAnimated.Value(1));

  // The mark animates itself (DoneMark); this only times the rest before the fade.
  useEffect(() => {
    if (isReducedMotion) return;
    const timer = setTimeout(() => setIsSequenceDone(true), SEQUENCE_END);
    return () => clearTimeout(timer);
  }, [isReducedMotion]);

  // The wordmark rises in at its slot in the timeline, but only once the app font is ready.
  useEffect(() => {
    if (!isWordmarkReady) return;
    RNAnimated.timing(wordmark, {
      toValue: 1,
      duration: WORDMARK_IN,
      delay: isReducedMotion ? 0 : WORDMARK_AT,
      easing: RNEasing.out(RNEasing.cubic),
      useNativeDriver: true,
    }).start();
  }, [isWordmarkReady, isReducedMotion, wordmark]);

  // Leave as soon as both the animation and the app are done — never later than needed.
  useEffect(() => {
    if (!isSequenceDone || !isAppReady) return;
    RNAnimated.timing(screenOpacity, {
      toValue: 0,
      duration: FADE_OUT,
      easing: RNEasing.out(RNEasing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onFinish();
    });
  }, [isSequenceDone, isAppReady, screenOpacity, onFinish]);

  const wordmarkStyle = {
    opacity: wordmark,
    transform: [{ translateY: wordmark.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }],
  };

  return (
    <RNAnimated.View
      style={[styles.screen, { backgroundColor: colors.background, opacity: screenOpacity }]}
      onLayout={onFirstFrame}
      pointerEvents={isAppReady && isSequenceDone ? "none" : "auto"}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${WORDMARK} is loading`}
    >
      <DoneMark size={TILE_SIZE} />

      {/* Absolutely placed under the centred tile, so the tile never moves off the native frame's spot. */}
      <RNAnimated.View style={[styles.wordmark, wordmarkStyle]}>
        {/* Full row width: Android measured the semibold app font a little narrow and clipped it. */}
        <Text className="text-center text-headline font-semibold text-fg" style={styles.wordmarkText}>
          {WORDMARK}
        </Text>
      </RNAnimated.View>
    </RNAnimated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
    elevation: 100,
  },
  wordmark: {
    position: "absolute",
    top: "50%",
    marginTop: TILE_SIZE / 2 + WORDMARK_GAP,
    left: 0,
    right: 0,
    width: "100%",
    alignItems: "center",
  },
  wordmarkText: { width: "100%", paddingHorizontal: 24 },
});
