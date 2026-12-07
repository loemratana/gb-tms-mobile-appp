import { useQuery } from "@tanstack/react-query";

import { getMyProgress } from "@/features/progress/services/progress.service";

export const progressKeys = {
  mine: ["progress", "me"] as const,
};

export function useMyProgress(enabled = true) {
  return useQuery({
    queryKey: progressKeys.mine,
    queryFn: getMyProgress,
    enabled,
    staleTime: 60_000,
  });
}
