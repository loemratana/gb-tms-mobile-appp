import { forwardRef, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import type { TextInputInstance } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import { colors, componentRadius, iconSize, layout } from "@/shared/ui/theme";

import { UncontrolledTextInput } from "./UncontrolledTextInput";

type SearchInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  accessibilityLabel?: string;
};

/** iOS shows "Cancel" beside a focused search field; Android leaves it to the system back gesture. */
const SHOWS_CANCEL = Platform.OS === "ios";

/**
 * The app's one search field: slim (38pt), rounded 10, a clear button inside, and on iOS a Cancel
 * button while typing. Khmer-safe (see `UncontrolledTextInput`).
 */
export const SearchInput = forwardRef<TextInputInstance, SearchInputProps>(function SearchInput(
  { value, onChangeText, placeholder = "Search", accessibilityLabel = "Search" },
  ref,
) {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = typeof ref === "object" ? ref : null;

  const handleCancel = () => {
    onChangeText("");
    inputRef?.current?.blur();
  };

  return (
    <View className="flex-row items-center gap-3">
      <View
        className="min-w-0 flex-1 flex-row items-center border border-line bg-surface px-3"
        style={{ height: layout.searchHeight, borderRadius: componentRadius.search }}
      >
        <Icon name="search-outline" size={iconSize.inline} color={colors.textSubtle} />
        <UncontrolledTextInput
          ref={ref}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={colors.textSubtle}
          selectionColor={colors.brand}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          clearButtonMode="never"
          className="ml-2 h-full flex-1 py-0 text-body text-fg"
          accessibilityLabel={accessibilityLabel}
        />
        {value.length > 0 ? (
          <Pressable
            onPress={() => onChangeText("")}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            className="ml-1 h-[18px] w-[18px] items-center justify-center rounded-full bg-line-strong"
          >
            <Icon name="close" size={12} color={colors.textInverse} />
          </Pressable>
        ) : null}
      </View>
      {SHOWS_CANCEL && isFocused ? (
        <Pressable onPress={handleCancel} hitSlop={10} accessibilityRole="button" accessibilityLabel="Cancel search">
          <Text className="text-body text-brand">Cancel</Text>
        </Pressable>
      ) : null}
    </View>
  );
});
