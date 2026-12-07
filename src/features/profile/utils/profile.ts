
import type { UserResponse } from "@/features/users/types/user.types";
import { toDisplayName } from "@/features/users/utils/displayName";
import { getRoleNames } from "@/features/users/utils/userRoles";
import { formatBirthday } from "@/features/celebrations/utils/celebration.utils";
import type { IconName } from "@/shared/ui/Icon";

export type { IconName };


export type ProfileUser = {
  name: string;
  role: string;
  department: string;
  /** null when the user hasn't uploaded a photo — `Avatar` shows their initials. */
  avatarUrl: string | null;
  email: string;
};

/** "MANAGER" / "team_lead" -> "Manager" / "Team Lead", for any role name the backend returns. */
export function formatRoleName(name: string): string {
  return name
    .toLowerCase()
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Maps GET /users/me onto the shape the profile UI and header render. */
export function toProfileUser(user: UserResponse): ProfileUser {
  const [primaryRole] = getRoleNames(user);
  return {
    name: toDisplayName(user.fullName),
    role: primaryRole ? formatRoleName(primaryRole) : "",
    department: user.department?.name ?? "",
    avatarUrl: user.avatarUrl || null,
    email: user.email,
  };
}

export const defaultProfileUser: ProfileUser = {
  name: "",
  role: "",
  department: "",
  avatarUrl: null,
  email: "",
};

export type ProfileDetail = {
  key: "email" | "phone" | "birthday" | "position" | "department" | "manager";
  label: string;
  /** null when the account doesn't have this field yet — the row still shows, marked "Not set". */
  value: string | null;
  icon: IconName;
};

/** Account details for the profile screen — every field, including the ones this user hasn't got. */
export function toProfileDetails(user: UserResponse): ProfileDetail[] {
  return [
    { key: "email", label: "Email", value: user.email || null, icon: "mail-outline" },
    { key: "phone", label: "Phone", value: user.phoneNumber || null, icon: "call-outline" },
    { key: "birthday", label: "Birthday", value: formatBirthday(user.birthday, user.age), icon: "gift-outline" },
    { key: "position", label: "Position", value: user.position?.name || null, icon: "briefcase-outline" },
    { key: "department", label: "Department", value: user.department?.name || null, icon: "business-outline" },
    { key: "manager", label: "Manager", value: user.manager?.name || null, icon: "person-outline" },
  ];
}
