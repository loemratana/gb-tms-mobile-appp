import { Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Calendar, type DateData } from "react-native-calendars";
import { FullWindowOverlay } from "react-native-screens";

import { IconButton } from "@/shared/ui/IconButton";
import { APP_FONT_FAMILY, colors, componentRadius } from "@/shared/ui/theme";

type CalendarPickerModalProps = {
  visible: boolean;
  title: string;
  selectedDate: string | null;
  onSelect: (date: string) => void;
  onClose: () => void;
};

/**
 * A focused, on-demand calendar surface — kept out of the main filter sheet
 * so picking a custom date doesn't force the sheet itself to grow tall.
 */
export function CalendarPickerModal({
  visible,
  title,
  selectedDate,
  onSelect,
  onClose,
}: CalendarPickerModalProps) {
  const content = (
    <>
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={onClose}
        accessibilityLabel="Close calendar"
      />
      <View style={styles.centerWrap} pointerEvents="box-none">
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
            <IconButton icon="close" variant="subtle" accessibilityLabel="Close" onPress={onClose} />
          </View>

          <Calendar
            current={selectedDate ?? undefined}
            onDayPress={(day: DateData) => onSelect(day.dateString)}
            markedDates={
              selectedDate
                ? { [selectedDate]: { selected: true, selectedColor: colors.primary } }
                : undefined
            }
            theme={{
              backgroundColor: colors.card,
              calendarBackground: colors.card,
              monthTextColor: colors.text,
              dayTextColor: colors.text,
              textDisabledColor: colors.textSubtle,
              textSectionTitleColor: colors.textMuted,
              todayTextColor: colors.primary,
              arrowColor: colors.primary,
              textDayFontFamily: APP_FONT_FAMILY,
              textMonthFontFamily: APP_FONT_FAMILY,
              textDayHeaderFontFamily: APP_FONT_FAMILY,
              textDayFontWeight: "500",
              textMonthFontWeight: "700",
              textDayHeaderFontWeight: "600",
            }}
            style={styles.calendar}
          />
        </View>
      </View>
    </>
  );

  return (
    <Modal visible={visible} transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={onClose}>
      {Platform.OS === "ios" ? <FullWindowOverlay>{content}</FullWindowOverlay> : content}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  centerWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    borderRadius: componentRadius.card,
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    marginBottom: 4,
  },
  title: {
    fontFamily: APP_FONT_FAMILY,
    fontSize: 15,
    fontWeight: "600",
  },
  calendar: {
    borderRadius: componentRadius.card,
  },
});
