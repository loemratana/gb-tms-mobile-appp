import { useRouter } from "expo-router";
import { useRef } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";

import { ScreenHeader } from "@/shared/ui/layout/ScreenHeader";
import { useTabBarInset } from "@/shared/ui/navigation/useTabBarInset";
import { Avatar } from "@/features/users/components/Avatar";
import { Badge } from "@/shared/ui/Badge";
import { Button } from "@/shared/ui/Button";
import { IconButton } from "@/shared/ui/IconButton";
import { StateView } from "@/shared/ui/StateView";
import { getCelebrationsPathForRole, getMyProgressPathForRole, getSettingsPathForRole } from "@/features/auth/utils/navigation";
import {
  EditProfileBottomSheet,
  type EditProfileBottomSheetRef,
} from "@/features/profile/components/EditProfileBottomSheet";
import { ProfileSkeleton } from "@/features/profile/components/ProfileSkeleton";
import { SettingsGroup, SettingsRow } from "@/features/profile/components/SettingsList";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { useSignOutConfirmation } from "@/features/profile/hooks/useSignOutConfirmation";
import { PerformanceOverview } from "@/features/team/components/PerformanceOverview";
import { useAuthStore } from "@/features/auth/stores/authStore";
import type { ProfileDetail } from "@/features/profile/utils/profile";
import { colors, toneColors } from "@/shared/ui/theme";

/** Icon square colour per detail, iOS Settings style. Functions: read on render so they follow light/dark. */
const DETAIL_ICON_BACKGROUND: Record<ProfileDetail["key"], () => string> = {
  email: () => colors.brand,
  phone: () => colors.success,
  birthday: () => toneColors.error.color,
  position: () => colors.warning,
  department: () => toneColors.violet.color,
  manager: () => colors.info,
};

/** Profile tab for both roles: who you are, your performance, a way into Settings, and sign-out. */
export default function ProfileScreen() {
  const router = useRouter();
  const role = useAuthStore((state) => state.user?.role);
  const tabBarInset = useTabBarInset();
  const editSheetRef = useRef<EditProfileBottomSheetRef>(null);
  const profile = useProfile();
  const confirmSignOut = useSignOutConfirmation();
  const { user } = profile;

  const openSettings = () => {
    if (role) router.push(getSettingsPathForRole(role));
  };

  const header = (
    <ScreenHeader
      title="Profile"
      actions={<IconButton icon="settings-outline" variant="subtle" accessibilityLabel="Settings" onPress={openSettings} />}
    />
  );

  if (profile.isLoading) {
    return (
      <View className="flex-1 bg-screen">
        {header}
        <ProfileSkeleton />
      </View>
    );
  }

  if (profile.isError) {
    return (
      <View className="flex-1 bg-screen">
        {header}
        <View className="flex-1 justify-center px-4">
          <StateView
            variant="error"
            title="Couldn't load your profile"
            message="Check your connection and try again."
            actionLabel="Try again"
            onPressAction={profile.refetch}
          />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-screen">
      {header}

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: tabBarInset + 24, gap: 24 }}
        refreshControl={<RefreshControl refreshing={profile.isRefreshing} onRefresh={profile.refetch} />}
      >
        {/* Identity */}
        <View className="items-center bg-surface px-4 pb-6 pt-3">
          <Avatar name={user.name || "?"} imageUrl={user.avatarUrl} size={88} />
          <Text
            className="mt-3 text-display font-bold text-fg text-center"
            numberOfLines={2}
          >
            {user.name}
          </Text>
          {user.role ? (
            <View className="mt-2">
              <Badge label={user.role} tone="info" />
            </View>
          ) : null}
          <View className="mt-4">
            <Button
              label="Edit profile"
              icon="create-outline"
              variant="primary"
              size="sm"
              isFullWidth={false}
              onPress={() => editSheetRef.current?.present()}
            />
          </View>
        </View>

        {/* Performance */}
        <View className="px-4">
          <PerformanceOverview title="My performance" userId={profile.currentUser?.id} />
        </View>

        {/* Details — every field, with "Not set" for the ones this account doesn't have */}
        {profile.details.length > 0 ? (
          <SettingsGroup title="Details">
            {profile.details.map((detail) => (
              <SettingsRow
                key={detail.key}
                icon={detail.icon}
                iconBackground={DETAIL_ICON_BACKGROUND[detail.key]()}
                label={detail.label}
                description={detail.value ?? "Not set"}
                isDescriptionEmpty={detail.value === null}
                isValueSelectable={detail.value !== null}
              />
            ))}
          </SettingsGroup>
        ) : null}

        {/* Streak, weekly recap and celebrations live on their own screens so Profile stays short. */}
        <SettingsGroup>
          <SettingsRow
            icon="flame"
            iconBackground={toneColors.warning.color}
            label="My progress"
            description="On-time streak and weekly recap"
            onPress={role ? () => router.push(getMyProgressPathForRole(role)) : undefined}
          />
          <SettingsRow
            icon="gift"
            iconBackground={toneColors.error.color}
            label="Celebrations"
            description="Birthdays, top places and wishes you received"
            onPress={role ? () => router.push(getCelebrationsPathForRole(role)) : undefined}
          />
        </SettingsGroup>

        {/* Sign out — kept apart from ordinary settings */}
        <View className="px-4">
          <Button label="Sign out" icon="log-out-outline" variant="destructive" onPress={() => confirmSignOut()} />
        </View>
      </ScrollView>

      <EditProfileBottomSheet ref={editSheetRef} />
    </View>
  );
}
