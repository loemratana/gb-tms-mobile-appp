export type TeamRosterMember = {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  role: string;
  /** null when the person hasn't uploaded a photo — `Avatar` shows their initials. */
  avatarUrl: string | null;
  isManager: boolean;
};

/** What the team header shows: the viewer's department, or the people who report to them. */
export type TeamRosterInfo = {
  kind: "department" | "directReports";
  /** The viewer's department name; "Team" when it isn't known yet. */
  title: string;
  memberCount: number;
};
