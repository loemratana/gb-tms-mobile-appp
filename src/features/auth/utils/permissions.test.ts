import { canAssignTasks, canViewAllReports, canViewTeamTasks, getCapabilities } from "@/features/auth/utils/permissions";
import type { UserResponse } from "@/features/users/types/user.types";

function user(overrides: Partial<UserResponse>): UserResponse {
  return { id: "u1", roles: [], permissions: [], ...overrides } as unknown as UserResponse;
}

describe("canViewAllReports", () => {
  it("is true for ADMIN, even without the permission", () => {
    expect(canViewAllReports(user({ roles: [{ name: "admin" }] as UserResponse["roles"] }))).toBe(true);
  });

  it("is true for any role granted reports:view:all", () => {
    expect(canViewAllReports(user({ permissions: ["reports:view:all"] }))).toBe(true);
  });

  it("is false otherwise, and with no user", () => {
    expect(canViewAllReports(user({ roles: [{ name: "MANAGER" }] as UserResponse["roles"] }))).toBe(false);
    expect(canViewAllReports(undefined)).toBe(false);
  });
});

describe("capabilities come from permissions, not role names", () => {
  const roles = (...names: string[]) => names.map((name) => ({ id: name, name })) as UserResponse["roles"];

  it("gives a custom role with an assign permission the team features", () => {
    const teamLead = user({ roles: roles("TEAM_LEAD"), permissions: ["tasks:assign:team"] });
    expect(getCapabilities(teamLead)).toMatchObject({
      canAssignTasks: true,
      canViewTeamAnalytics: true,
      canViewTeamTasks: true,
    });
  });

  it("lets a view permission see the team's tasks without assigning", () => {
    const viewer = getCapabilities(user({ permissions: ["tasks:view:department"] }));
    expect(viewer.canViewTeamTasks).toBe(true);
    expect(viewer.canAssignTasks).toBe(false);
    expect(viewer.canViewTeamAnalytics).toBe(false);
  });

  it("takes features away from a MANAGER role stripped of the permissions", () => {
    const manager = getCapabilities(user({ roles: roles("MANAGER"), permissions: [] }));
    expect(manager.canAssignTasks).toBe(false);
    expect(manager.canViewTeamTasks).toBe(false);
  });

  it("falls back to role names when the server sends no permissions", () => {
    const legacyManager = user({ roles: roles("MANAGER"), permissions: undefined });
    expect(canAssignTasks(legacyManager)).toBe(true);
    expect(canViewTeamTasks(legacyManager)).toBe(true);
    expect(canAssignTasks(user({ roles: roles("EMPLOYEE"), permissions: undefined }))).toBe(false);
  });

  it("is all false without a user", () => {
    expect(Object.values(getCapabilities(undefined)).every((value) => value === false)).toBe(true);
  });
});
