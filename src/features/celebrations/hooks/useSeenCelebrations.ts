import { useCallback, useEffect, useState } from "react";

import { getItem, setItem } from "@/shared/storage/appStorage";

function todayKey(userId: string): string {
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return `celebrations:seen:${userId}:${date}`;
}

/**
 * Celebrations already shown today on this phone, so the popup appears once a day per celebration.
 * `isReady` stays false until storage is read, so the popup never flashes on launch.
 */
export function useSeenCelebrations(userId: string | undefined) {
  const [seen, setSeen] = useState<string[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let isActive = true;
    void getItem(todayKey(userId)).then((value) => {
      if (!isActive) return;
      try {
        setSeen(value ? (JSON.parse(value) as string[]) : []);
      } catch {
        setSeen([]);
      }
      setIsReady(true);
    });
    return () => {
      isActive = false;
    };
  }, [userId]);

  const markSeen = useCallback(
    (ids: string[]) => {
      if (!userId) return;
      setSeen((current) => {
        const next = Array.from(new Set([...current, ...ids]));
        void setItem(todayKey(userId), JSON.stringify(next));
        return next;
      });
    },
    [userId],
  );

  return { seen, isReady, markSeen };
}
