import type { TaskSubmissionResponse } from "@/features/tasks/types/submission.types";
import type { TaskParticipant } from "@/features/tasks/types/task.types";

import { buildApprovalFlow, collectTaskPeople } from "./submissionFlow";

const person = (id: string, name: string, avatarUrl: string | null = null): TaskParticipant => ({
  id,
  name,
  email: `${id}@example.com`,
  avatarUrl,
});

const dara = person("u1", "Dara", "/avatars/dara.png");
const sokha = person("u2", "Sokha", "/avatars/sokha.png");
const vanna = person("u3", "Vanna");

const base: TaskSubmissionResponse = {
  id: "s1",
  taskId: "t1",
  taskTitle: "Report",
  taskStatus: "REVIEW",
  round: 2,
  note: null,
  status: "PENDING",
  submittedById: "u1",
  submittedByName: "Dara",
  submittedAt: "2026-12-01T09:00:00Z",
  reviewedById: null,
  reviewedByName: null,
  reviewComment: null,
  reviewedAt: null,
  images: [],
  files: [],
};

describe("buildApprovalFlow", () => {
  it("waits on the reviewers, with their avatars, while pending", () => {
    const steps = buildApprovalFlow(base, [sokha, vanna], [dara, sokha, vanna]);
    expect(steps.map((step) => step.state)).toEqual(["done", "current", "upcoming"]);
    expect(steps[0].people[0]).toEqual({ id: "u1", name: "Dara", avatarUrl: "/avatars/dara.png" });
    expect(steps[0].detail).toBe("Round 2");
    expect(steps[1].people.map((p) => p.name)).toEqual(["Sokha", "Vanna"]);
    expect(steps[1].detail).toBe("Any one of them can approve");
    expect(buildApprovalFlow(base, [sokha], [])[1].detail).toBeUndefined();
  });

  it("says a reviewer is needed when nobody is known", () => {
    expect(buildApprovalFlow(base, [], [])[1].detail).toBe("Waiting for a reviewer");
  });

  it("marks every step done once approved", () => {
    const approved = { ...base, status: "APPROVED" as const, reviewedById: "u2", reviewedByName: "Sokha", reviewedAt: "2026-12-02T10:00:00Z", reviewComment: "Nice" };
    const steps = buildApprovalFlow(approved, [sokha], [dara, sokha]);
    expect(steps.map((step) => step.state)).toEqual(["done", "done", "done"]);
    expect(steps[1]).toMatchObject({ title: "Approved", comment: "Nice" });
    expect(steps[1].people[0].avatarUrl).toBe("/avatars/sokha.png");
  });

  it("stops at the review step when changes are requested", () => {
    const rejected = { ...base, status: "REJECTED" as const, reviewedById: "u9", reviewedByName: "Former boss" };
    const steps = buildApprovalFlow(rejected, [], [dara]);
    expect(steps.map((step) => step.state)).toEqual(["done", "rejected", "upcoming"]);
    // Not on the task any more: name only, no avatar.
    expect(steps[1].people[0]).toEqual({ id: "u9", name: "Former boss", avatarUrl: null });
    expect(steps[2].title).toBe("Resubmit with changes");
  });
});

describe("collectTaskPeople", () => {
  it("flattens and removes duplicates", () => {
    expect(collectTaskPeople([dara, null, [dara, sokha], undefined, sokha]).map((p) => p.id)).toEqual(["u1", "u2"]);
  });
});
