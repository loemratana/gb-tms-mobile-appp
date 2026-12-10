import type { ManagerAssignedKpiResponse } from "@/features/tasks/types/task.types";

import { getAverageWorkload, toPersonProgressData } from "./analytics";

function kpiWith(taskCounts: number[]): ManagerAssignedKpiResponse {
  return {
    memberWorkload: taskCounts.map((taskCount, index) => ({ memberId: `m${index}`, memberName: `M${index}`, taskCount })),
  } as ManagerAssignedKpiResponse;
}

describe("getAverageWorkload", () => {
  it("averages open tasks across everyone, rounded", () => {
    expect(getAverageWorkload(kpiWith([12, 9, 7, 5]))).toBe(8);
  });

  it("is 0 with nobody assigned", () => {
    expect(getAverageWorkload(kpiWith([]))).toBe(0);
  });
});

describe("toPersonProgressData", () => {
  function member(name: string, totalTasks: number, completedTasks: number, overdueTasks: number) {
    return {
      memberId: name,
      memberName: name,
      avatarUrl: null,
      positionName: null,
      totalTasks,
      completedTasks,
      overdueTasks,
      completionRate: 0,
      onTimeRate: 0,
    };
  }

  it("splits each person into done, overdue and open, busiest first", () => {
    const kpi = { topPerformers: [member("Vy", 4, 4, 0), member("Dara", 12, 8, 3)] } as ManagerAssignedKpiResponse;
    expect(toPersonProgressData(kpi)).toEqual([
      { id: "Dara", name: "Dara", avatarUrl: null, done: 8, overdue: 3, open: 1, total: 12 },
      { id: "Vy", name: "Vy", avatarUrl: null, done: 4, overdue: 0, open: 0, total: 4 },
    ]);
  });

  it("leaves out people with nothing assigned and caps the list", () => {
    const kpi = {
      topPerformers: [member("A", 0, 0, 0), member("B", 3, 1, 0), member("C", 2, 1, 0)],
    } as ManagerAssignedKpiResponse;
    expect(toPersonProgressData(kpi, 1).map((person) => person.id)).toEqual(["B"]);
  });
});
