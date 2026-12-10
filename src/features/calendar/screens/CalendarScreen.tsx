import { useRouter } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInLeft,
  SlideInRight,
  SlideOutLeft,
  SlideOutRight,
} from "react-native-reanimated";

import { getMeetingDetailPath, getTaskDetailPath } from "@/features/auth/utils/navigation";
import { usePullToRefresh } from "@/shared/hooks/usePullToRefresh";
import { CalendarAgendaSkeleton } from "@/features/calendar/components/CalendarAgendaSkeleton";
import { CalendarFilterSheet } from "@/features/calendar/components/CalendarFilterSheet";
import { CalendarHeader } from "@/features/calendar/components/CalendarHeader";
import type { CalendarViewMode } from "@/features/calendar/components/CalendarHeader";
import { MonthCalendarView } from "@/features/calendar/components/MonthCalendarView";
import { WeekCalendarView } from "@/features/calendar/components/WeekCalendarView";
import {
  TaskOverviewBottomSheet,
  type TaskOverviewBottomSheetRef,
} from "@/features/calendar/components/TaskOverviewBottomSheet";
import { useCalendarMeetings } from "@/features/calendar/hooks/useCalendarMeetings";
import { useCalendarTasks } from "@/features/calendar/hooks/useCalendarTasks";
import { filterCalendarItems, type CalendarItemFilter } from "@/features/calendar/utils/calendarTasks";
import { addDays, getCalendarFetchRange, getWeekDays, startOfMonth, toDateKey } from "@/features/calendar/utils/calendarDates";
import { useTabBarInset } from "@/shared/ui/navigation/useTabBarInset";
import type { BookingResponse } from "@/features/meetings/types/meeting.types";
import type { TaskResponse } from "@/features/tasks/types/task.types";

/** -1 = went to an earlier month, 1 = a later month, 0 = jumped (today / switched mode) — sets the slide direction. */
type NavDirection = -1 | 0 | 1;

function RetryBanner({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Pressable
      onPress={onRetry}
      accessibilityRole="button"
      className="mb-3 flex-row items-center gap-2 rounded-xl bg-warning-subtle px-3 py-2.5"
    >
      <Text className="flex-1 text-caption text-warning-fg">{message}</Text>
    </Pressable>
  );
}

/** Shared calendar tab: your meetings and task due dates together, as a month grid or a week timeline. */
export default function CalendarScreen() {
  const router = useRouter();
  const tabBarInset = useTabBarInset();
  const overviewSheetRef = useRef<TaskOverviewBottomSheetRef>(null);

  const today = useMemo(() => new Date(), []);
  const [viewMode, setViewMode] = useState<CalendarViewMode>("month");
  const [selectedDate, setSelectedDate] = useState(today);
  const [monthDate, setMonthDate] = useState(() => startOfMonth(today));
  const [navDirection, setNavDirection] = useState<NavDirection>(0);
  const [itemFilter, setItemFilter] = useState<CalendarItemFilter>("all");
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);

  const { tasks, isLoading, isError, refetch } = useCalendarTasks();
  const fetchRange = getCalendarFetchRange(monthDate, selectedDate);
  const calendarMeetings = useCalendarMeetings(fetchRange.from, fetchRange.to);
  const pullToRefresh = usePullToRefresh(() => Promise.all([refetch(), calendarMeetings.refetch()]));
  const { meetings } = calendarMeetings;
  const visible = useMemo(() => filterCalendarItems(tasks, meetings, itemFilter), [tasks, meetings, itemFilter]);

  const goToday = () => {
    const now = new Date();
    setNavDirection(0);
    setSelectedDate(now);
    setMonthDate(startOfMonth(now));
  };

  const handleSelectDate = (date: Date) => {
    setNavDirection(0);
    setSelectedDate(date);
    setMonthDate(startOfMonth(date));
  };

  const handleViewModeChange = (mode: CalendarViewMode) => {
    setNavDirection(0);
    setViewMode(mode);
    // The week view follows the selected day, so line the title month up with it.
    setMonthDate(startOfMonth(selectedDate));
  };

  const handleMonthGridChange = (date: Date) => {
    setNavDirection(date > monthDate ? 1 : -1);
    setMonthDate(date);
  };

  const handleMonthStep = (step: -1 | 1) => {
    const next = new Date(monthDate.getFullYear(), monthDate.getMonth() + step, 1);
    setNavDirection(step);
    setMonthDate(next);
  };

  const handleWeekStep = (step: -1 | 1) => {
    const next = addDays(selectedDate, step * 7);
    setNavDirection(step);
    setSelectedDate(next);
    setMonthDate(startOfMonth(next));
  };

  const handleStep = (step: -1 | 1) => (viewMode === "timeline" ? handleWeekStep(step) : handleMonthStep(step));

  const handleTaskPress = (task: TaskResponse) => {
    overviewSheetRef.current?.present(task);
  };

  const handleMeetingPress = (meeting: BookingResponse) => {
    router.push(getMeetingDetailPath(meeting.id));
  };

  const handleViewFullDetails = (task: TaskResponse) => {
    router.push(getTaskDetailPath(task.id));
  };

  const title = monthDate.toLocaleDateString("en-US", { month: "long" });
  const year = monthDate.getFullYear() === new Date().getFullYear() ? "" : String(monthDate.getFullYear());

  const contentKey =
    viewMode === "timeline" ? `timeline-${toDateKey(getWeekDays(selectedDate)[0])}` : `month-${toDateKey(monthDate)}`;
  const entering =
    navDirection === 1
      ? SlideInRight.duration(220)
      : navDirection === -1
        ? SlideInLeft.duration(220)
        : FadeIn.duration(160);
  const exiting =
    navDirection === 1
      ? SlideOutLeft.duration(220)
      : navDirection === -1
        ? SlideOutRight.duration(220)
        : FadeOut.duration(160);

  return (
    <View className="flex-1 bg-screen">
      <CalendarHeader
        viewMode={viewMode}
        title={title}
        year={year}
        hasActiveFilter={itemFilter !== "all"}
        onOpenOptions={() => setIsOptionsOpen(true)}
        onViewModeChange={handleViewModeChange}
        onToday={goToday}
        stepUnit={viewMode === "timeline" ? "week" : "month"}
        onPrevious={() => handleStep(-1)}
        onNext={() => handleStep(1)}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: tabBarInset + 16,
        }}
        refreshControl={<RefreshControl refreshing={pullToRefresh.isRefreshing} onRefresh={pullToRefresh.onRefresh} />}
      >
        {isLoading ? (
          <CalendarAgendaSkeleton />
        ) : (
          <Animated.View key={contentKey} entering={entering} exiting={exiting}>
            {/* One failed source shouldn't hide the other: each gets a retry banner above what did load. */}
            {isError ? <RetryBanner message="Couldn't load tasks. Tap to retry." onRetry={refetch} /> : null}
            {calendarMeetings.isError ? (
              <RetryBanner message="Couldn't load meetings. Tap to retry." onRetry={calendarMeetings.refetch} />
            ) : null}

            {viewMode === "timeline" ? (
              <WeekCalendarView
                selectedDate={selectedDate}
                tasks={visible.tasks}
                meetings={visible.meetings}
                onSelectDate={handleSelectDate}
                onWeekStep={handleWeekStep}
                onTaskPress={handleTaskPress}
                onMeetingPress={handleMeetingPress}
              />
            ) : null}

            {viewMode === "month" ? (
              <MonthCalendarView
                monthDate={monthDate}
                selectedDate={selectedDate}
                tasks={visible.tasks}
                meetings={visible.meetings}
                onSelectDate={handleSelectDate}
                onMonthChange={handleMonthGridChange}
                onTaskPress={handleTaskPress}
                onMeetingPress={handleMeetingPress}
              />
            ) : null}
          </Animated.View>
        )}
      </ScrollView>

      <CalendarFilterSheet
        visible={isOptionsOpen}
        value={itemFilter}
        onChange={setItemFilter}
        onClose={() => setIsOptionsOpen(false)}
      />

      <TaskOverviewBottomSheet ref={overviewSheetRef} onViewFullDetails={handleViewFullDetails} />
    </View>
  );
}
