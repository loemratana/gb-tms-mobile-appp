import { toDisplayName, toFirstName } from "./displayName";

describe("toDisplayName", () => {
  it("capitalises a name typed all in lowercase", () => {
    expect(toDisplayName("loem ratana")).toBe("Loem Ratana");
  });

  it("keeps names that already have capitals", () => {
    expect(toDisplayName("Michael McDonald")).toBe("Michael McDonald");
  });

  it("leaves Khmer names unchanged", () => {
    expect(toDisplayName("សុខ ដារ៉ា")).toBe("សុខ ដារ៉ា");
  });
});

describe("toFirstName", () => {
  it("takes the first word, capitalised", () => {
    expect(toFirstName("loem ratana")).toBe("Loem");
  });
});
