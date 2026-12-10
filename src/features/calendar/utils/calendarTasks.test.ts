import type { BookingResponse } from "@/features/meetings/types/meeting.types";
import type { TaskResponse, TaskStatus } from "@/features/tasks/types/task.types";

import { filterCalendarItems, getDayIndicators, getDayStatusTone, groupCalendarTasks, isTaskOverdue } from "./calendarTasks";

const FUTURE_DAY = "2999-01-01";
const PAST_DAY = "2000-01-01";

// Only `status` and `dueDate` matter to the day colour; the rest of TaskResponse is irrelevant here.
function task(status: TaskStatus, dueDate = FUTURE_DAY): TaskResponse {
  return { id: `${status}-${dueDate}`, title: status, status, dueDate } as TaskResponse;
}

describe("getDayStatusTone", () => {
  it("is null when nothing is due", () => {
    expect(getDayStatusTone([])).toBeNull();
  });

  it("uses the task's status colour", () => {
    expect(getDayStatusTone([task("IN_PROGRESS")])).toBe("info");
    expect(getDayStatusTone([task("DONE")])).toBe("success");
  });

  it("shows overdue first, whatever else is due that day", () => {
    expect(getDayStatusTone([task("DONE"), task("IN_PROGRESS", PAST_DAY)])).toBe("error");
  });

  it("prefers work not started over work in progress, review and done", () => {
    expect(getDayStatusTone([task("DONE"), task("IN_REVIEW"), task("IN_PROGRESS"), task("TODO")])).toBe("warning");
    expect(getDayStatusTone([task("DONE"), task("IN_REVIEW")])).toBe("violet");
  });

  it("doesn't call finished work overdue", () => {
    expect(getDayStatusTone([task("DONE", PAST_DAY)])).toBe("success");
  });
});

describe("isTaskOverdue", () => {
  it("trusts the server's overdue flag when it is sent", () => {
    expect(isTaskOverdue({ ...task("TODO", FUTURE_DAY), overdue: true })).toBe(true);
    expect(isTaskOverdue({ ...task("TODO", PAST_DAY), overdue: false })).toBe(false);
  });

  it("counts a blocked task past its due date as overdue, like the Tasks screens", () => {
    expect(isTaskOverdue(task("BLOCKED", PAST_DAY))).toBe(true);
  });

  it("never calls closed work overdue", () => {
    expect(isTaskOverdue(task("APPROVED", PAST_DAY))).toBe(false);
    expect(isTaskOverdue(task("CANCELLED", PAST_DAY))).toBe(false);
  });
});

describe("getDayIndicators", () => {
  it("lists tasks most urgent first, then meetings", () => {
    const result = getDayIndicators([task("DONE"), task("TODO")], 1);
    expect(result.items).toEqual([
      { kind: "task", tone: "warning" },
      { kind: "task", tone: "success" },
      { kind: "meeting" },
    ]);
    expect(result.total).toBe(3);
    expect(result.extraCount).toBe(0);
  });

  it("caps at three and counts the rest", () => {
    const result = getDayIndicators([task("TODO"), task("TODO"), task("DONE")], 2);
    expect(result.items).toHaveLength(3);
    expect(result.extraCount).toBe(2);
  });

  it("is empty for a free day", () => {
    expect(getDayIndicators([], 0)).toEqual({ items: [], extraCount: 0, total: 0 });
  });
});

describe("filterCalendarItems", () => {
  const tasks = [task("TODO")];
  const meetings = [{ id: "m1", date: FUTURE_DAY }] as BookingResponse[];

  it("shows everything by default", () => {
    expect(filterCalendarItems(tasks, meetings, "all")).toEqual({ tasks, meetings });
  });

  it("shows only tasks or only meetings", () => {
    expect(filterCalendarItems(tasks, meetings, "tasks")).toEqual({ tasks, meetings: [] });
    expect(filterCalendarItems(tasks, meetings, "meetings")).toEqual({ tasks: [], meetings });
  });
});

describe("groupCalendarTasks", () => {
  it("puts overdue first and done last, skipping empty groups", () => {
    const groups = groupCalendarTasks([task("DONE"), task("TODO"), task("IN_PROGRESS", PAST_DAY), task("APPROVED")]);
    expect(groups.map((group) => [group.key, group.tasks.length])).toEqual([
      ["overdue", 1],
      ["todo", 1],
      ["done", 2],
    ]);
  });

  it("treats blocked and sent-back work as still to do", () => {
    const groups = groupCalendarTasks([task("BLOCKED"), task("REJECTED")]);
    expect(groups).toHaveLength(1);
    expect(groups[0].key).toBe("todo");
  });

  it("is empty with no tasks", () => {
    expect(groupCalendarTasks([])).toEqual([]);
  });
});
