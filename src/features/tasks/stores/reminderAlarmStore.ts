import { create } from "zustand";

import type { RingingAlarm } from "@modules/task-alarm";

type ReminderAlarmState = {
  /** The task alarm ringing while the app is open, shown as a popup with a Stop button. */
  ringing: RingingAlarm | null;
  setRinging: (alarm: RingingAlarm | null) => void;
};

export const useReminderAlarmStore = create<ReminderAlarmState>((set) => ({
  ringing: null,
  setRinging: (alarm) => set({ ringing: alarm }),
}));
