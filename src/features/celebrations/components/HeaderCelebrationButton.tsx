import { View } from "react-native";

import { useAuthStore } from "@/features/auth/stores/authStore";
import { useTodayCelebrations } from "@/features/celebrations/hooks/useCelebrations";
import { useCelebrationStore } from "@/features/celebrations/stores/celebrationStore";
import { IconButton } from "@/shared/ui/IconButton";

/**
 * Gift button in the home header, shown only on days with something to celebrate; the dot means
 * someone is still waiting for your wish. Reopens the celebration popup.
 */
export function HeaderCelebrationButton() {
  const userId = useAuthStore((state) => state.user?.id);
  const open = useCelebrationStore((state) => state.open);
  const { data } = useTodayCelebrations(Boolean(userId));
  const list = data ?? [];
  if (list.length === 0) return null;

  const waiting = list.filter((item) => !item.mine && !item.myWish).length;
  return (
    <IconButton
      icon="gift-outline"
      accessibilityLabel={waiting > 0 ? `Celebrations today, ${waiting} waiting for your wish` : "Celebrations today"}
      onPress={open}
      badge={
        waiting > 0 ? <View className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-subtle bg-warning" /> : undefined
      }
    />
  );
}
