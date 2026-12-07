import { Text, View } from "react-native";

type GroupHeaderProps = {
  title: string;
};

/** Day label ("Today", "Yesterday", …) above a group of notifications. */
export function GroupHeader({ title }: GroupHeaderProps) {
  return (
    <View className="bg-surface px-4 pb-1.5 pt-4">
      <Text
        className="text-caption font-semibold text-fg-sub"
        accessibilityRole="header"
      >
        {title}
      </Text>
    </View>
  );
}
