import type { UserResponse } from "@/features/users/types/user.types";

import { toProfileDetails } from "./profile";

const baseUser: UserResponse = {
  id: "u1",
  email: "dara@example.com",
  fullName: "Dara Sok",
  phoneNumber: null,
  avatarUrl: null,
  status: "ACTIVE",
  active: true,
  lastLoginAt: null,
  createdAt: "2026-01-01T00:00:00",
  position: null,
  department: null,
  manager: null,
};

describe("toProfileDetails", () => {
  it("always lists every field, in a fixed order", () => {
    expect(toProfileDetails(baseUser).map((detail) => detail.key)).toEqual([
      "email",
      "phone",
      "birthday",
      "position",
      "department",
      "manager",
    ]);
  });

  it("marks missing fields as null so the screen can show 'Not set'", () => {
    const details = toProfileDetails(baseUser);
    expect(details.find((detail) => detail.key === "phone")?.value).toBeNull();
    expect(details.find((detail) => detail.key === "manager")?.value).toBeNull();
  });

  it("fills in the fields the account has", () => {
    const details = toProfileDetails({
      ...baseUser,
      phoneNumber: "+855 12 345 678",
      department: { id: "d1", name: "Operations" },
    });
    expect(details.find((detail) => detail.key === "phone")?.value).toBe("+855 12 345 678");
    expect(details.find((detail) => detail.key === "department")?.value).toBe("Operations");
  });
});
