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
  /**
   * `surface` (default): white, for grey screens and headers.
   * `field`: grey fill, for white sheets and modals where a white field would disappear.
   */
  tone?: "surface" | "field";
};

/** iOS shows "Cancel" beside a focused search field; Android leaves it to the system back gesture. */
const SHOWS_CANCEL = Platform.OS === "ios";

const FOCUS_BORDER_WIDTH = 1.5;

/**
 * The app's one search field: 44pt pill, no border or shadow, a blue outline while typing, a clear
 * button inside, and on iOS a Cancel button while typing. Khmer-safe (see `UncontrolledTextInput`).
 *
 * Styles that change with focus are plain style objects: NativeWind class changes on a focused
 * input don't always repaint on iOS.
 */
export const SearchInput = forwardRef<TextInputInstance, SearchInputProps>(function SearchInput(
  { value, onChangeText, placeholder = "Search", accessibilityLabel = "Search", tone = "surface" },
  ref,
) {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = typeof ref === "object" ? ref : null;
  const isSurface = tone === "surface";

  const handleCancel = () => {
    onChangeText("");
    inputRef?.current?.blur();
  };

  return (
    <View className="flex-row items-center gap-3">
      <View
        className="min-w-0 flex-1 flex-row items-center px-4"
        style={[
          {
            height: layout.searchHeight,
            borderRadius: componentRadius.search,
            borderWidth: FOCUS_BORDER_WIDTH,
            borderColor: isFocused ? colors.brand : "transparent",
            backgroundColor: isSurface ? colors.surface : colors.inputBg,
          },
        ]}
      >
        <Icon name="search-outline" size={iconSize.inline} color={isFocused ? colors.brand : colors.textSubtle} />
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
            className="ml-1"
          >
            <Icon name="close-circle" size={18} color={colors.textSubtle} />
          </Pressable>
        ) : null}
      </View>
      {SHOWS_CANCEL && isFocused ? (
        <Pressable onPress={handleCancel} hitSlop={10} accessibilityRole="button" accessibilityLabel="Cancel search">
          <Text className="text-body font-medium text-brand">Cancel</Text>
        </Pressable>
      ) : null}
    </View>
  );
});
