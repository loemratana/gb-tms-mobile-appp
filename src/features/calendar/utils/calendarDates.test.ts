import { addDays, endOfMonth, getCalendarFetchRange, getWeekDays, isInMonth, isSameDay, parseDateKey, toDateKey } from "./calendarDates";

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

describe("getWeekDays", () => {
  it("runs Monday to Sunday", () => {
    const days = getWeekDays(new Date(2026, 11, 10)).map(toDateKey);
    expect(days[0]).toBe("2026-12-07");
    expect(days[6]).toBe("2026-12-13");
  });
});

describe("getCalendarFetchRange", () => {
  it("is the month when the week sits inside it", () => {
    expect(getCalendarFetchRange(new Date(2026, 11, 1), new Date(2026, 11, 10))).toEqual({ from: "2026-12-01", to: "2026-12-31" });
  });

  it("stretches to a week that crosses into the next month", () => {
    expect(getCalendarFetchRange(new Date(2026, 11, 1), new Date(2026, 11, 30))).toEqual({ from: "2026-12-01", to: "2027-01-03" });
  });

  it("stretches back to a week that starts in the month before", () => {
    expect(getCalendarFetchRange(new Date(2026, 11, 1), new Date(2026, 11, 2))).toEqual({ from: "2026-11-30", to: "2026-12-31" });
  });
});
