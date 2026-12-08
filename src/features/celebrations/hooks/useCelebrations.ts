import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getReceivedWishes, getTodayCelebrations, sendWish } from "@/features/celebrations/services/celebrations.service";
import type { Celebration, SendWishRequest } from "@/features/celebrations/types/celebration.types";

export const celebrationKeys = {
  /** Invalidate this to refresh everything celebrations show (e.g. when a wish arrives). */
  all: ["celebrations"] as const,
  today: ["celebrations", "today"] as const,
  received: ["celebrations", "received"] as const,
};

export function useTodayCelebrations(enabled = true) {
  return useQuery({
    queryKey: celebrationKeys.today,
    queryFn: getTodayCelebrations,
    enabled,
    // Short, so a birthday an admin just set shows up the next time the app comes to the front.
    staleTime: 60_000,
  });
}

/** Sends a wish and shows it right away on the card (the list is refetched after). */
export function useSendWish() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: SendWishRequest) => sendWish(request),
    onSuccess: (wish, request) => {
      queryClient.setQueryData<Celebration[]>(celebrationKeys.today, (list) =>
        list?.map((item) =>
          item.occasionKey === request.occasionKey && item.person.id === request.recipientId
            ? { ...item, myWish: wish, wishCount: item.wishCount + 1, wishes: [wish, ...item.wishes] }
            : item,
        ),
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: celebrationKeys.today }),
  });
}

/** Wishes you received, newest first, a page at a time. */
export function useReceivedWishes() {
  return useInfiniteQuery({
    queryKey: celebrationKeys.received,
    queryFn: ({ pageParam }) => getReceivedWishes(pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.last ? undefined : lastPage.page + 1),
  });
}
