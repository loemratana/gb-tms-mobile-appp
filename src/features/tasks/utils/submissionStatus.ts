import type { SubmissionStatus } from "@/features/tasks/types/submission.types";
import { toneColors } from "@/shared/ui/theme";

/** Badge label and colors for a submission's review status. */
export const SUBMISSION_STATUS_STYLE: Record<
  SubmissionStatus,
  { label: string; bg: string; color: string }
> = {
  PENDING: { label: "Awaiting review", get bg() { return toneColors.warning.subtle; }, get color() { return toneColors.warning.fg; } },
  APPROVED: { label: "Approved", get bg() { return toneColors.success.subtle; }, get color() { return toneColors.success.fg; } },
  REJECTED: { label: "Rejected", get bg() { return toneColors.error.subtle; }, get color() { return toneColors.error.fg; } },
};

export function formatSubmissionDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
