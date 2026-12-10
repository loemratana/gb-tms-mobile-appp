import { Text, View } from "react-native";

type CalendarDayHeadingProps = {
  date: Date;
  isToday: boolean;
};

/** A short "Mon, Dec 8" with a Today tag, above that day's list. */
export function CalendarDayHeading({ date, isToday }: CalendarDayHeadingProps) {
  const label = date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  return (
    <View className="mb-2 flex-row items-center gap-2 px-1">
      <Text className="min-w-0 shrink text-body font-semibold text-fg" accessibilityRole="header" numberOfLines={1}>
        {label}
      </Text>
      {isToday ? (
        <View className="rounded-md bg-brand-subtle px-1.5 py-0.5">
          <Text className="text-micro font-semibold text-brand-strong">Today</Text>
        </View>
      ) : null}
    </View>
  );
}
