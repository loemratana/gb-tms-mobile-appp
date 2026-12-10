import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";
import emojisData from "rn-emoji-keyboard/src/assets/emojis.json";

import { selectionFeedback } from "@/shared/lib/haptics";
import { ModalSheet } from "@/shared/ui/ModalSheet";
import { SearchInput } from "@/shared/ui/SearchInput";
import { getAndroidRipple, pressFeedback } from "@/shared/ui/theme";

type EmojiItem = {
  emoji: string;
  name: string;
  keywords?: string[];
};

type EmojiCategoryGroup = {
  title: string;
  data: EmojiItem[];
};

const CATEGORIES = emojisData as EmojiCategoryGroup[];

const CATEGORY_LABELS: Record<string, string> = {
  smileys_emotion: "Smileys",
  people_body: "People",
  animals_nature: "Nature",
  food_drink: "Food",
  travel_places: "Travel",
  activities: "Activities",
  objects: "Objects",
  symbols: "Symbols",
  flags: "Flags",
};

const NUM_COLUMNS = 7;

type EmojiPickerSheetProps = {
  visible: boolean;
  onClose: () => void;
  onSelect: (emoji: string) => void;
};

/**
 * Built-in searchable emoji grid using rn-emoji-keyboard's JSON dataset, avoiding
 * `rn-emoji-keyboard`'s JSX picker component which calls React Native's removed `InteractionManager`.
 */
export function EmojiPickerSheet({ visible, onClose, onSelect }: EmojiPickerSheetProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]?.title ?? "smileys_emotion");
  const [wasVisible, setWasVisible] = useState(visible);

  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setQuery("");
  }

  const trimmed = query.trim().toLowerCase();

  const items = useMemo<EmojiItem[]>(() => {
    if (!trimmed) {
      return CATEGORIES.find((category) => category.title === activeCategory)?.data ?? [];
    }
    const matches: EmojiItem[] = [];
    for (const category of CATEGORIES) {
      for (const item of category.data) {
        const hay = item.keywords ? `${item.name} ${item.keywords.join(" ")}` : item.name;
        if (hay.toLowerCase().includes(trimmed)) {
          matches.push(item);
        }
      }
    }
    return matches;
  }, [trimmed, activeCategory]);

  return (
    <ModalSheet visible={visible} title="Choose emoji" onClose={onClose} maxHeight="75%">
      <View className="gap-3">
        <SearchInput
          tone="field"
          value={query}
          onChangeText={setQuery}
          placeholder="Search emoji…"
          accessibilityLabel="Search emoji"
        />

        {!trimmed ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 6 }}
          >
            {CATEGORIES.map((category) => {
              const selected = category.title === activeCategory;
              return (
                <Pressable
                  key={category.title}
                  onPress={() => setActiveCategory(category.title)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  className={`rounded-full px-3 py-1.5 ${
                    selected ? "bg-brand-subtle" : "bg-field active:bg-subtle"
                  }`}
                >
                  <Text
                    className={`text-micro font-semibold ${
                      selected ? "text-brand-strong" : "text-fg-soft"
                    }`}
                  >
                    {CATEGORY_LABELS[category.title] ?? category.title}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {items.length === 0 ? (
          <Text className="py-8 text-center text-caption text-fg-soft">No matching emoji found.</Text>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item, index) => `${item.emoji}-${index}`}
            numColumns={NUM_COLUMNS}
            style={{ maxHeight: 320 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  selectionFeedback();
                  onSelect(item.emoji);
                  onClose();
                }}
                android_ripple={getAndroidRipple()}
                accessibilityRole="button"
                accessibilityLabel={item.name}
                style={{ width: `${100 / NUM_COLUMNS}%`, height: 46 }}
                className={`items-center justify-center rounded-xl ${
                  pressFeedback.showsPressedHighlight ? "active:bg-subtle" : ""
                }`}
              >
                <Text style={{ fontSize: 26 }}>{item.emoji}</Text>
              </Pressable>
            )}
          />
        )}
      </View>
    </ModalSheet>
  );
}
