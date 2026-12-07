import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import type { IconName } from "@/shared/ui/Icon";

export type TabIconConfig = {
  label: string;
  /** SF Symbol pair for the iOS tab bar: outline at rest, filled when selected (HIG convention). */
  sf: { default: SFSymbol; selected: SFSymbol };
  /** Material Symbol for the Android navigation bar; the active indicator marks the selected tab. */
  md: AndroidSymbol;
  /** Fallback icon names used when the JS tab bar renders (e.g. Expo Go or older native builds). */
  fallbackIcon: { default: IconName; selected: IconName };
};

const DASHBOARD_TAB: TabIconConfig = {
  label: "Dashboard",
  sf: { default: "square.grid.2x2", selected: "square.grid.2x2.fill" },
  md: "dashboard",
  fallbackIcon: { default: "grid-outline", selected: "grid" },
};
const TASKS_TAB: TabIconConfig = {
  label: "Tasks",
  sf: { default: "checkmark.square", selected: "checkmark.square.fill" },
  md: "task_alt",
  fallbackIcon: { default: "checkbox-outline", selected: "checkbox" },
};
const MEETINGS_TAB: TabIconConfig = {
  label: "Meetings",
  sf: { default: "person.2", selected: "person.2.fill" },
  md: "groups",
  fallbackIcon: { default: "people-outline", selected: "people" },
};
const CALENDAR_TAB: TabIconConfig = {
  label: "Calendar",
  sf: { default: "calendar", selected: "calendar" },
  md: "calendar_month",
  fallbackIcon: { default: "calendar-outline", selected: "calendar" },
};
const PROFILE_TAB: TabIconConfig = {
  label: "Profile",
  sf: { default: "person.crop.circle", selected: "person.crop.circle.fill" },
  md: "account_circle",
  fallbackIcon: { default: "person-outline", selected: "person" },
};

export const MANAGER_TAB_ICONS = {
  dashboard: DASHBOARD_TAB,
  tasks: TASKS_TAB,
  meetings: MEETINGS_TAB,
  calendar: CALENDAR_TAB,
  profile: PROFILE_TAB,
} as const satisfies Record<string, TabIconConfig>;

export type ManagerTabName = keyof typeof MANAGER_TAB_ICONS;

export const EMPLOYEE_TAB_ICONS = {
  dashboard: DASHBOARD_TAB,
  "my-tasks": TASKS_TAB,
  meetings: MEETINGS_TAB,
  calendar: CALENDAR_TAB,
  profile: PROFILE_TAB,
} as const satisfies Record<string, TabIconConfig>;

export type EmployeeTabName = keyof typeof EMPLOYEE_TAB_ICONS;
