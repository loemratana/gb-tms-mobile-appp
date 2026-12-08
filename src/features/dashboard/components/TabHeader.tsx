import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useHeaderUser } from "@/features/auth/utils/userProfile";
import {
  HeaderAnalyzeButton,
  HeaderNotificationButton,
  HeaderProfile,
} from "./Header";
import { useNotificationSheet } from "@/features/notifications/components/NotificationSheetProvider";
import { HeaderCelebrationButton } from "@/features/celebrations/components/HeaderCelebrationButton";

type TabHeaderProps =
  | {
      variant: "profile";
      showNotification?: boolean;
      onAnalyzePress?: () => void;
    }
  | {
      variant: "title";
      title: string;
      showNotification?: boolean;
      onAnalyzePress?: () => void;
    };

export function TabHeader(props: TabHeaderProps) {
  const { open } = useNotificationSheet();
  const showNotification = props.showNotification ?? true;
  const { userName, avatarUrl, role } = useHeaderUser();

  return (
    <SafeAreaView edges={["top"]} className="border-b border-line-soft bg-surface">
      <View className="min-h-[60px] flex-row items-center justify-between gap-2 px-4 py-2.5">
        {props.variant === "profile" ? (
          <HeaderProfile
            userName={userName}
            avatarUrl={avatarUrl}
            role={role}
          />
        ) : (
          <Text numberOfLines={1} className="min-w-0 flex-1 text-heading font-bold text-fg">
            {props.title}
          </Text>
        )}

        <View className="shrink-0 flex-row items-center gap-1.5">
          <HeaderCelebrationButton />

          {props.onAnalyzePress ? (
            <HeaderAnalyzeButton onPress={props.onAnalyzePress} />
          ) : null}

          {showNotification ? (
            <HeaderNotificationButton onPress={open} />
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
