import { useBottomSheet } from "@gorhom/bottom-sheet";
import { Text, View } from "react-native";
import { Extrapolation, interpolate, useAnimatedStyle } from "react-native-reanimated";

import { PlainAnimatedView } from "@/shared/ui/BottomSheet";
import { IconButton } from "@/shared/ui/IconButton";

/** Sheet title bar with a close button; slides under the status bar as the sheet expands to full height. */
export function CreateTaskSheetHeader({
  topInset,
  onClose,
}: {
  topInset: number;
  onClose: () => void;
}) {
  const { animatedIndex } = useBottomSheet();

  const containerStyle = useAnimatedStyle(() => ({
    paddingTop: interpolate(animatedIndex.value, [0, 1], [0, topInset], Extrapolation.CLAMP),
  }));

  return (
    <PlainAnimatedView style={containerStyle}>
      <View className="h-14 flex-row items-center justify-center px-4">
        <View className="absolute left-3">
          <IconButton icon="close" variant="subtle" accessibilityLabel="Close" onPress={onClose} />
        </View>
        <Text className="text-title font-bold text-fg" accessibilityRole="header">New task</Text>
      </View>
    </PlainAnimatedView>
  );
}
