import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { Icon, type IconName } from "@/shared/ui/Icon";
import { colors, getAndroidRipple, palette, pressFeedback } from "@/shared/ui/theme";

export type IconButtonVariant = "ghost" | "subtle" | "surface" | "brand" | "success" | "danger" | "overlay";

type IconButtonProps = {
  icon: IconName;
  /** Required: icon-only buttons need a spoken label. */
  accessibilityLabel: string;
  onPress?: () => void;
  variant?: IconButtonVariant;
  isDisabled?: boolean;
  /** Small dot in the corner, e.g. "filters applied" or unread. */
  hasIndicator?: boolean;
  /** Overrides the dot, e.g. an unread count badge. */
  badge?: ReactNode;
};

const VARIANTS: Record<IconButtonVariant, { idle: string; pressed: string; icon: string }> = {
  ghost: { idle: "bg-transparent", pressed: "bg-subtle", get icon() { return colors.text; } },
  subtle: { idle: "bg-subtle", pressed: "bg-line", get icon() { return colors.text; } },
  /** White circle on the grey screen background, e.g. header back buttons. */
  surface: { idle: "bg-surface", pressed: "bg-line", get icon() { return colors.text; } },
  brand: { idle: "bg-brand-subtle", pressed: "bg-brand-border", get icon() { return colors.brandStrong; } },
  /** Solid fill for a primary quick action, e.g. calling someone. */
  success: { idle: "bg-success", pressed: "bg-success-fg", get icon() { return colors.textInverse; } },
  /** Destructive actions, e.g. deleting a record from its header. */
  danger: { idle: "bg-error-subtle", pressed: "bg-error-subtle opacity-70", get icon() { return colors.danger; } },
  /** On photos and dark full-screen viewers: stays white in both themes. */
  overlay: { idle: "bg-white/15", pressed: "bg-white/25", get icon() { return palette.white; } },
};

/** 40px round icon action (44px touch target via hitSlop) for headers and toolbars. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = "subtle",
  isDisabled = false,
  hasIndicator = false,
  badge,
}: IconButtonProps) {
  const style = VARIANTS[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled }}
      android_ripple={getAndroidRipple(variant === "success" || variant === "overlay" ? "solid" : "surface", { isBorderless: true, radius: 22 })}
    >
      {({ pressed }) => (
        <View
          className={`h-10 w-10 items-center justify-center rounded-full ${pressed && pressFeedback.showsPressedHighlight ? style.pressed : style.idle}`}
          style={{ opacity: isDisabled ? 0.4 : 1 }}
        >
          <Icon name={icon} size={20} color={style.icon} />
          {badge ?? (hasIndicator ? (
            <View className="absolute right-2 top-2 h-2 w-2 rounded-full border border-surface bg-brand" />
          ) : null)}
        </View>
      )}
    </Pressable>
  );
}
