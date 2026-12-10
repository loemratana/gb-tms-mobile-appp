import { Pressable, Text, View } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import type { BookingResponse } from "@/features/meetings/types/meeting.types";
import { getMeetingPlace } from "@/features/meetings/utils/meetingLocation";
import { colors, getAndroidRipple, pressFeedback } from "@/shared/ui/theme";

type CalendarMeetingRowProps = {
  meeting: BookingResponse;
  onPress?: (meeting: BookingResponse) => void;
  /** Off on the day timeline, which already shows the start time beside the row. */
  showsTime?: boolean;
};

/** A meeting as a checklist-style row: clock in the circle's place, title over the place, start and end time on the right. */
export function CalendarMeetingRow({
  meeting,
  onPress,
  showsTime = true,
}: CalendarMeetingRowProps) {
  const place = getMeetingPlace(meeting);
  const isNow = meeting.timeStatus === "IN_PROGRESS";
  const isDone = meeting.timeStatus === "COMPLETED";
  const startTime = meeting.startTime.slice(0, 5);
  const endTime = meeting.endTime.slice(0, 5);

  return (
    <Pressable
      onPress={() => onPress?.(meeting)}
      android_ripple={getAndroidRipple()}
      accessibilityRole="button"
      accessibilityLabel={`Meeting: ${meeting.title}, ${startTime} to ${endTime}, ${place.label}${isNow ? ", happening now" : ""}`}
      className={`flex-row items-center gap-3 px-4 py-3 ${pressFeedback.showsPressedHighlight ? "active:bg-field" : ""}`}
      style={{ opacity: isDone ? 0.55 : 1 }}
    >
      {/* Surface fill so the day timeline's line passes behind the icon, not through it. */}
      <View className="h-[22px] w-[22px] items-center justify-center rounded-full bg-surface">
        <Icon name="time-outline" size={20} color={colors.brand} />
      </View>

      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-1.5">
          <Text
            className="min-w-0 shrink text-body-sm font-medium text-fg"
            numberOfLines={1}
          >
            {meeting.title}
          </Text>
          {isNow ? (
            <View className="rounded bg-brand-subtle px-1.5 py-px">
              <Text className="text-micro font-bold text-brand-strong">
                NOW
              </Text>
            </View>
          ) : null}
        </View>
        <Text className="mt-0.5 text-label text-fg-soft" numberOfLines={1}>
          {showsTime ? place.label : `${place.label} · until ${endTime}`}
        </Text>
      </View>

      {showsTime ? (
        <View className="items-end">
          <Text className="text-caption font-semibold text-fg">
            {startTime}
          </Text>
          <Text className="text-label text-fg-faint">{endTime}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}
