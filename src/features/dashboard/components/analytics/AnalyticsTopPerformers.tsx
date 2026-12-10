import { Fragment } from "react";
import { Pressable, Text, View } from "react-native";

import type { TopPerformer } from "@/features/dashboard/utils/topPerformers";
import { medalForRank } from "@/features/team/utils/medals";
import { Avatar } from "@/features/users/components/Avatar";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { colors, palette } from "@/shared/ui/theme";

import { ChartSection } from "./ChartSection";

type AnalyticsTopPerformersProps = {
  performers: TopPerformer[];
  onPressMember?: (memberId: string) => void;
  /** Opens the full ranking (the Team screen). */
  onPressSeeAll?: () => void;
};

/** The top three side by side: a medal-coloured rank badge on the photo, name, completion and a bar. */
export function AnalyticsTopPerformers({ performers, onPressMember, onPressSeeAll }: AnalyticsTopPerformersProps) {
  if (performers.length === 0) return null;
  const podium = performers.slice(0, 3);

  return (
    <ChartSection title="Top performers" icon="trophy-outline" onPressSeeAll={onPressSeeAll}>
      <View className="flex-row">
        {podium.map((member, index) => {
          const medal = medalForRank(member.rank);
          return (
            <Fragment key={member.id}>
              {index > 0 ? <View className="mx-2 w-px bg-line-soft" /> : null}
              <Pressable
                onPress={onPressMember ? () => onPressMember(member.id) : undefined}
                disabled={!onPressMember}
                accessibilityRole={onPressMember ? "button" : undefined}
                accessibilityLabel={`Rank ${member.rank}, ${member.name}, ${member.score}% completion`}
                className="min-w-0 flex-1 items-center active:opacity-70"
              >
                <View>
                  <Avatar name={member.name} imageUrl={member.avatarUrl} size={48} />
                  <View
                    className="absolute -left-1 -top-1 h-5 w-5 items-center justify-center rounded-full border-2 border-surface"
                    style={{ backgroundColor: medal?.badge ?? colors.textSubtle }}
                  >
                    <Text className="text-micro font-bold" style={{ color: palette.white }}>
                      {member.rank}
                    </Text>
                  </View>
                </View>
                <Text className="mt-2 text-caption font-medium text-fg" numberOfLines={1}>
                  {member.name.split(" ")[0]}
                </Text>
                <Text className="text-body font-bold text-fg">{member.score}%</Text>
                <View className="mt-1.5 w-full px-1">
                  <ProgressBar value={member.score} tone="success" height={4} accessibilityLabel="Completion" />
                </View>
              </Pressable>
            </Fragment>
          );
        })}
      </View>
    </ChartSection>
  );
}
