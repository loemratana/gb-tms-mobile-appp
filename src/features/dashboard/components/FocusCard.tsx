import { memo } from "react";
import { Pressable, Text, View } from "react-native";

import type { FocusAction, FocusItem, FocusReason } from "@/features/dashboard/utils/myDay";
import { useTaskSubmissions } from "@/features/tasks/hooks/useSubmissions";
import { formatShortDate } from "@/features/tasks/utils/task.utils";
import { Button } from "@/shared/ui/Button";
import { Icon } from "@/shared/ui/Icon";
import type { IconName } from "@/shared/ui/iconMap";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { componentRadius, getAndroidRipple, toneColors, type Tone } from "@/shared/ui/theme";

const REASON_STYLE: Record<FocusReason, { tone: Tone; icon: IconName }> = {
  overdue: { tone: "error", icon: "alert-circle" },
  rework: { tone: "warning", icon: "arrow-undo" },
  dueToday: { tone: "info", icon: "time" },
  dueTomorrow: { tone: "violet", icon: "calendar-outline" },
  inProgress: { tone: "success", icon: "hourglass-outline" },
  blocked: { tone: "neutral", icon: "lock-closed-outline" },
};

const ACTION_BUTTON: Record<FocusAction, { label: string; icon: IconName }> = {
  start: { label: "Accept & start", icon: "play-circle-outline" },
  submit: { label: "Submit work", icon: "cloud-upload-outline" },
  resubmit: { label: "Resubmit", icon: "send" },
  open: { label: "Open task", icon: "chevron-forward" },
};

function reasonLabel(item: FocusItem): string {
  const notStarted = item.task.status === "TODO" ? " · not started" : "";
  switch (item.reason) {
    case "overdue":
      return item.daysOverdue > 0 ? `Overdue · ${item.daysOverdue} ${item.daysOverdue === 1 ? "day" : "days"}` : "Overdue";
    case "rework":
      return "Needs rework";
    case "dueToday":
      return `Due today${notStarted}`;
    case "dueTomorrow":
      return "Due tomorrow · not started";
    case "inProgress":
      return "In progress";
    case "blocked":
      return "Blocked";
  }
}

function dueLine(item: FocusItem): string | null {
  const due = item.task.dueDate;
  if (!due || item.reason === "dueToday" || item.reason === "dueTomorrow") return null;
  return item.reason === "overdue" ? `Was due ${formatShortDate(due)}` : `Due ${formatShortDate(due)}`;
}

/** The reviewer's note on the latest rejected submission, e.g. "Add Q4 numbers" – Sokha. */
function ReworkNote({ taskId }: { taskId: string }) {
  const { data: submissions } = useTaskSubmissions(taskId);
  const rejected = (submissions ?? [])
    .filter((submission) => submission.status === "REJECTED")
    .sort((a, b) => b.round - a.round)[0];
  if (!rejected?.reviewComment) return null;

  return (
    <Text className="mt-1.5 text-body-sm italic text-fg-sub" numberOfLines={2}>
      “{rejected.reviewComment}”{rejected.reviewedByName ? ` – ${rejected.reviewedByName}` : ""}
    </Text>
  );
}

type FocusCardProps = {
  item: FocusItem;
  isStarting?: boolean;
  onOpen: (taskId: string) => void;
  onAction: (item: FocusItem) => void;
};

/** One "My day" task: why it matters now, how far along it is, and the next step as a button. */
export const FocusCard = memo(function FocusCard({ item, isStarting = false, onOpen, onAction }: FocusCardProps) {
  const { task } = item;
  const style = REASON_STYLE[item.reason];
  const tone = toneColors[style.tone];
  const button = ACTION_BUTTON[item.action];
  const progress = task.progress ?? 0;
  const due = dueLine(item);

  return (
    <Pressable
      onPress={() => onOpen(task.id)}
      android_ripple={getAndroidRipple()}
      accessibilityRole="button"
      accessibilityLabel={`${reasonLabel(item)}. ${task.title}. Open task`}
      className="overflow-hidden bg-surface active:opacity-90"
      style={{ borderRadius: componentRadius.card, borderLeftWidth: 4, borderLeftColor: tone.color }}
    >
      <View className="gap-2 p-4">
        <View className="flex-row items-center gap-1.5 self-start rounded-full px-2 py-0.5" style={{ backgroundColor: tone.subtle }}>
          <Icon name={style.icon} size={12} color={tone.color} />
          <Text className="text-micro font-bold uppercase tracking-wide" style={{ color: tone.fg }}>
            {reasonLabel(item)}
          </Text>
        </View>

        <View>
          <Text className="text-headline font-semibold text-fg" numberOfLines={2}>
            {task.title}
          </Text>
          {item.reason === "rework" || task.status === "REJECTED" ? <ReworkNote taskId={task.id} /> : null}
        </View>

        {progress > 0 ? (
          <ProgressBar value={progress} tone={style.tone} height={6} showValue accessibilityLabel={`${task.title} progress`} />
        ) : null}

        <View className="mt-1 flex-row items-center justify-between gap-3">
          <Text className={`flex-1 text-caption ${item.reason === "overdue" ? "font-semibold text-error" : "text-fg-soft"}`} numberOfLines={1}>
            {due ?? ""}
          </Text>
          <Button
            label={button.label}
            icon={button.icon}
            size="sm"
            variant={item.action === "open" ? "outline" : "primary"}
            isFullWidth={false}
            isLoading={isStarting}
            onPress={() => onAction(item)}
          />
        </View>
      </View>
    </Pressable>
  );
});
