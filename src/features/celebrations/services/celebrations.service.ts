import { api, type ApiEnvelope } from "@/shared/api";
import type { Celebration, CelebrationWish, ReceivedWish, SendWishRequest } from "@/features/celebrations/types/celebration.types";
import type { PageResponse } from "@/features/tasks/types/task.types";

/** Birthdays today and this week's top 3 around the signed-in person, with wishes so far. */
export async function getTodayCelebrations(): Promise<Celebration[]> {
  const { data } = await api.get<ApiEnvelope<Celebration[]>>("/celebrations/today");
  return data.data;
}

export async function sendWish(request: SendWishRequest): Promise<CelebrationWish> {
  const { data } = await api.post<ApiEnvelope<CelebrationWish>>("/celebrations/wishes", request);
  return data.data;
}

/** Every wish sent to the signed-in person, newest first, also for celebrations that are over. */
export async function getReceivedWishes(page: number, size = 20): Promise<PageResponse<ReceivedWish>> {
  const { data } = await api.get<ApiEnvelope<PageResponse<ReceivedWish>>>("/celebrations/wishes/received", {
    params: { page, size },
  });
  return data.data;
}
