import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import { ModalSheet } from "@/shared/ui/ModalSheet";
import { colors, isDarkMode } from "@/shared/ui/theme";

type BirthdayFieldProps = {
  /** "yyyy-MM-dd", or "" when not set. */
  value: string;
  onChange: (value: string) => void;
};

function toDateValue(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function fromDateValue(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Birthday picker for Edit profile; the hint makes clear teammates only see the day and month. */
export function BirthdayField({ value, onChange }: BirthdayFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<Date>(() => (value ? fromDateValue(value) : new Date(1995, 0, 1)));
  const maximumDate = new Date();
  maximumDate.setDate(maximumDate.getDate() - 1);

  const open = () => {
    setDraft(value ? fromDateValue(value) : new Date(1995, 0, 1));
    setIsOpen(true);
  };
  const label = value
    ? fromDateValue(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "Add your birthday";

  return (
    <View>
      <Text className="mb-2 text-caption font-semibold text-fg-sub">Birthday</Text>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`Birthday, ${label}`}
        className="h-12 flex-row items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5 active:opacity-80"
      >
        <Icon name="gift-outline" size={18} color={colors.textMuted} />
        <Text className={`flex-1 text-body ${value ? "text-fg" : "text-fg-faint"}`}>{label}</Text>
        <Icon name="chevron-down" size={16} color={colors.textSubtle} />
      </Pressable>
      <Text className="mt-1.5 px-1 text-label text-fg-faint">
        🎂 Your team gets a reminder to celebrate you. They see your birthday and age, never your full date of birth.
      </Text>

      {isOpen && Platform.OS === "android" ? (
        <DateTimePicker
          value={draft}
          mode="date"
          maximumDate={maximumDate}
          onChange={(event, date) => {
            setIsOpen(false);
            if (event.type === "set" && date) onChange(toDateValue(date));
          }}
        />
      ) : null}

      {Platform.OS !== "android" ? (
        <ModalSheet
          visible={isOpen}
          title="Birthday"
          onClose={() => setIsOpen(false)}
          onConfirm={() => {
            onChange(toDateValue(draft));
            setIsOpen(false);
          }}
        >
          <DateTimePicker
            value={draft}
            mode="date"
            display="spinner"
            maximumDate={maximumDate}
            themeVariant={isDarkMode() ? "dark" : "light"}
            textColor={colors.text}
            accentColor={colors.brand}
            onChange={(_event, date) => {
              if (date) setDraft(date);
            }}
            style={{ height: 216, width: "100%" }}
          />
        </ModalSheet>
      ) : null}
    </View>
  );
}
