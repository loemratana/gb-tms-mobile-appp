import { toAnalyticsDates } from "./analyticsPeriod";

const TODAY = new Date(2026, 11, 9);

describe("toAnalyticsDates", () => {
  it("sends nothing for all time", () => {
    expect(toAnalyticsDates({ kind: "all" }, TODAY)).toBeUndefined();
  });

  it("covers the whole month and year, so tasks due later still count", () => {
    expect(toAnalyticsDates({ kind: "month" }, TODAY)).toEqual({ from: "2026-12-01", to: "2026-12-31" });
    expect(toAnalyticsDates({ kind: "year" }, TODAY)).toEqual({ from: "2026-01-01", to: "2026-12-31" });
  });

  it("ends the rolling windows today", () => {
    expect(toAnalyticsDates({ kind: "30d" }, TODAY)).toEqual({ from: "2026-11-10", to: "2026-12-09" });
    expect(toAnalyticsDates({ kind: "90d" }, TODAY)).toEqual({ from: "2026-09-11", to: "2026-12-09" });
  });

  it("passes a custom range through", () => {
    expect(toAnalyticsDates({ kind: "custom", from: "2026-11-03", to: "2026-11-20" }, TODAY)).toEqual({
      from: "2026-11-03",
      to: "2026-11-20",
    });
  });
});
