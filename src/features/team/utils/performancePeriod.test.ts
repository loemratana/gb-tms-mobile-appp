import { TEAM_PERFORMANCE_PRESETS, formatPeriodDates, toPerformanceParams } from "./performancePeriod";

const TODAY = new Date(2026, 11, 8); // 8 Dec 2026

describe("toPerformanceParams", () => {
  it("starts 'This month' on the 1st and ends today", () => {
    expect(toPerformanceParams({ kind: "month" }, TODAY)).toEqual({ from: "2026-12-01", to: "2026-12-08" });
  });

  it("sends no dates for All time", () => {
    expect(toPerformanceParams({ kind: "all" }, TODAY)).toEqual({});
  });
});

describe("TEAM_PERFORMANCE_PRESETS", () => {
  it("has no All time, because the ranking needs both dates", () => {
    expect(TEAM_PERFORMANCE_PRESETS.map((preset) => preset.value)).not.toContain("all");
  });
});

describe("formatPeriodDates", () => {
  it("shortens a range inside one month", () => {
    expect(formatPeriodDates({ kind: "month" }, TODAY)).toBe("1–8 Dec");
  });

  it("spans months without the current year", () => {
    expect(formatPeriodDates({ kind: "30d" }, TODAY)).toBe("9 Nov – 8 Dec");
  });

  it("adds the year when the range starts in another year", () => {
    expect(formatPeriodDates({ kind: "custom", from: "2025-11-03", to: "2026-01-04" }, TODAY)).toBe(
      "3 Nov 2025 – 4 Jan",
    );
  });

  it("shows one day once", () => {
    expect(formatPeriodDates({ kind: "custom", from: "2026-11-03", to: "2026-11-03" }, TODAY)).toBe("3 Nov");
  });

  it("has no dates for All time", () => {
    expect(formatPeriodDates({ kind: "all" }, TODAY)).toBe("Every task");
  });
});
