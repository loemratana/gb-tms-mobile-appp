import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { Icon, type IconName } from "@/shared/ui/Icon";
import { colors, getAndroidRipple, pressFeedback } from "@/shared/ui/theme";

export type TaskFact = {
  key: string;
  icon: IconName;
  label: string;
  /** Right-hand value; a string or a custom node (badge, avatars…). */
  value: ReactNode;
  /** Small grey line under the label, e.g. "in 3 days". */
  hint?: string;
  /** Turns the value/hint red, e.g. an overdue due date. */
  isAlert?: boolean;
  /** Shows the value full width under the label instead of on the right (e.g. a progress bar). */
  isWide?: boolean;
  /** Makes the row tappable (e.g. change priority, reassign); shows a chevron. */
  onPress?: () => void;
  accessibilityLabel?: string;
};

/**
 * The task's key facts as a list of rows inside one white card: icon and label with a grey hint on
 * the left, the value on the right, and a chevron when the row can be changed.
 */
export function TaskFactsList({ facts }: { facts: TaskFact[] }) {
  return (
    <View>
      {facts.map((fact, index) => {
        const value =
          typeof fact.value === "string" ? (
            <Text
              className={`text-body-sm font-semibold ${fact.isAlert ? "text-error" : "text-fg"}`}
              numberOfLines={1}
            >
              {fact.value}
            </Text>
          ) : (
            fact.value
          );

        const body = (
          <View className="px-4 py-3">
            <View className="flex-row items-center gap-3">
              <View className="h-8 w-8 items-center justify-center rounded-lg bg-subtle">
                <Icon name={fact.icon} size={16} color={fact.isAlert ? colors.danger : colors.textMuted} />
              </View>
              <View className="min-w-0 flex-1">
                <Text className="text-body-sm font-medium text-fg" numberOfLines={1}>
                  {fact.label}
                </Text>
                {fact.hint ? (
                  <Text
                    className={`mt-0.5 text-label ${fact.isAlert ? "font-medium text-error" : "text-fg-soft"}`}
                    numberOfLines={1}
                  >
                    {fact.hint}
                  </Text>
                ) : null}
              </View>
              {fact.isWide ? null : <View className="max-w-[55%] flex-shrink items-end">{value}</View>}
              {fact.onPress ? <Icon name="chevron-forward" size={16} color={colors.textSubtle} /> : null}
            </View>
            {fact.isWide ? <View className="mt-2.5">{value}</View> : null}
          </View>
        );

        return (
          <View key={fact.key}>
            {/* Hairline between rows, starting after the icon like native grouped lists. */}
            {index > 0 ? <View className="ml-[60px] h-px bg-line-soft" /> : null}
            {fact.onPress ? (
              <Pressable
                onPress={fact.onPress}
                android_ripple={getAndroidRipple()}
                accessibilityRole="button"
                accessibilityLabel={fact.accessibilityLabel}
                className={pressFeedback.showsPressedHighlight ? "active:bg-field" : ""}
              >
                {body}
              </Pressable>
            ) : (
              <View accessible accessibilityLabel={fact.accessibilityLabel}>
                {body}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}
