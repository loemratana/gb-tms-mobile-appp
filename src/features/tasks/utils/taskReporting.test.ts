import { getReportsTo, isReportedTo, isSelfReviewed, reportsToLabel, standInNote } from "./taskReporting";

const person = (id: string, name: string) => ({ id, name, email: `${id}@example.com`, avatarUrl: null });
const managerA = person("a", "Manager A");
const managerC = person("c", "Manager C");
const employeeB = person("b", "Employee B");

describe("task reporting", () => {
  it("reports to the creator, whoever manages the assignee", () => {
    const task = { creator: managerA, reviewer: null };
    expect(isReportedTo(task, "a")).toBe(true);
    expect(isReportedTo(task, "c")).toBe(false);
    expect(reportsToLabel(task)).toBe("Reports to Manager A");
  });

  it("also reports to the reviewer the creator named", () => {
    const task = { creator: managerA, reviewer: managerC };
    expect(getReportsTo(task).map((p) => p.id)).toEqual(["a", "c"]);
    expect(isReportedTo(task, "c")).toBe(true);
    expect(reportsToLabel(task)).toBe("Reports to Manager A and Manager C");
  });

  it("treats a task you made for yourself, with no reviewer, as completed on submit", () => {
    expect(isSelfReviewed({ creator: employeeB, reviewer: null }, "b")).toBe(true);
    expect(isSelfReviewed({ creator: employeeB, reviewer: managerA }, "b")).toBe(false);
    expect(isSelfReviewed({ creator: managerA, reviewer: null }, "b")).toBe(false);
  });

  it("completes your own task on submit when its reviewer has left (the server no longer lists them)", () => {
    expect(isSelfReviewed({ creator: employeeB, reviewer: managerA, reportsTo: [employeeB] }, "b")).toBe(true);
    // Nobody left to review: it waits, so the button must not say "Mark done".
    expect(isSelfReviewed({ creator: managerA, reviewer: null, reportsTo: [] }, "b")).toBe(false);
  });

  it("follows the server when the department manager has taken over from a creator who left", () => {
    const departmentManager = person("m", "Department Manager");
    const task = { creator: managerA, reviewer: null, reportsTo: [departmentManager] };
    expect(isReportedTo(task, "m")).toBe(true);
    expect(isReportedTo(task, "a")).toBe(false);
    expect(reportsToLabel(task)).toBe("Reports to Department Manager");
    expect(standInNote(task)).toBe("Standing in for Manager A");
    expect(standInNote({ creator: managerA, reviewer: null, reportsTo: [managerA] })).toBeNull();
  });

  it("handles a missing task or user", () => {
    expect(isReportedTo(undefined, "a")).toBe(false);
    expect(isReportedTo({ creator: managerA }, undefined)).toBe(false);
    expect(reportsToLabel({ creator: null })).toBeNull();
  });
});
