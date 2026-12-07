import type { TaskResponse, TaskStatus } from "@/features/tasks/types/task.types";

import { getDayStatusTone, isTaskOverdue } from "./calendarTasks";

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
