import type { TaskSubmissionResponse } from "@/features/tasks/types/submission.types";
import type { TaskParticipant } from "@/features/tasks/types/task.types";

/** done: reached · current: waiting here now · rejected: stopped here · upcoming: not reached yet. */
export type ApprovalStepState = "done" | "current" | "rejected" | "upcoming";

export type ApprovalStepPerson = {
  id: string | null;
  name: string;
  avatarUrl: string | null;
};

export type ApprovalStep = {
  key: "submitted" | "review" | "outcome";
  state: ApprovalStepState;
  title: string;
  detail?: string;
  /** ISO time the step happened, when it has. */
  at?: string | null;
  people: ApprovalStepPerson[];
  /** The reviewer's words, under the review step. */
  comment?: string | null;
};

function personFor(
  id: string | null,
  name: string | null,
  people: readonly TaskParticipant[],
): ApprovalStepPerson | null {
  const known = id ? people.find((person) => person.id === id) : undefined;
  if (known) return { id: known.id, name: known.name, avatarUrl: known.avatarUrl };
  return name ? { id, name, avatarUrl: null } : null;
}

/**
 * The approval path of one submission as three steps: submitted → review → completed (or "changes
 * requested, resubmit"). `reviewers` are the people the work is reported to, shown while it waits;
 * `people` is everyone known on the task, used to find avatars by id.
 */
export function buildApprovalFlow(
  submission: TaskSubmissionResponse,
  reviewers: readonly TaskParticipant[],
  people: readonly TaskParticipant[],
): ApprovalStep[] {
  const submitter = personFor(submission.submittedById, submission.submittedByName, people);
  const submitted: ApprovalStep = {
    key: "submitted",
    state: "done",
    title: "Submitted",
    detail: `Round ${submission.round}`,
    at: submission.submittedAt,
    people: submitter ? [submitter] : [],
  };

  if (submission.status === "PENDING") {
    const waitingOn = reviewers.map((person) => ({ id: person.id, name: person.name, avatarUrl: person.avatarUrl }));
    return [
      submitted,
      {
        key: "review",
        state: "current",
        title: "Waiting for approval",
        // Names sit beside the avatars, so the detail only says what they are waiting on.
        detail:
          waitingOn.length === 0
            ? "Waiting for a reviewer"
            : waitingOn.length > 1
              ? "Any one of them can approve"
              : undefined,
        people: waitingOn,
      },
      { key: "outcome", state: "upcoming", title: "Completed", people: [] },
    ];
  }

  const reviewer = personFor(submission.reviewedById, submission.reviewedByName, people);
  const isApproved = submission.status === "APPROVED";
  return [
    submitted,
    {
      key: "review",
      state: isApproved ? "done" : "rejected",
      title: isApproved ? "Approved" : "Changes requested",
      at: submission.reviewedAt,
      people: reviewer ? [reviewer] : [],
      comment: submission.reviewComment,
    },
    isApproved
      ? { key: "outcome", state: "done", title: "Completed", at: submission.reviewedAt, people: [] }
      : { key: "outcome", state: "upcoming", title: "Resubmit with changes", people: [] },
  ];
}

/** Everyone on the task with a known avatar, without duplicates (assignees, creator, reviewers). */
export function collectTaskPeople(
  groups: readonly (TaskParticipant | null | undefined | readonly TaskParticipant[])[],
): TaskParticipant[] {
  const all = groups.flatMap((group) => (Array.isArray(group) ? group : group ? [group] : [])) as TaskParticipant[];
  return all.filter((person, index) => all.findIndex((other) => other.id === person.id) === index);
}
