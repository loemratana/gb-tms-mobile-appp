import type Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

export type TabIconConfig = {
  label: string;
  /**
   * Rounded Ionicons for the tab bar on both platforms (and the JS fallback bar): outline at rest,
   * filled when selected.
   */
  ion: { default: IoniconName; selected: IoniconName };
};

const DASHBOARD_TAB: TabIconConfig = {
  label: "Dashboard",
  ion: { default: "home-outline", selected: "home" },
};
const TASKS_TAB: TabIconConfig = {
  label: "Tasks",
  ion: { default: "clipboard-outline", selected: "clipboard" },
};
const MEETINGS_TAB: TabIconConfig = {
  label: "Meetings",
  ion: { default: "chatbubbles-outline", selected: "chatbubbles" },
};
const CALENDAR_TAB: TabIconConfig = {
  label: "Calendar",
  ion: { default: "calendar-outline", selected: "calendar" },
};
const PROFILE_TAB: TabIconConfig = {
  label: "Profile",
  ion: { default: "person-circle-outline", selected: "person-circle" },
};

/** One tab bar for everyone; what each tab shows follows the user's permissions. */
export const APP_TAB_ICONS = {
  dashboard: DASHBOARD_TAB,
  tasks: TASKS_TAB,
  meetings: MEETINGS_TAB,
  calendar: CALENDAR_TAB,
  profile: PROFILE_TAB,
} as const satisfies Record<string, TabIconConfig>;

export type AppTabName = keyof typeof APP_TAB_ICONS;
