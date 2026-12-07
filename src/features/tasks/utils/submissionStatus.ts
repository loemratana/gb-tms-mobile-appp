import type { SubmissionStatus } from "@/features/tasks/types/submission.types";
import { palette } from "@/shared/ui/theme";

/** Badge label and colors for a submission's review status. */
export const SUBMISSION_STATUS_STYLE: Record<
  SubmissionStatus,
  { label: string; bg: string; color: string }
> = {
  PENDING: { label: "Awaiting review", get bg() { return palette.amber[50]; }, get color() { return palette.amber[600]; } },
  APPROVED: { label: "Approved", get bg() { return palette.green[50]; }, get color() { return palette.green[600]; } },
  REJECTED: { label: "Rejected", get bg() { return palette.red[50]; }, get color() { return palette.red[600]; } },
};

export function formatSubmissionDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
