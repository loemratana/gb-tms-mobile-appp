import { useEffect, useState, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  View,
  useWindowDimensions,
  type DimensionValue,
} from "react-native";
import { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, componentRadius } from "@/shared/ui/theme";

import { IconButton } from "./IconButton";
import { PlainAnimatedView, SHEET_OPEN_DURATION, sheetBackgroundStyle, sheetHandleIndicatorStyle } from "./BottomSheet";

type ModalSheetProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** Shows a back arrow before the title, for sheets that drill into a sub-list. */
  onBack?: () => void;
  /**
   * Turns the header into "Cancel · Title · Done" for pickers that need an explicit confirm
   * (e.g. an iOS spinner). Without it the header is the title and a close button.
   */
  onConfirm?: () => void;
  confirmLabel?: string;
  /** Pinned under the content, e.g. a Confirm button. */
  footer?: ReactNode;
  /** Drop the side padding when rows run edge to edge. */
  isFlush?: boolean;
  maxHeight?: DimensionValue;
  children: ReactNode;
};

/**
 * Bottom panel for pickers that open over other sheets (create task, reminders, meeting form).
 * Built on RN `Modal` so it layers reliably above @gorhom sheets, with matching backdrop,
 * corners, handle and header.
 */
export function ModalSheet({
  visible,
  title,
  onClose,
  onBack,
  onConfirm,
  confirmLabel = "Done",
  footer,
  isFlush = false,
  maxHeight = "85%",
  children,
}: ModalSheetProps) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const sidePadding = isFlush ? "" : "px-4";

  // Stays mounted after `visible` turns false until the close animation has finished.
  const [isMounted, setIsMounted] = useState(visible);
  if (visible && !isMounted) setIsMounted(true);

  // 0 = hidden, 1 = shown. The backdrop fades with it while only the panel slides; RN Modal's own
  // "slide" animation moved the dark backdrop up and down together with the panel.
  const progress = useSharedValue(0);
  const panelHeight = useSharedValue(windowHeight);

  useEffect(() => {
    if (!isMounted) return;
    progress.value = withTiming(
      visible ? 1 : 0,
      { duration: visible ? SHEET_OPEN_DURATION : 200, easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic) },
      (isFinished) => {
        if (isFinished && !visible) runOnJS(setIsMounted)(false);
      },
    );
  }, [visible, isMounted, progress]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const panelStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * panelHeight.value }],
  }));

  if (!isMounted) return null;

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 justify-end">
        <PlainAnimatedView
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              backgroundColor: colors.overlay,
            },
            backdropStyle,
          ]}
        />
        <Pressable className="flex-1" onPress={onClose} accessibilityRole="button" accessibilityLabel={`Close ${title}`} />
        <PlainAnimatedView
          onLayout={(event) => {
            panelHeight.value = event.nativeEvent.layout.height;
          }}
          // Colour set explicitly: the shared style's colour is a theme getter, which got lost on
          // the animated panel and left it see-through.
          style={[
            { ...sheetBackgroundStyle, backgroundColor: colors.card, maxHeight, paddingBottom: Math.max(insets.bottom, 16) + 8 },
            panelStyle,
          ]}
        >
          <View className="items-center pb-1 pt-2.5">
            <View
              style={[
                sheetHandleIndicatorStyle,
                { backgroundColor: colors.borderStrong, borderRadius: componentRadius.sheetHandle },
              ]}
            />
          </View>

          {onConfirm ? (
            <View className="flex-row items-center justify-between px-4 pb-2 pt-1">
              <Pressable onPress={onClose} hitSlop={8} accessibilityRole="button" className="min-w-16">
                <Text className="text-headline text-fg-soft">Cancel</Text>
              </Pressable>
              <Text className="text-headline font-semibold text-fg" accessibilityRole="header">
                {title}
              </Text>
              <Pressable onPress={onConfirm} hitSlop={8} accessibilityRole="button" className="min-w-16 items-end">
                <Text className="text-headline font-semibold text-brand-strong">{confirmLabel}</Text>
              </Pressable>
            </View>
          ) : (
            <View className={`flex-row items-center justify-between pb-2 pr-2 ${onBack ? "pl-1" : "pl-4"}`}>
              {onBack ? (
                <IconButton icon="arrow-back" variant="ghost" accessibilityLabel="Back" onPress={onBack} />
              ) : null}
              <Text className="flex-1 text-title font-bold text-fg" accessibilityRole="header" numberOfLines={1}>
                {title}
              </Text>
              <IconButton icon="close" variant="subtle" accessibilityLabel="Close" onPress={onClose} />
            </View>
          )}

          <View className={`shrink ${sidePadding}`}>{children}</View>
          {footer ? <View className="px-4 pt-3">{footer}</View> : null}
        </PlainAnimatedView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
