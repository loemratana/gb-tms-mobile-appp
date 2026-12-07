import { api, type ApiEnvelope } from "@/shared/api";
import type { Celebration, CelebrationWish, SendWishRequest } from "@/features/celebrations/types/celebration.types";

/** Birthdays today and this week's top 3 around the signed-in person, with wishes so far. */
export async function getTodayCelebrations(): Promise<Celebration[]> {
  const { data } = await api.get<ApiEnvelope<Celebration[]>>("/celebrations/today");
  return data.data;
}

export async function sendWish(request: SendWishRequest): Promise<CelebrationWish> {
  const { data } = await api.post<ApiEnvelope<CelebrationWish>>("/celebrations/wishes", request);
  return data.data;
}
