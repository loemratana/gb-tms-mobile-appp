import { selectionDates, toLeaderboardParams } from "@/features/team/utils/leaderboardPeriod";

describe("selectionDates", () => {
  it("covers a whole month", () => {
    expect(selectionDates({ period: "MONTHLY", year: 2026, number: 11 })).toEqual({ from: "2026-11-01", to: "2026-11-30" });
    expect(selectionDates({ period: "MONTHLY", year: 2028, number: 2 })).toEqual({ from: "2028-02-01", to: "2028-02-29" });
  });

  it("covers a whole quarter", () => {
    expect(selectionDates({ period: "QUARTERLY", year: 2026, number: 4 })).toEqual({ from: "2026-10-01", to: "2026-12-31" });
    expect(selectionDates({ period: "QUARTERLY", year: 2026, number: 1 })).toEqual({ from: "2026-01-01", to: "2026-03-31" });
  });
});

describe("toLeaderboardParams", () => {
  it("sends the date range, and the department only when given", () => {
    const november = { period: "MONTHLY", year: 2026, number: 11 } as const;
    expect(toLeaderboardParams(november)).toEqual({ from: "2026-11-01", to: "2026-11-30" });
    expect(toLeaderboardParams(november, "d1")).toEqual({ departmentId: "d1", from: "2026-11-01", to: "2026-11-30" });
    expect(toLeaderboardParams(november, undefined, "p1")).toEqual({ positionId: "p1", from: "2026-11-01", to: "2026-11-30" });
  });
});
