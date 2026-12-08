import { TEAM_PERFORMANCE_PRESETS, toPerformanceParams } from "./performancePeriod";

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
