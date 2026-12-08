import { Text, View } from "react-native";

/** Sheet title for team analytics. */
export function ManagerAnalyticsHeader() {
  return (
    <View>
      <Text className="text-title font-bold text-fg" accessibilityRole="header">
        Team analytics
      </Text>
      <Text className="mt-0.5 text-label text-fg-soft">Tasks you&apos;ve assigned</Text>
    </View>
  );
}
