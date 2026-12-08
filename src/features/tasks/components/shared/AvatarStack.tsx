import { Text, View } from "react-native";

import type { TaskPerson } from "@/features/tasks/types/taskView.types";
import { Avatar, type AvatarSize } from "@/features/users/components/Avatar";
import { Icon } from "@/shared/ui/Icon";
import { colors } from "@/shared/ui/theme";

type AvatarStackProps = {
  people: TaskPerson[];
  maxVisible?: number;
  size?: AvatarSize;
};

/** Overlapping avatar stack with crisp surface cutout rings, overflow pill, and unassigned state. */
export function AvatarStack({ people, maxVisible = 3, size = 28 }: AvatarStackProps) {
  if (people.length === 0) {
    return (
      <View
        className="flex-row items-center gap-1.5 self-start rounded-full bg-field px-2.5 py-1"
        accessible
        accessibilityLabel="Unassigned"
      >
        <Icon name="person-outline" size={12} color={colors.textSubtle} />
        <Text className="text-micro font-medium text-fg-soft">Unassigned</Text>
      </View>
    );
  }

  const visible = people.slice(0, maxVisible);
  const hiddenCount = people.length - visible.length;
  const overlap = Math.round(size * 0.3);
  const countLabel = hiddenCount > 99 ? "99+" : `+${hiddenCount}`;
  const countFontSize = size <= 24 ? 9 : size <= 32 ? 10 : 11;

  return (
    <View
      className="flex-row items-center"
      accessible
      accessibilityLabel={`Assigned to ${people.map((person) => person.name).join(", ")}`}
    >
      {visible.map((person, index) => (
        <View
          key={`${person.id ?? person.name}-${index}`}
          className="rounded-full"
          style={{
            marginLeft: index > 0 ? -overlap : 0,
            padding: 2,
            backgroundColor: colors.surface,
            zIndex: index + 1,
          }}
        >
          <Avatar name={person.name} imageUrl={person.avatarUrl} size={size} />
        </View>
      ))}
      {hiddenCount > 0 ? (
        <View
          className="rounded-full"
          style={{
            marginLeft: -overlap,
            padding: 2,
            backgroundColor: colors.surface,
            zIndex: visible.length + 1,
          }}
        >
          <View
            className="items-center justify-center rounded-full"
            style={{
              minWidth: size,
              height: size,
              paddingHorizontal: hiddenCount >= 10 ? 6 : 0,
              backgroundColor: colors.text,
            }}
          >
            <Text style={{ fontSize: countFontSize, fontWeight: "700", color: colors.textInverse }}>
              {countLabel}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}
