import { compareWeeks, onTimePercent, streakMessage, weekSummary } from "@/features/progress/utils/progressText";
import type { WeekRecap } from "@/features/progress/types/progress.types";

function week(overrides: Partial<WeekRecap> = {}): WeekRecap {
  return {
    from: "2026-12-07",
    to: "2026-12-13",
    delivered: 0,
    onTime: 0,
    late: 0,
    approved: 0,
    rejected: 0,
    deliveredPerDay: [0, 0, 0, 0, 0, 0, 0],
    ...overrides,
  };
}

describe("streakMessage", () => {
  it("covers no history, a broken streak, a record run and the gap to the best", () => {
    expect(streakMessage({ current: 0, best: 0, lastDeliveredOn: null })).toBe("Deliver a task on time to start your streak.");
    expect(streakMessage({ current: 0, best: 4, lastDeliveredOn: "2026-12-01" })).toMatch(/last task was late/);
    expect(streakMessage({ current: 5, best: 5, lastDeliveredOn: "2026-12-01" })).toBe("Your best run yet. Keep it going!");
    expect(streakMessage({ current: 2, best: 5, lastDeliveredOn: "2026-12-01" })).toBe("3 more on-time tasks to match your best.");
    expect(streakMessage({ current: 4, best: 5, lastDeliveredOn: "2026-12-01" })).toBe("1 more on-time task to match your best.");
    expect(streakMessage({ current: 1, best: 1, lastDeliveredOn: "2026-12-01" })).toBe("Nice start. Keep delivering on time.");
  });
});

describe("week helpers", () => {
  it("computes the on-time share", () => {
    expect(onTimePercent(week())).toBeNull();
    expect(onTimePercent(week({ delivered: 4, onTime: 3, late: 1 }))).toBe(75);
  });

  it("compares with last week", () => {
    expect(compareWeeks(5, 3)).toEqual({ label: "+2 vs last week", trend: "up" });
    expect(compareWeeks(2, 3)).toEqual({ label: "−1 vs last week", trend: "down" });
    expect(compareWeeks(3, 3)).toEqual({ label: "Same as last week", trend: "same" });
  });

  it("sums the week up in one sentence", () => {
    expect(weekSummary(week({ delivered: 4, onTime: 4 }), week({ delivered: 2 }))).toBe(
      "You delivered 4 tasks, all on time — 2 more than last week.",
    );
    expect(weekSummary(week({ delivered: 1, onTime: 0, late: 1 }), week({ delivered: 3 }))).toBe("You delivered 1 task, 0 on time.");
    expect(weekSummary(week(), week({ delivered: 3 }))).toBe("Nothing delivered yet this week. Last week you delivered 3 tasks.");
  });
});
