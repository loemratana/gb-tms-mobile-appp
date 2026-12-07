import type { TeamRosterMember } from "@/features/team/types/team.types";
import { toDisplayName } from "@/features/users/utils/displayName";

/** The fields every roster source (department members, direct reports) has in common. */
type RosterSource = {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  avatarUrl: string | null;
  position: { name: string } | null;
};

export function toRosterMember(user: RosterSource, managerId: string | undefined): TeamRosterMember {
  return {
    id: user.id,
    name: toDisplayName(user.fullName),
    email: user.email,
    phoneNumber: user.phoneNumber ?? null,
    role: user.position?.name ?? "Team member",
    avatarUrl: user.avatarUrl,
    isManager: user.id === managerId,
  };
}

/** The department manager as the API sends it on the department. */
type DepartmentManager = { id: string; name: string; email: string; profile?: string | null };

/**
 * The manager belongs in the teammate list even when the department's member list leaves them out
 * (a manager can lead a department without being one of its members). Adds them from the
 * department record in that case.
 */
export function withDepartmentManager(
  members: TeamRosterMember[],
  manager: DepartmentManager | null | undefined,
): TeamRosterMember[] {
  if (!manager || members.some((member) => member.id === manager.id)) return members;
  return [
    ...members,
    {
      id: manager.id,
      name: manager.name,
      email: manager.email,
      phoneNumber: null,
      role: "Department manager",
      avatarUrl: manager.profile || null,
      isManager: true,
    },
  ];
}

/** Manager first, then everyone else alphabetically. */
export function sortRoster(members: TeamRosterMember[]): TeamRosterMember[] {
  return [...members].sort((a, b) => {
    if (a.isManager !== b.isManager) return a.isManager ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

/** Case-insensitive match on name, role or phone number. */
export function filterRoster(members: TeamRosterMember[], query: string): TeamRosterMember[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return members;
  return members.filter(
    (member) =>
      member.name.toLowerCase().includes(needle) ||
      member.role.toLowerCase().includes(needle) ||
      (member.phoneNumber?.includes(needle) ?? false),
  );
}
