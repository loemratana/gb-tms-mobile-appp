import { useMemo } from "react";

import { buildMyDay, type MyDay } from "@/features/dashboard/utils/myDay";
import { useTasks } from "@/features/tasks/hooks/useTasks";

/** Same query as My work and My Tasks, so all three share one cached request. */
const MY_TASKS_PAGE_SIZE = 200;

type MyDayState = MyDay & {
  isLoading: boolean;
  isError: boolean;
  refetch: () => Promise<unknown>;
};

/** Today's focus for the signed-in person, ranked from their own tasks (see `buildMyDay`). */
export function useMyDay(userId: string | undefined): MyDayState {
  const { data, isLoading, isError, refetch } = useTasks(
    { assigneeId: userId, size: MY_TASKS_PAGE_SIZE },
    Boolean(userId),
  );
  const day = useMemo(() => buildMyDay(data?.content ?? []), [data]);

  return { ...day, isLoading, isError, refetch };
}
