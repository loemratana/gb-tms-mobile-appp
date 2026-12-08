import { useCallback, type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import {
  useBottomSheet,
  useBottomSheetTimingConfigs,
  type BottomSheetBackdropProps,
  type BottomSheetBackgroundProps,
} from "@gorhom/bottom-sheet";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from "react-native-reanimated";

import { APP_FONT_FAMILY, colors, componentRadius, shadows } from "@/shared/ui/theme";

import { IconButton } from "./IconButton";

/**
 * Shared bottom sheet chrome (backdrop, background, handle, header) so every
 * sheet in the app dims, rounds, and shadows the same way instead of each
 * screen reinventing its own opacity/radius/color values.
 */

/** How long every sheet takes to open (ModalSheet uses it too), so they all move the same way. */
export const SHEET_OPEN_DURATION = 280;

/**
 * `animationConfigs` for every @gorhom sheet: a smooth ease-out, so the sheet glides in and the
 * backdrop fades evenly instead of snapping dark with a fast spring.
 */
export function useSheetAnimationConfigs() {
  return useBottomSheetTimingConfigs({ duration: SHEET_OPEN_DURATION, easing: Easing.out(Easing.cubic) });
}

/**
 * An animated view NativeWind doesn't wrap. `nativewind-interop.ts` registers Reanimated's
 * `Animated.View` with NativeWind, and through that wrapper an animated style gets reset to its
 * first value when the view re-renders, so a fading scrim stayed invisible. Views made here are
 * new components NativeWind doesn't know about, so their animated styles keep running.
 */
export const PlainAnimatedView = Animated.createAnimatedComponent(View);

/**
 * The dark scrim behind every @gorhom sheet. It fades in with the sheet (fully shown from the
 * first snap point) and a tap closes the sheet, or calls `onPress` instead.
 */
export function SheetBackdrop({
  animatedIndex,
  closeOnPress = true,
  onPress,
}: BottomSheetBackdropProps & { closeOnPress?: boolean; onPress?: () => void }) {
  const { close } = useBottomSheet();
  const fadeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(animatedIndex.value, [-1, 0], [0, 1], Extrapolation.CLAMP),
  }));
  const handlePress = onPress ?? (closeOnPress ? () => close() : undefined);

  return (
    <PlainAnimatedView style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }, fadeStyle]}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={handlePress}
        disabled={!handlePress}
        accessibilityRole="button"
        accessibilityLabel="Close"
      />
    </PlainAnimatedView>
  );
}

/**
 * `backdropComponent` factory — pass `closeOnPress={false}` while a submit is in flight.
 * With `onPress`, a tap calls it instead of closing (e.g. to ask before discarding a form).
 */
export function useSheetBackdrop(closeOnPress = true, onPress?: () => void) {
  return useCallback(
    (props: BottomSheetBackdropProps) => (
      <SheetBackdrop
        {...props}
        closeOnPress={closeOnPress && !onPress}
        onPress={closeOnPress ? onPress : undefined}
      />
    ),
    [closeOnPress, onPress],
  );
}

export const sheetBackgroundStyle: ViewStyle = {
  get backgroundColor() { return colors.card; },
  borderTopLeftRadius: componentRadius.sheet,
  borderTopRightRadius: componentRadius.sheet,
  ...Platform.select(shadows.xl),
};

export const sheetHandleIndicatorStyle: ViewStyle = {
  get backgroundColor() { return colors.borderStrong; },
  width: 40,
  height: 4,
};

type SheetHeaderProps = {
  title: string;
  subtitle?: string;
  onClose?: () => void;
  align?: "left" | "center";
};

/** Optional title/subtitle/close-button row for sheets that want a standard header. */
export function SheetHeader({ title, subtitle, onClose, align = "left" }: SheetHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={{ flex: 1, alignItems: align === "center" ? "center" : "flex-start" }}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text> : null}
      </View>
      {onClose ? (
        <IconButton icon="close" variant="subtle" accessibilityLabel="Close" onPress={onClose} />
      ) : null}
    </View>
  );
}

/**
 * Background for sheets that expand from a compact snap point to full screen
 * (radius eases to 0 as the sheet reaches the top), shared by every sheet
 * that uses that two-stage layout instead of each redefining it locally.
 */
export function ExpandableSheetBackground({ style }: BottomSheetBackgroundProps) {
  const { animatedIndex } = useBottomSheet();

  const animatedStyle = useAnimatedStyle(() => ({
    borderTopLeftRadius: interpolate(
      animatedIndex.value,
      [0, 1],
      [componentRadius.sheet, 0],
      Extrapolation.CLAMP,
    ),
    borderTopRightRadius: interpolate(
      animatedIndex.value,
      [0, 1],
      [componentRadius.sheet, 0],
      Extrapolation.CLAMP,
    ),
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[style, animatedStyle, { backgroundColor: colors.card }]}
    />
  );
}

/** Handle indicator that fades out as an `ExpandableSheetBackground` sheet reaches full screen. */
export function ExpandableSheetHandle() {
  const { animatedIndex } = useBottomSheet();

  // The strip paints the sheet colour itself (rounded corners that flatten at full screen) so the
  // top of the sheet is never see-through, whatever the background component draws.
  const stripStyle = useAnimatedStyle(() => {
    const radius = interpolate(animatedIndex.value, [0, 1], [componentRadius.sheet, 0], Extrapolation.CLAMP);
    return { borderTopLeftRadius: radius, borderTopRightRadius: radius };
  });
  const barStyle = useAnimatedStyle(() => ({
    opacity: interpolate(animatedIndex.value, [0, 0.75], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <Animated.View style={[styles.expandableHandleWrap, { backgroundColor: colors.card }, stripStyle]}>
      <Animated.View style={[styles.expandableHandleBar, { backgroundColor: colors.borderStrong }, barStyle]} />
    </Animated.View>
  );
}

/**
 * Header area of an expandable sheet: as the sheet reaches full screen it gains top padding equal
 * to the status bar / notch (`topInset`), so the title never sits underneath it.
 */
export function ExpandableSheetHeader({ topInset, children }: { topInset: number; children: ReactNode }) {
  const { animatedIndex } = useBottomSheet();

  const containerStyle = useAnimatedStyle(() => ({
    paddingTop: interpolate(animatedIndex.value, [0, 1], [0, topInset], Extrapolation.CLAMP),
  }));

  return <Animated.View style={containerStyle}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: {
    fontFamily: APP_FONT_FAMILY,
    fontSize: 18,
    fontWeight: "700",
  },
  subtitle: {
    marginTop: 2,
    fontFamily: APP_FONT_FAMILY,
    fontSize: 12,
  },
  expandableHandleWrap: {
    alignItems: "center",
    paddingVertical: 12,
  },
  expandableHandleBar: {
    height: 4,
    width: 40,
    borderRadius: componentRadius.sheetHandle,
  },
});
