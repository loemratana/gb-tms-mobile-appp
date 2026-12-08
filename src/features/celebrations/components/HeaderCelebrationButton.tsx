import { View } from "react-native";

import { useAuthStore } from "@/features/auth/stores/authStore";
import { useTodayCelebrations } from "@/features/celebrations/hooks/useCelebrations";
import { useFirstDayCelebrations } from "@/features/celebrations/hooks/useFirstDayCelebrations";
import { useCelebrationStore, type CelebrationTarget } from "@/features/celebrations/stores/celebrationStore";
import type { Celebration, CelebrationOccasion } from "@/features/celebrations/types/celebration.types";
import { filterCelebrations } from "@/features/celebrations/utils/celebration.utils";
import { IconButton } from "@/shared/ui/IconButton";
import type { IconName } from "@/shared/ui/iconMap";

const OCCASION_BUTTON: Record<CelebrationOccasion, { icon: IconName; label: string }> = {
  BIRTHDAY: { icon: "gift-outline", label: "Birthdays today" },
  TOP_PERFORMER: { icon: "trophy-outline", label: "Top performers" },
};

function OccasionButton({ occasion, list, onOpen }: { occasion: CelebrationOccasion; list: Celebration[]; onOpen: (target: CelebrationTarget) => void }) {
  const items = filterCelebrations(list, occasion);
  if (items.length === 0) return null;

  const { icon, label } = OCCASION_BUTTON[occasion];
  const waiting = items.filter((item) => !item.mine && !item.myWish).length;
  return (
    <IconButton
      icon={icon}
      accessibilityLabel={waiting > 0 ? `${label}, ${waiting} waiting for your wish` : label}
      onPress={() => onOpen(occasion)}
      badge={
        waiting > 0 ? <View className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-subtle bg-warning" /> : undefined
      }
    />
  );
}

/**
 * Home header buttons, one per occasion and only on the day it first appears: a gift for birthdays,
 * a trophy for top performers. The next day the button is gone. Each reopens the popup on just that occasion; the dot means someone
 * there is still waiting for your wish.
 */
export function HeaderCelebrationButton() {
  const userId = useAuthStore((state) => state.user?.id);
  const open = useCelebrationStore((state) => state.open);
  const { data } = useTodayCelebrations(Boolean(userId));
  const { celebrations: list } = useFirstDayCelebrations(userId, data);
  if (list.length === 0) return null;

  return (
    <>
      <OccasionButton occasion="BIRTHDAY" list={list} onOpen={open} />
      <OccasionButton occasion="TOP_PERFORMER" list={list} onOpen={open} />
    </>
  );
}
