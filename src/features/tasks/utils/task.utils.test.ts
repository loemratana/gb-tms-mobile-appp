import { formatDate, isTaskOverdue, parseTaskDate } from "./task.utils";

describe("parseTaskDate", () => {
  it("reads a date-only value as midday local time, so it never shifts to the previous day", () => {
    const date = parseTaskDate("2026-03-15");
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(2);
    expect(date.getDate()).toBe(15);
    expect(date.getHours()).toBe(12);
  });

  it("uses the given time for date-only values", () => {
    expect(parseTaskDate("2026-03-15", "23:59:59").getHours()).toBe(23);
  });

  it("parses full date-times as given", () => {
    expect(parseTaskDate("2026-03-15T08:30:00").getHours()).toBe(8);
  });
});

describe("formatDate", () => {
  it("formats a valid date", () => {
    expect(formatDate("2026-03-15")).toContain("15");
  });

  it("shows a dash instead of 'Invalid Date'", () => {
    expect(formatDate("not a date")).toBe("—");
  });
});

describe("isTaskOverdue", () => {
  it("is not overdue on its due day", () => {
    const today = new Date();
    const dueDate = [today.getFullYear(), today.getMonth() + 1, today.getDate()]
      .map((part) => String(part).padStart(2, "0"))
      .join("-");
    expect(isTaskOverdue({ status: "in_progress", dueDate, isOverdue: undefined })).toBe(false);
  });
});
