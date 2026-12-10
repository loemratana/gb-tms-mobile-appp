import { Text, View } from "react-native";

import { Avatar } from "@/features/users/components/Avatar";
import { formatSubmissionDateTime } from "@/features/tasks/utils/submissionStatus";
import { Icon } from "@/shared/ui/Icon";
import { colors } from "@/shared/ui/theme";

import type { ApprovalStep, ApprovalStepPerson, ApprovalStepState } from "@/features/tasks/utils/submissionFlow";

const NODE_SIZE = 24;
const AVATAR_SIZE = 24;
const AVATAR_OVERLAP = 6;

function stateColor(state: ApprovalStepState): string {
  switch (state) {
    case "done":
      return colors.success;
    case "current":
      return colors.warning;
    case "rejected":
      return colors.danger;
    case "upcoming":
      return colors.border;
  }
}

/** The round marker on the line: filled with a tick/cross when reached, a clock ring while waiting. */
function StepNode({ state }: { state: ApprovalStepState }) {
  const color = stateColor(state);
  const isFilled = state === "done" || state === "rejected";

  return (
    <View
      className="items-center justify-center rounded-full"
      style={{
        width: NODE_SIZE,
        height: NODE_SIZE,
        backgroundColor: isFilled ? color : colors.surface,
        borderWidth: isFilled ? 0 : 2,
        borderColor: color,
      }}
    >
      {state === "done" ? <Icon name="checkmark" size={14} color={colors.textInverse} /> : null}
      {state === "rejected" ? <Icon name="close" size={14} color={colors.textInverse} /> : null}
      {state === "current" ? <Icon name="time-outline" size={13} color={color} /> : null}
    </View>
  );
}

/** One avatar with the name, or an overlapping stack with the names after it. */
function StepPeople({ people }: { people: ApprovalStepPerson[] }) {
  const names = people.map((person) => person.name).join(", ");

  return (
    <View className="mt-1.5 flex-row items-center" accessible accessibilityLabel={names}>
      <View className="flex-row">
        {people.slice(0, 4).map((person, index) => (
          <View
            key={person.id ?? person.name}
            className="rounded-full"
            style={{
              marginLeft: index === 0 ? 0 : -AVATAR_OVERLAP,
              borderWidth: people.length > 1 ? 2 : 0,
              borderColor: colors.surface,
            }}
          >
            <Avatar name={person.name} imageUrl={person.avatarUrl} size={AVATAR_SIZE} />
          </View>
        ))}
      </View>
      <Text className="ml-2 min-w-0 flex-1 text-label font-medium text-fg-sub" numberOfLines={1}>
        {names}
      </Text>
    </View>
  );
}

type SubmissionApprovalFlowProps = {
  steps: ApprovalStep[];
};

/**
 * The approval path of a submission as a vertical line: Submitted → Waiting for approval / Approved /
 * Changes requested → Completed. The line is coloured up to the step the submission has reached.
 */
export function SubmissionApprovalFlow({ steps }: SubmissionApprovalFlowProps) {
  return (
    <View accessibilityRole="list">
      {steps.map((step, index) => {
        const next = steps[index + 1];
        const isLast = !next;
        const isUpcoming = step.state === "upcoming";

        return (
          <View key={step.key} className="flex-row" accessibilityRole="text">
            <View className="items-center" style={{ width: NODE_SIZE }}>
              <StepNode state={step.state} />
              {next ? (
                <View
                  className="my-1 flex-1 rounded-full"
                  style={{ width: 2, minHeight: 12, backgroundColor: stateColor(next.state) }}
                />
              ) : null}
            </View>

            <View className={`min-w-0 flex-1 pl-3 ${isLast ? "" : "pb-4"}`}>
              <View className="flex-row items-center gap-2" style={{ minHeight: NODE_SIZE }}>
                <Text
                  className={`min-w-0 flex-1 text-body-sm font-semibold ${isUpcoming ? "text-fg-faint" : "text-fg"}`}
                  style={step.state === "rejected" ? { color: colors.danger } : undefined}
                  numberOfLines={1}
                >
                  {step.title}
                </Text>
                {step.at ? <Text className="text-micro text-fg-faint">{formatSubmissionDateTime(step.at)}</Text> : null}
              </View>
              {step.detail ? (
                <Text className="text-label text-fg-soft" numberOfLines={2}>
                  {step.detail}
                </Text>
              ) : null}
              {step.people.length > 0 ? <StepPeople people={step.people} /> : null}
              {step.comment ? (
                <View className="mt-2 rounded-xl bg-field px-3 py-2">
                  <Text className="text-caption text-fg-sub">{step.comment}</Text>
                </View>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
