import { useMyMeetingsInRange } from "@/features/meetings/hooks/useMeetings";
import type { BookingResponse } from "@/features/meetings/types/meeting.types";
import { useRefetchOnFocus } from "@/shared/hooks/useRefetchOnFocus";

type CalendarMeetings = {
  meetings: BookingResponse[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => Promise<unknown>;
};

/** The current user's confirmed meetings between two `YYYY-MM-DD` dates (see `getCalendarFetchRange`). */
export function useCalendarMeetings(from: string, to: string): CalendarMeetings {
  const query = useMyMeetingsInRange(from, to);
  useRefetchOnFocus(query.refetch);

  return {
    meetings: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: () => query.refetch(),
  };
}
