import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";

import { toDateKey, parseDateKey } from "@/features/calendar/utils/calendarDates";
import {
  getMeetingDetailPath,
  getMeetingFormPath,
  getRoomManagementPath,
} from "@/features/auth/utils/navigation";
import { canBookRooms, canManageRooms } from "@/features/auth/utils/permissions";
import type { MeetingsView } from "@/features/meetings/components/schedule/MeetingsHeader";
import { useMeetingSchedule } from "@/features/meetings/hooks/useMeetingSchedule";
import type { RoomCardSchedule } from "@/features/meetings/components/rooms/RoomCard";
import { useRooms, useRoomsDaySchedule } from "@/features/meetings/hooks/useMeetings";
import type { BookingResponse, RoomResponse } from "@/features/meetings/types/meeting.types";
import { isPastDay } from "@/features/meetings/utils/meetingTime";
import { useTaskSchedulePicker } from "@/features/tasks/hooks/useTaskSchedulePicker";
import { useCurrentUser } from "@/features/users/hooks/useUsers";

/** Everything the Meetings tab needs: schedule, rooms, the date picker and navigation. */
export function useMeetingsScreen() {
  const router = useRouter();
  const { data: currentUser } = useCurrentUser();
  const canBook = canBookRooms(currentUser);
  const canManage = canManageRooms(currentUser);

  const [view, setView] = useState<MeetingsView>("schedule");
  const schedule = useMeetingSchedule();
  const rooms = useRooms();
  // The Rooms view shows each room's bookings on the day picked in the week strip.
  const roomSchedule = useRoomsDaySchedule(schedule.dateKey);
  const roomSchedules = new Map<string, RoomCardSchedule>();
  const now = schedule.isToday ? new Date() : null;
  const calendar = roomSchedule.data;
  for (const row of calendar?.rooms ?? []) {
    const day = row.days[0];
    if (!calendar || !day) continue;
    roomSchedules.set(row.room.id, { day, workdayStart: calendar.workdayStart, workdayEnd: calendar.workdayEnd, now });
  }

  const handlePickDate = useCallback(
    (_target: string, value: string) => schedule.selectDate(parseDateKey(value)),
    [schedule],
  );
  const { openPicker, overlayProps } = useTaskSchedulePicker(
    { startDate: schedule.dateKey },
    handlePickDate,
  );

  const openMeeting = (meeting: BookingResponse) => {
    router.push(getMeetingDetailPath(meeting.id));
  };

  /** New meeting on the selected day (today when a past day is selected). */
  const createMeeting = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const date = isPastDay(schedule.selectedDate) ? toDateKey(new Date()) : schedule.dateKey;
    router.push(getMeetingFormPath({ date }));
  };

  const bookRoom = (room: RoomResponse) => {
    const date = isPastDay(schedule.selectedDate) ? toDateKey(new Date()) : schedule.dateKey;
    router.push(getMeetingFormPath({ roomId: room.id, date }));
  };

  return {
    view,
    setView,
    schedule,
    rooms,
    roomSchedules,
    isRefreshingRooms: (rooms.isRefetching && !rooms.isLoading) || (roomSchedule.isRefetching && !roomSchedule.isLoading),
    refetchRooms: () => {
      void rooms.refetch();
      void roomSchedule.refetch();
    },
    canBook,
    openDatePicker: () => openPicker("startDate"),
    datePickerOverlay: overlayProps,
    openMeeting,
    createMeeting,
    bookRoom: canBook ? bookRoom : undefined,
    manageRooms: canManage ? () => router.push(getRoomManagementPath()) : undefined,
  };
}
