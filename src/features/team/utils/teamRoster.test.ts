import type { TeamRosterMember } from "@/features/team/types/team.types";

import { sortRoster, withDepartmentManager } from "./teamRoster";

const member = (id: string, name: string, isManager = false): TeamRosterMember => ({
  id,
  name,
  email: `${id}@example.com`,
  phoneNumber: null,
  role: "Engineer",
  avatarUrl: null,
  isManager,
});

describe("withDepartmentManager", () => {
  it("adds the manager when the member list leaves them out", () => {
    const roster = withDepartmentManager([member("a", "Bopha")], {
      id: "m",
      name: "Sokha",
      email: "m@example.com",
      profile: "",
    });
    expect(roster.find((person) => person.id === "m")).toMatchObject({ isManager: true, avatarUrl: null });
  });

  it("doesn't add the manager twice", () => {
    const roster = withDepartmentManager([member("m", "Sokha", true)], { id: "m", name: "Sokha", email: "" });
    expect(roster).toHaveLength(1);
  });

  it("leaves the list alone when the department has no manager", () => {
    expect(withDepartmentManager([member("a", "Bopha")], null)).toHaveLength(1);
  });
});

describe("sortRoster", () => {
  it("lists the manager first, then everyone alphabetically", () => {
    const sorted = sortRoster([member("b", "Vanna"), member("m", "Sokha", true), member("a", "Bopha")]);
    expect(sorted.map((person) => person.name)).toEqual(["Sokha", "Bopha", "Vanna"]);
  });
});
