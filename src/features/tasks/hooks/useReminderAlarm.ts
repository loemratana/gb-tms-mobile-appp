import { router } from "expo-router";
import { useEffect } from "react";
import { AppState } from "react-native";

import { useReminderAlarmStore } from "@/features/tasks/stores/reminderAlarmStore";
import { TaskAlarm, type RingingAlarm } from "@modules/task-alarm";

/** How often an open popup checks whether the alarm was stopped elsewhere (notification, timeout). */
const RINGING_CHECK_MS = 1000;

type ReminderAlarm = {
  ringing: RingingAlarm | null;
  stop: () => void;
  openTask: () => void;
};

/**
 * Gives a ringing task alarm a Stop button inside the app. Android only shows the full-screen alarm
 * when the phone is locked; while it's in use the alarm is a banner that slides away into the shade
 * and keeps ringing, so the app shows its own popup whenever it's open during an alarm.
 */
export function useReminderAlarm(): ReminderAlarm {
  const ringing = useReminderAlarmStore((state) => state.ringing);
  const setRinging = useReminderAlarmStore((state) => state.setRinging);

  // Opened (or brought back) while an alarm rings: show the popup.
  useEffect(() => {
    if (!TaskAlarm.isAvailable) return;
    setRinging(TaskAlarm.current());
    const subscription = AppState.addEventListener("change", (status) => {
      if (status === "active") setRinging(TaskAlarm.current());
    });
    return () => subscription.remove();
  }, [setRinging]);

  // Close the popup once the alarm stops some other way.
  useEffect(() => {
    if (!ringing) return;
    const interval = setInterval(() => {
      if (!TaskAlarm.isRinging()) setRinging(null);
    }, RINGING_CHECK_MS);
    return () => clearInterval(interval);
  }, [ringing, setRinging]);

  const stop = () => {
    TaskAlarm.stop();
    setRinging(null);
  };

  const openTask = () => {
    const taskId = ringing?.taskId;
    stop();
    if (taskId) router.push({ pathname: "/reminder", params: { taskId } });
  };

  return { ringing, stop, openTask };
}
