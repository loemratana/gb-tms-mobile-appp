import { buildMyDay, summarizeMyDay } from "@/features/dashboard/utils/myDay";
import type { TaskResponse } from "@/features/tasks/types/task.types";

// Monday 7 Dec 2026, local time.
const NOW = new Date(2026, 11, 7, 9, 0);

function task(overrides: Partial<TaskResponse> & { id: string }): TaskResponse {
  return {
    title: overrides.id,
    status: "IN_PROGRESS",
    priority: "MEDIUM",
    dueDate: "2026-12-20",
    groupTask: false,
    ...overrides,
  } as TaskResponse;
}

describe("buildMyDay", () => {
  it("orders by reason: overdue, rework, due today, due tomorrow, in progress", () => {
    const day = buildMyDay(
      [
        task({ id: "progress", status: "IN_PROGRESS", dueDate: "2026-12-20" }),
        task({ id: "tomorrow", status: "TODO", dueDate: "2026-12-08" }),
        task({ id: "today", status: "IN_PROGRESS", dueDate: "2026-12-07" }),
        task({ id: "rework", status: "REJECTED", dueDate: "2026-12-15" }),
        task({ id: "late", status: "TODO", dueDate: "2026-12-05", overdue: true }),
      ],
      NOW,
      10,
    );
    expect(day.items.map((item) => [item.task.id, item.reason])).toEqual([
      ["late", "overdue"],
      ["rework", "rework"],
      ["today", "dueToday"],
      ["tomorrow", "dueTomorrow"],
      ["progress", "inProgress"],
    ]);
    expect(day.urgentCount).toBe(3);
  });

  it("offers the step the server allows next", () => {
    const day = buildMyDay(
      [
        task({ id: "a", status: "TODO", dueDate: "2026-12-07" }),
        task({ id: "b", status: "IN_PROGRESS", dueDate: "2026-12-07" }),
        task({ id: "c", status: "REJECTED", dueDate: "2026-12-07" }),
        task({ id: "d", status: "BLOCKED", dueDate: "2026-12-07" }),
      ],
      NOW,
      10,
    );
    expect(Object.fromEntries(day.items.map((item) => [item.task.id, item.action]))).toEqual({
      a: "start",
      b: "submit",
      c: "resubmit",
      d: "open",
    });
  });

  it("counts days overdue and breaks ties by priority, then due date", () => {
    const day = buildMyDay(
      [
        task({ id: "low", priority: "LOW", dueDate: "2026-12-01", overdue: true }),
        task({ id: "urgent-later", priority: "URGENT", dueDate: "2026-12-06", overdue: true }),
        task({ id: "urgent-earlier", priority: "URGENT", dueDate: "2026-12-04", overdue: true }),
      ],
      NOW,
    );
    expect(day.items.map((item) => item.task.id)).toEqual(["urgent-earlier", "urgent-later", "low"]);
    expect(day.items[0].daysOverdue).toBe(3);
  });

  it("leaves out finished work, later to-dos and group parents, and counts work in review", () => {
    const day = buildMyDay(
      [
        task({ id: "review", status: "IN_REVIEW", dueDate: "2026-12-07" }),
        task({ id: "done", status: "DONE", dueDate: "2026-12-07" }),
        task({ id: "later-todo", status: "TODO", dueDate: "2026-12-20" }),
        task({ id: "parent", status: "IN_PROGRESS", dueDate: "2026-12-07", groupTask: true }),
      ],
      NOW,
    );
    expect(day.items).toEqual([]);
    expect(day.inReviewCount).toBe(1);
    expect(summarizeMyDay(day)).toBe("All clear for today · 1 waiting for review");
  });

  it("uses the device date when the server sends no overdue flag", () => {
    const day = buildMyDay([task({ id: "x", status: "IN_PROGRESS", dueDate: "2026-12-06", overdue: undefined })], NOW);
    expect(day.items[0].reason).toBe("overdue");
    expect(day.items[0].daysOverdue).toBe(1);
  });

  it("keeps only the top items but counts every urgent one", () => {
    const tasks = ["a", "b", "c", "d"].map((id) => task({ id, dueDate: "2026-12-07" }));
    const day = buildMyDay(tasks, NOW);
    expect(day.items).toHaveLength(3);
    expect(day.urgentCount).toBe(4);
    expect(summarizeMyDay(day)).toBe("4 things need you today");
  });
});
