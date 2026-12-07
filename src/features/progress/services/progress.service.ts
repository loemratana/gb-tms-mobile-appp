import { api, type ApiEnvelope } from "@/shared/api";
import type { UserProgressResponse } from "@/features/progress/types/progress.types";

/** The signed-in person's on-time streak and weekly recap. */
export async function getMyProgress(): Promise<UserProgressResponse> {
  const { data } = await api.get<ApiEnvelope<UserProgressResponse>>("/users/me/progress");
  return data.data;
}
