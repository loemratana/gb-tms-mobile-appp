import { View } from "react-native";

import { HOUR_HEIGHT } from "@/features/meetings/utils/meetingTime";
import { SkeletonText } from "@/shared/ui/Skeleton";

/** Same gutter as MeetingTimeline's hour labels. */
const HOUR_LABEL_WIDTH = 52;
const HOUR_COUNT = 4;
/** Placeholder meetings: which hour they start in and how many hours they last. */
const PLACEHOLDER_MEETINGS = [
  { startHour: 0, hours: 1 },
  { startHour: 2, hours: 1.5 },
] as const;

/** One placeholder shaped like MeetingCard: accent bar, title, room, time. */
function MeetingCardSkeleton() {
  return (
    <View className="h-full rounded-2xl bg-surface">
      <View className="h-full flex-row overflow-hidden rounded-2xl">
        <View className="w-1 bg-subtle" />
        <View className="min-w-0 flex-1 px-3 py-2">
          <SkeletonText className="text-body-sm font-semibold" width="60%" />
          <View className="mt-1 gap-0.5">
            <SkeletonText className="text-label" width="45%" />
            <SkeletonText className="text-label" width="35%" />
          </View>
        </View>
      </View>
    </View>
  );
}

/** Loading state with MeetingTimeline's grid: hour rows, dashed lines, and meeting cards on the track. */
export function MeetingTimelineSkeleton() {
  return (
    <View style={{ height: (HOUR_COUNT - 1) * HOUR_HEIGHT + 16 }} className="pt-2" accessibilityLabel="Loading meetings">
      {Array.from({ length: HOUR_COUNT }).map((_, index) => (
        <View
          key={index}
          className="absolute left-0 right-0 flex-row items-center"
          style={{ top: index * HOUR_HEIGHT }}
        >
          <View style={{ width: HOUR_LABEL_WIDTH }}>
            <SkeletonText className="text-label" width={34} />
          </View>
          <View className="h-px flex-1 border-t border-dashed border-line" />
        </View>
      ))}

      {PLACEHOLDER_MEETINGS.map((meeting) => (
        <View
          key={meeting.startHour}
          className="absolute right-0"
          style={{
            left: HOUR_LABEL_WIDTH,
            top: meeting.startHour * HOUR_HEIGHT + 10,
            height: meeting.hours * HOUR_HEIGHT - 4,
          }}
        >
          <MeetingCardSkeleton />
        </View>
      ))}
    </View>
  );
}
