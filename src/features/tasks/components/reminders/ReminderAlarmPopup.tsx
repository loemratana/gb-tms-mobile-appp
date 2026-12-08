import { Modal, Text, View } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import { Button } from "@/shared/ui/Button";
import { useReminderAlarm } from "@/features/tasks/hooks/useReminderAlarm";
import { colors } from "@/shared/ui/theme";

/**
 * In-app Stop button for a ringing task alarm (Android). Mounted once at the root, so it shows on
 * any screen when the alarm rings while the app is open, or when the app is opened mid-alarm.
 */
export function ReminderAlarmPopup() {
  const { ringing, stop, openTask } = useReminderAlarm();

  return (
    <Modal visible={ringing !== null} transparent animationType="fade" onRequestClose={stop} statusBarTranslucent navigationBarTranslucent>
      <View className="flex-1 items-center justify-center bg-overlay px-5">
        <View className="w-full max-w-[380px] rounded-3xl bg-surface px-5 pb-5 pt-6">
          <View className="items-center">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-warning-subtle">
              <Icon name="alarm" size={32} color={colors.warning} />
            </View>
            <Text className="mt-3 text-caption font-semibold uppercase text-fg-soft">Task reminder</Text>
            <Text className="mt-1 py-0.5 text-center text-title font-bold text-fg" accessibilityRole="header">
              {ringing?.title}
            </Text>
            {ringing?.body ? (
              <Text className="mt-1 py-0.5 text-center text-body text-fg-sub" numberOfLines={4}>
                {ringing.body}
              </Text>
            ) : null}
          </View>

          <View className="mt-6 gap-3">
            <Button label="Stop alarm" icon="stop-circle" variant="destructive" onPress={stop} />
            {ringing?.taskId ? (
              <Button label="Stop and open task" icon="open-outline" variant="secondary" onPress={openTask} />
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}
