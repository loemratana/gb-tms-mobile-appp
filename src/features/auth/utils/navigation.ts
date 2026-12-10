import type { Href } from "expo-router";

import type { UserRole } from "@/features/auth/types/auth.types";

/*
 * Everyone signed in uses the one `(main)` area. What a person sees inside it follows their permissions
 * (see `useCapabilities`), never their role name, so these paths take no role.
 */

export function getDashboardPath(): Href {
  return "/(main)/(tabs)/dashboard";
}

/** The Tasks tab: tasks the user handed out if they can assign, otherwise tasks assigned to them. */
export function getTasksTabPath(params: { status?: string } = {}): Href {
  return { pathname: "/(main)/(tabs)/tasks", params };
}

/** Tasks assigned to the user, for people whose Tasks tab lists what they handed out. */
export function getMyTasksPath(): Href {
  return "/(main)/my-tasks";
}

export function getTaskDetailPath(taskId: string): Href {
  return { pathname: "/(main)/tasks/[id]", params: { id: taskId } };
}

/** Full-screen Submit Work form for a task. */
export function getSubmitWorkPath(taskId: string): Href {
  return { pathname: "/(main)/submit-work/[id]", params: { id: taskId } };
}

export function formatRoleLabel(role: UserRole): string {
  return role.charAt(0) + role.slice(1).toLowerCase();
}

export function getTeamMemberPath(memberId: string): Href {
  return { pathname: "/(main)/team/[id]", params: { id: memberId } };
}

/** My progress: the signed-in person's on-time streak and weekly recap. */
export function getMyProgressPath(): Href {
  return "/(main)/my-progress";
}

/** Celebrations: today's birthdays and top places, and every wish the person has received. */
export function getCelebrationsPath(): Href {
  return "/(main)/celebrations";
}

export function getSettingsPath(): Href {
  return "/(main)/settings";
}

export function getTeamPath(): Href {
  return "/(main)/team";
}

/** Team analytics: KPIs for the tasks the user handed out (shown to anyone who can assign tasks). */
export function getTeamAnalyticsPath(): Href {
  return "/(main)/team-analytics";
}

/** Work submitted to the user for review. */
export function getReviewQueuePath(): Href {
  return "/(main)/reviews";
}

/** The user's own submissions. */
export function getMySubmissionsPath(): Href {
  return "/(main)/submissions";
}

export function getMeetingDetailPath(bookingId: string): Href {
  return { pathname: "/(main)/meetings/[id]", params: { id: bookingId } };
}

/** New meeting form, optionally pre-filled (room from the Rooms list, day from the schedule, or an existing booking to edit). */
export function getMeetingFormPath(params: { roomId?: string; date?: string; bookingId?: string } = {}): Href {
  return { pathname: "/(main)/meetings/new", params };
}

/** Room administration; only reachable with `rooms:manage` (the server enforces it too). */
export function getRoomManagementPath(): Href {
  return "/(main)/rooms";
}

/** Room editor; `roomId` "new" opens an empty form. */
export function getRoomEditorPath(roomId: string | "new"): Href {
  return { pathname: "/(main)/rooms/[id]", params: { id: roomId } };
}

/** QR scanner for attendees to check in to a meeting. */
export function getMeetingScanPath(): Href {
  return "/(main)/meetings/scan";
}

/** Organizer's rotating check-in QR code for a meeting. */
export function getMeetingCheckInCodePath(bookingId: string): Href {
  return { pathname: "/(main)/meetings/check-in-code", params: { id: bookingId } };
}
