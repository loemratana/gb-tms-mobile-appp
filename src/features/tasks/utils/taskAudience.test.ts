import { describeAssignment, describePeopleCount } from "./taskAudience";

const base = { assigneeNames: [], departmentName: undefined, positionName: undefined };

describe("describeAssignment", () => {
  it("is undefined until someone is chosen", () => {
    expect(describeAssignment({ ...base, assignTo: "PEOPLE" })).toBeUndefined();
    expect(describeAssignment({ ...base, assignTo: "DEPARTMENT" })).toBeUndefined();
    expect(describeAssignment({ ...base, assignTo: "POSITION" })).toBeUndefined();
  });

  it("names up to two people and counts the rest", () => {
    expect(describeAssignment({ ...base, assignTo: "PEOPLE", assigneeNames: ["Dara"] })).toBe("Dara");
    expect(describeAssignment({ ...base, assignTo: "PEOPLE", assigneeNames: ["Dara", "Sok"] })).toBe("Dara, Sok");
    expect(describeAssignment({ ...base, assignTo: "PEOPLE", assigneeNames: ["Dara", "Sok", "Vy"] })).toBe(
      "Dara +2 others",
    );
  });

  it("describes a department or a position", () => {
    expect(describeAssignment({ ...base, assignTo: "DEPARTMENT", departmentName: "Sales" })).toBe("Everyone in Sales");
    expect(describeAssignment({ ...base, assignTo: "POSITION", positionName: "Accountant" })).toBe("Every Accountant");
  });
});

describe("describePeopleCount", () => {
  it("uses the right noun", () => {
    expect(describePeopleCount(1)).toBe("1 person");
    expect(describePeopleCount(0)).toBe("0 people");
    expect(describePeopleCount(12)).toBe("12 people");
  });
});
