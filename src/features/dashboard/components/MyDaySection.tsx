import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Text, View } from "react-native";

import { getSubmitWorkPath, getTaskDetailPath } from "@/features/auth/utils/navigation";
import { FocusCard } from "@/features/dashboard/components/FocusCard";
import { useMyDay } from "@/features/dashboard/hooks/useMyDay";
import { summarizeMyDay, type FocusItem } from "@/features/dashboard/utils/myDay";
import { useChangeAnyTaskStatus } from "@/features/tasks/hooks/useTaskMutations";
import { getApiErrorMessage } from "@/shared/api";
import { toast } from "@/shared/stores/toastStore";
import { Icon } from "@/shared/ui/Icon";
import { SkeletonBlock } from "@/shared/ui/Skeleton";
import { colors, componentRadius } from "@/shared/ui/theme";

type MyDaySectionProps = {
  userId: string | undefined;
};

/**
 * "My day": the few tasks to work on now, each with why it matters and the next step as a button,
 * so the home screen says what to do instead of only listing work.
 */
export function MyDaySection({ userId }: MyDaySectionProps) {
  const router = useRouter();
  const day = useMyDay(userId);
  const changeStatus = useChangeAnyTaskStatus();
  const [startingId, setStartingId] = useState<string | null>(null);

  const openTask = useCallback(
    (taskId: string) => {
      router.push(getTaskDetailPath(taskId));
    },
    [router],
  );

  const runAction = useCallback(
    async (item: FocusItem) => {
      switch (item.action) {
        case "submit":
        case "resubmit":
          router.push(getSubmitWorkPath(item.task.id));
          return;
        case "open":
          openTask(item.task.id);
          return;
        case "start":
          setStartingId(item.task.id);
          try {
            await changeStatus.mutateAsync({ id: item.task.id, status: "IN_PROGRESS" });
            toast.success("Task started", item.task.title);
            await day.refetch();
          } catch (error) {
            toast.error("Couldn't start task", getApiErrorMessage(error));
          } finally {
            setStartingId(null);
          }
      }
    },
    [changeStatus, day, openTask, router],
  );

  if (day.isLoading) {
    return (
      <View className="gap-3">
        <SkeletonBlock height={22} className="w-1/3" />
        <SkeletonBlock height={140} radius={componentRadius.card} className="w-full" />
      </View>
    );
  }
  // The dashboard already shows one error for the task list; don't repeat it here.
  if (day.isError) return null;

  return (
    <View>
      <View className="mb-3">
        <Text className="text-title font-bold text-fg" accessibilityRole="header">
          My day
        </Text>
        <Text className="mt-0.5 text-body-sm text-fg-soft">{summarizeMyDay(day)}</Text>
      </View>

      {day.items.length === 0 ? (
        <View className="items-center bg-surface px-4 py-6" style={{ borderRadius: componentRadius.card }}>
          <Icon name="sparkles" size={28} color={colors.brand} />
          <Text className="mt-2 text-body font-semibold text-fg">You&apos;re all caught up</Text>
          <Text className="mt-1 text-center text-caption text-fg-soft">
            Nothing is overdue or due today. New work will show up here.
          </Text>
        </View>
      ) : (
        <View className="gap-3">
          {day.items.map((item) => (
            <FocusCard
              key={item.task.id}
              item={item}
              isStarting={startingId === item.task.id}
              onOpen={openTask}
              onAction={(focus) => void runAction(focus)}
            />
          ))}
        </View>
      )}
    </View>
  );
}
