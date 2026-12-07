import { Pressable, Text, View } from "react-native";

import { selectionFeedback } from "@/shared/lib/haptics";
import { Icon } from "@/shared/ui/Icon";
import { colors, palette } from "@/shared/ui/theme";

type PhraseChipsProps = {
  phrases: readonly string[];
  onPick: (phrase: string) => void;
  /** Marks the chip whose text is currently chosen (e.g. the approve comment). */
  selectedPhrase?: string;
  isDisabled?: boolean;
};

/** Ready-made phrases that wrap onto new rows; tapping one hands it to the form. */
export function PhraseChips({ phrases, onPick, selectedPhrase, isDisabled = false }: PhraseChipsProps) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {phrases.map((phrase) => {
        const isSelected = phrase === selectedPhrase;
        return (
          <Pressable
            key={phrase}
            onPress={() => {
              selectionFeedback();
              onPick(phrase);
            }}
            disabled={isDisabled}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected, disabled: isDisabled }}
            accessibilityLabel={phrase}
            className={`max-w-full flex-row items-center gap-1.5 rounded-full px-3.5 py-2 ${
              isSelected ? "bg-brand" : "bg-brand-subtle active:opacity-70"
            } ${isDisabled ? "opacity-50" : ""}`}
          >
            <Icon
              name={isSelected ? "checkmark" : "add"}
              size={14}
              color={isSelected ? palette.white : colors.brandStrong}
            />
            <View className="shrink">
              {/* No fixed line height: Khmer stacks vowels and subscripts above and below the line. */}
              <Text
                className={`py-0.5 text-caption font-medium ${isSelected ? "text-white" : "text-brand-strong"}`}
                numberOfLines={1}
              >
                {phrase}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
