import { addDays, endOfMonth, formatWeekDividerLabel, isInMonth, isSameDay, parseDateKey, toDateKey } from "./calendarDates";

describe("date keys", () => {
  it("round-trips a local date through YYYY-MM-DD", () => {
    const date = new Date(2026, 0, 5);
    expect(toDateKey(date)).toBe("2026-01-05");
    expect(isSameDay(parseDateKey("2026-01-05"), date)).toBe(true);
  });

  it("crosses month and year ends when adding days", () => {
    expect(toDateKey(addDays(new Date(2026, 11, 31), 1))).toBe("2027-01-01");
    expect(toDateKey(addDays(new Date(2026, 2, 1), -1))).toBe("2026-02-28");
  });

  it("knows the last day of a month, including leap February", () => {
    expect(toDateKey(endOfMonth(new Date(2028, 1, 10)))).toBe("2028-02-29");
    expect(toDateKey(endOfMonth(new Date(2026, 1, 10)))).toBe("2026-02-28");
  });

  it("matches only keys in the same month and year", () => {
    const december = new Date(2026, 11, 15);
    expect(isInMonth("2026-12-01", december)).toBe(true);
    expect(isInMonth("2026-12-31", december)).toBe(true);
    expect(isInMonth("2026-11-30", december)).toBe(false);
    expect(isInMonth("2025-12-15", december)).toBe(false);
  });
});

describe("formatWeekDividerLabel", () => {
  it("labels the Monday-to-Sunday week within one month", () => {
    expect(formatWeekDividerLabel(new Date(2026, 11, 17))).toBe("Week 51, December 14 - 20");
  });

  it("names both months when the week spans two", () => {
    expect(formatWeekDividerLabel(new Date(2026, 11, 2))).toBe("Week 49, November 30 - December 6");
  });

  it("uses ISO week numbers at the year end (2026 has 53 weeks)", () => {
    expect(formatWeekDividerLabel(new Date(2027, 0, 1))).toBe("Week 53, December 28 - January 3");
  });

  it("treats Sunday as the end of the week, not the start", () => {
    expect(formatWeekDividerLabel(new Date(2026, 11, 20))).toBe("Week 51, December 14 - 20");
  });
});
