import type { UserResponse } from "@/features/users/types/user.types";

/** Any of these lets a user hand tasks to others (mirrors the backend's assign endpoints). */
const TASK_ASSIGN_PERMISSIONS = [
  "tasks:assign:all",
  "tasks:assign:department",
  "tasks:assign:team",
] as const;

const ASSIGNING_ROLES = new Set(["ADMIN", "MANAGER"]);

/**
 * True when the user can delete (archive) tasks. Older API versions don't send `permissions`;
 * then fall back to the roles that hold `tasks:delete` by default.
 */
export function canDeleteTasks(user: UserResponse | undefined | null): boolean {
  if (!user) {
    return false;
  }
  if (user.permissions) {
    return user.permissions.includes("tasks:delete");
  }
  const roleNames = [...(user.roles ?? []), ...(user.role ? [user.role] : [])];
  return roleNames.some((role) => ASSIGNING_ROLES.has(role.name.toUpperCase()));
}

/** Role names held by the user: the fallback for older API versions that don't send `permissions`. */
function roleNamesOf(user: UserResponse): string[] {
  return [...(user.roles ?? []), ...(user.role ? [user.role] : [])].map((role) => role.name.toUpperCase());
}

/**
 * True when the user can assign tasks to others: any `tasks:assign:*` permission, whatever their role
 * is called (e.g. a custom "Team lead" role). Older API versions don't send `permissions`; then fall
 * back to ADMIN/MANAGER.
 */
export function canAssignTasks(user: UserResponse | undefined | null): boolean {
  if (!user) {
    return false;
  }
  if (user.permissions) {
    const permissions = new Set(user.permissions);
    return TASK_ASSIGN_PERMISSIONS.some((permission) => permissions.has(permission));
  }
  return roleNamesOf(user).some((role) => ASSIGNING_ROLES.has(role));
}

/** Any of these widens the user's task view past their own tasks (the server's TEAM / DEPARTMENT / ALL scope). */
const TASK_WIDE_VIEW_PERMISSIONS = [
  "tasks:view:all",
  "tasks:view:department",
  "tasks:view:team",
  ...TASK_ASSIGN_PERMISSIONS,
] as const;

/**
 * True when the server lets the user see other people's tasks (team, department or everyone); which of
 * those it is, the server decides. Older API versions: ADMIN/MANAGER.
 */
export function canViewTeamTasks(user: UserResponse | undefined | null): boolean {
  if (!user) {
    return false;
  }
  if (user.permissions) {
    const permissions = new Set(user.permissions);
    return TASK_WIDE_VIEW_PERMISSIONS.some((permission) => permissions.has(permission));
  }
  return roleNamesOf(user).some((role) => ASSIGNING_ROLES.has(role));
}

/**
 * True when `viewer` may open `targetUserId`'s detailed performance (GET /users/{id}/performance):
 * their own, or anyone's with `users:view` — the server's rule. Teammates' star ratings
 * (the leaderboard) are open to everyone and don't need this.
 * Older API versions don't send `permissions`; then fall back to ADMIN/MANAGER.
 */
export function canViewUserPerformance(
  viewer: UserResponse | undefined | null,
  targetUserId: string | undefined,
): boolean {
  if (!viewer || !targetUserId) {
    return false;
  }
  if (viewer.id === targetUserId) {
    return true;
  }
  if (viewer.permissions) {
    return viewer.permissions.includes("users:view");
  }
  const roleNames = [...(viewer.roles ?? []), ...(viewer.role ? [viewer.role] : [])];
  return roleNames.some((role) => ASSIGNING_ROLES.has(role.name.toUpperCase()));
}

/**
 * True when the user can book meeting rooms (`bookings:create`). Who they may invite is
 * checked by the server (bookings:invite:* scopes), which rejects out-of-scope targets.
 * Older API versions don't send `permissions`; then fall back to ADMIN/MANAGER.
 */
export function canBookRooms(user: UserResponse | undefined | null): boolean {
  if (!user) {
    return false;
  }
  if (user.permissions) {
    return user.permissions.includes("bookings:create");
  }
  const roleNames = [...(user.roles ?? []), ...(user.role ? [user.role] : [])];
  return roleNames.some((role) => ASSIGNING_ROLES.has(role.name.toUpperCase()));
}

/** True when the user can create and edit meeting rooms (`rooms:manage`, admins by default). */
export function canManageRooms(user: UserResponse | undefined | null): boolean {
  if (!user) {
    return false;
  }
  if (user.permissions) {
    return user.permissions.includes("rooms:manage");
  }
  const roleNames = [...(user.roles ?? []), ...(user.role ? [user.role] : [])];
  return roleNames.some((role) => role.name.toUpperCase() === "ADMIN");
}

/**
 * True when the user may report on any department and position (`reports:view:all`; ADMIN always):
 * the server lets everyone else see only their own department.
 * Older API versions don't send `permissions`; then fall back to ADMIN.
 */
export function canViewAllReports(user: UserResponse | undefined | null): boolean {
  if (!user) {
    return false;
  }
  const roleNames = [...(user.roles ?? []), ...(user.role ? [user.role] : [])];
  if (roleNames.some((role) => role.name.toUpperCase() === "ADMIN")) {
    return true;
  }
  return user.permissions?.includes("reports:view:all") ?? false;
}

/**
 * What the signed-in user can do, from their permissions (role names only as the fallback for older
 * servers). Screens show or hide features with these, never with a role name: admins can create roles
 * and change what each one holds. What data comes back is still the server's call.
 */
export type Capabilities = {
  /** Hand tasks to others (`tasks:assign:*`). */
  canAssignTasks: boolean;
  /** Team analytics: KPIs for the tasks the user handed out, so it follows canAssignTasks. */
  canViewTeamAnalytics: boolean;
  /** See other people's tasks (`tasks:view:team|department|all`, or any assign permission). */
  canViewTeamTasks: boolean;
  /** Report on any department and position (`reports:view:all`; ADMIN always). */
  canViewAllReports: boolean;
  canDeleteTasks: boolean;
  canBookRooms: boolean;
  canManageRooms: boolean;
};

export function getCapabilities(user: UserResponse | undefined | null): Capabilities {
  const canAssign = canAssignTasks(user);
  return {
    canAssignTasks: canAssign,
    canViewTeamAnalytics: canAssign,
    canViewTeamTasks: canViewTeamTasks(user),
    canViewAllReports: canViewAllReports(user),
    canDeleteTasks: canDeleteTasks(user),
    canBookRooms: canBookRooms(user),
    canManageRooms: canManageRooms(user),
  };
}
