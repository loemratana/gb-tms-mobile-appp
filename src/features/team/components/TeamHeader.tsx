import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { IconButton } from "@/shared/ui/IconButton";
import { SearchInput } from "@/shared/ui/SearchInput";

type TeamHeaderProps = {
  /** The department name. */
  title: string;
  /** Wording for the count, e.g. "member" or "direct report". */
  countNoun: "member" | "direct report";
  memberCount: number;
  query: string;
  onChangeQuery: (query: string) => void;
  onBack?: () => void;
  /** Right side of the title row, e.g. the scope button. */
  actions?: ReactNode;
};

/**
 * Compact centred title (department name, member count underneath) between a round back button and
 * optional actions, then an always-visible search field. Sits on the grey screen ground.
 */
export function TeamHeader({ title, countNoun, memberCount, query, onChangeQuery, onBack, actions }: TeamHeaderProps) {
  return (
    <SafeAreaView edges={["top"]} className="bg-screen">
      <View className="h-14 flex-row items-center px-3">
        {/* Both sides share one width so the title stays centred. */}
        <View className="w-12 flex-row">
          {onBack ? (
            <IconButton icon="arrow-back" variant="surface" accessibilityLabel="Go back" onPress={onBack} />
          ) : null}
        </View>
        <View className="min-w-0 flex-1 items-center">
          <Text className="text-headline font-semibold text-fg" accessibilityRole="header" numberOfLines={1}>
            {title}
          </Text>
          <Text className="text-label text-fg-soft" numberOfLines={1}>
            {memberCount} {countNoun}
            {memberCount === 1 ? "" : "s"}
          </Text>
        </View>
        <View className="w-12 flex-row justify-end">{actions}</View>
      </View>
      <View className="px-4 pb-3 pt-1">
        <SearchInput
          value={query}
          onChangeText={onChangeQuery}
          placeholder="Search name, role or phone"
          accessibilityLabel="Search team"
        />
      </View>
    </SafeAreaView>
  );
}
