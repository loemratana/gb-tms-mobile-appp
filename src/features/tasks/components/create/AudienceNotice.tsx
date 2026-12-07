import { Text, View } from "react-native";

import type { AudienceSummary } from "@/features/tasks/utils/taskAudience";
import { Icon } from "@/shared/ui/Icon";
import { colors } from "@/shared/ui/theme";

/** Who a department / position choice reaches, so the admin knows before creating. */
export function AudienceNotice({ summary }: { summary: AudienceSummary }) {
  const { text, isWarning } = summary;
  return (
    <View
      className={`mt-3 flex-row items-start gap-2 rounded-xl px-3.5 py-3 ${isWarning ? "bg-error-subtle" : "bg-brand-subtle"}`}
    >
      <Icon
        name={isWarning ? "alert-circle-outline" : "people-outline"}
        size={18}
        color={isWarning ? colors.danger : colors.brand}
        style={{ marginTop: 1 }}
      />
      <Text className={`flex-1 text-label ${isWarning ? "text-error" : "text-brand-strong"}`}>
        {text}
      </Text>
    </View>
  );
}
