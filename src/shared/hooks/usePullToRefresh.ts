import { useCallback, useState } from "react";

type PullToRefresh = {
  isRefreshing: boolean;
  onRefresh: () => void;
};

/**
 * State for a pull-to-refresh control: shows the spinner until `refresh` settles, then hides it
 * whether it worked or not (failures surface through the screen's own error state).
 */
export function usePullToRefresh(refresh: (() => Promise<unknown> | unknown) | undefined): PullToRefresh {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    if (!refresh) return;
    setIsRefreshing(true);
    void Promise.resolve()
      .then(refresh)
      .catch(() => undefined)
      .finally(() => setIsRefreshing(false));
  }, [refresh]);

  return { isRefreshing, onRefresh };
}
