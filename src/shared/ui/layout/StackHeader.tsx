import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { IconButton } from "@/shared/ui/IconButton";
import { stackHeaderStyle } from "@/shared/ui/theme";

type StackHeaderProps = {
  title: string;
  onBack: () => void;
  /** Right-aligned actions, usually up to two ghost `IconButton`s. */
  actions?: ReactNode;
};

/**
 * Header for screens pushed onto a stack: back button, title, optional actions.
 * iOS: centred title. No bottom border on either platform. Android: Material top app bar, title after the back arrow.
 * Tab screens use `ScreenHeader` instead.
 */
export function StackHeader({ title, onBack, actions }: StackHeaderProps) {
  const { isTitleCentered } = stackHeaderStyle;
  // Centred: both sides get the same width so the title stays in the middle of the screen.
  const sideClassName = isTitleCentered ? (actions ? "w-24" : "w-12") : "";

  return (
    <SafeAreaView edges={["top"]} className="bg-screen">
      <View className="h-14 flex-row items-center px-3">
        <View className={`${sideClassName} flex-row`}>
          <IconButton icon="arrow-back" variant="surface" accessibilityLabel="Go back" onPress={onBack} />
        </View>
        <Text
          className={`flex-1 font-semibold text-fg ${isTitleCentered ? "text-center text-headline" : "ml-2 text-title"}`}
          accessibilityRole="header"
          numberOfLines={1}
        >
          {title}
        </Text>
        <View className={`${sideClassName} flex-row justify-end gap-1`}>{actions}</View>
      </View>
    </SafeAreaView>
  );
}
