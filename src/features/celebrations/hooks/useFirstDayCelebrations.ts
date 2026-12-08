import { useEffect, useMemo, useState } from "react";

import type { Celebration } from "@/features/celebrations/types/celebration.types";
import {
  localDateKey,
  onFirstDay,
  recordFirstSeen,
  type FirstSeenDays,
} from "@/features/celebrations/utils/celebration.utils";
import { getItem, setItem } from "@/shared/storage/appStorage";

const storageKey = (userId: string) => `celebrations:firstSeen:${userId}`;

type FirstDayCelebrations = {
  /** Only the celebrations that first appeared today. */
  celebrations: Celebration[];
  /** False until storage is read, so nothing flashes on launch. */
  isReady: boolean;
};

/**
 * Today's celebrations minus those that first appeared on an earlier day, remembered per person on
 * this phone. Used by the header buttons and the popup so each shows up on one day, then is gone.
 */
export function useFirstDayCelebrations(userId: string | undefined, list: Celebration[] | undefined): FirstDayCelebrations {
  const [days, setDays] = useState<FirstSeenDays | null>(null);
  const today = localDateKey();

  useEffect(() => {
    if (!userId) return;
    let isActive = true;
    void getItem(storageKey(userId)).then((value) => {
      if (!isActive) return;
      try {
        setDays(value ? (JSON.parse(value) as FirstSeenDays) : {});
      } catch {
        setDays({});
      }
    });
    return () => {
      isActive = false;
    };
  }, [userId]);

  // Today's view of the record: what was stored, plus today's date for anything new.
  const merged = useMemo(() => (days && list ? recordFirstSeen(days, list, today) : null), [days, list, today]);

  // Save it when it changed; only once the list has really loaded.
  useEffect(() => {
    if (!userId || !merged || merged === days) return;
    void setItem(storageKey(userId), JSON.stringify(merged));
  }, [days, merged, userId]);

  const celebrations = useMemo(() => (merged && list ? onFirstDay(list, merged, today) : []), [merged, list, today]);
  return { celebrations, isReady: days !== null };
}
