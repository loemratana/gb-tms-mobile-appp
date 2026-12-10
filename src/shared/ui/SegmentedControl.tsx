import { useEffect, useState } from "react";
import { Platform, Pressable, Text, View, type LayoutChangeEvent } from "react-native";
import { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { selectionFeedback } from "@/shared/lib/haptics";
import { PlainAnimatedView } from "@/shared/ui/BottomSheet";
import { colors, shadows } from "@/shared/ui/theme";

export type SegmentOption<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

const TRACK_PADDING = 4;
const SLIDE_DURATION = 220;

/**
 * Single-select switch between 2–4 views (e.g. Month / Schedule, Today / Upcoming / Done). The track and the white
 * active pill are fully rounded; the pill slides between segments. It's a `PlainAnimatedView`: NativeWind's wrapped Animated.View
 * freezes animated styles.
 */
export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  const [trackWidth, setTrackWidth] = useState(0);
  const segmentWidth = trackWidth > 0 ? (trackWidth - TRACK_PADDING * 2) / options.length : 0;
  const activeIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const offset = useSharedValue(0);

  useEffect(() => {
    offset.value = withTiming(activeIndex * segmentWidth, { duration: SLIDE_DURATION, easing: Easing.out(Easing.cubic) });
  }, [activeIndex, segmentWidth, offset]);

  const indicatorStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));

  const handleLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    if (width !== trackWidth) {
      // Place the pill straight away on first layout; only later changes slide.
      if (trackWidth === 0) offset.value = activeIndex * ((width - TRACK_PADDING * 2) / options.length);
      setTrackWidth(width);
    }
  };

  return (
    <View className="flex-row rounded-full bg-line" style={{ padding: TRACK_PADDING }} onLayout={handleLayout} accessibilityRole="tablist">
      {segmentWidth > 0 ? (
        <PlainAnimatedView
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              top: TRACK_PADDING,
              bottom: TRACK_PADDING,
              left: TRACK_PADDING,
              width: segmentWidth,
              borderRadius: 999,
              backgroundColor: colors.surface,
            },
            Platform.select(shadows.sm),
            indicatorStyle,
          ]}
        />
      ) : null}
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => {
              if (option.value !== value) selectionFeedback();
              onChange(option.value);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            className="h-9 flex-1 items-center justify-center"
          >
            <Text className={`text-body-sm ${isActive ? "font-semibold text-fg" : "font-medium text-fg-soft"}`}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
