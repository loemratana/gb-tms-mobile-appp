import { ActivityIndicator, Pressable, Text, View, type PressableProps } from "react-native";

import { Icon, type IconName } from "@/shared/ui/Icon";
import { colors, controlShape, getAndroidRipple, pressFeedback, type RippleSurface } from "@/shared/ui/theme";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive" | "success";
export type ButtonSize = "lg" | "md" | "sm";

type ButtonProps = Omit<PressableProps, "children" | "style"> & {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and blocks presses. The label stays for screen readers. */
  isLoading?: boolean;
  icon?: IconName;
  iconPosition?: "left" | "right";
  isFullWidth?: boolean;
};

const VARIANT_CLASSES: Record<ButtonVariant, { container: string; text: string; pressed: string }> = {
  primary: { container: "bg-brand", text: "text-white", pressed: "bg-brand-strong" },
  secondary: { container: "bg-subtle", text: "text-fg", pressed: "bg-line" },
  outline: { container: "border border-line bg-surface", text: "text-fg", pressed: "bg-field" },
  ghost: { container: "bg-transparent", text: "text-brand-strong", pressed: "bg-brand-subtle" },
  destructive: { container: "bg-error", text: "text-white", pressed: "bg-error-fg" },
  success: { container: "bg-success", text: "text-white", pressed: "bg-success-fg" },
};

/** Filled variants get a light ripple; tonal and text variants a dark one. */
const RIPPLE_SURFACE: Record<ButtonVariant, RippleSurface> = {
  primary: "solid",
  secondary: "surface",
  outline: "surface",
  ghost: "surface",
  destructive: "solid",
  success: "solid",
};

const SPINNER_COLOR: Record<ButtonVariant, string> = {
  get primary() { return colors.textInverse; },
  get secondary() { return colors.text; },
  get outline() { return colors.text; },
  get ghost() { return colors.brandStrong; },
  get destructive() { return colors.textInverse; },
  get success() { return colors.textInverse; },
};

/**
 * The app's one button. Variants and sizes are documented in docs/DESIGN_SYSTEM.md.
 * Android: Material 3 pill with a ripple. iOS: rounded rectangle that darkens while pressed.
 */
export function Button({
  label,
  variant = "primary",
  size = "md",
  isLoading = false,
  icon,
  iconPosition = "left",
  isFullWidth = true,
  disabled,
  hitSlop,
  ...rest
}: ButtonProps) {
  const classes = VARIANT_CLASSES[variant];
  const isDisabled = Boolean(disabled) || isLoading;
  const sizeClass =
    size === "lg" ? "h-[52px] px-6 gap-2" : size === "md" ? "h-12 px-5 gap-2" : "h-9 px-3.5 gap-1.5";
  const textSize = size === "sm" ? "text-body-sm" : "text-headline";
  const iconSizePx = size === "sm" ? 16 : 18;
  const resolvedHitSlop = hitSlop ?? (size === "sm" ? { top: 4, bottom: 4 } : undefined);

  return (
    <Pressable
      {...rest}
      hitSlop={resolvedHitSlop}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      android_ripple={getAndroidRipple(RIPPLE_SURFACE[variant])}
      className={isFullWidth ? "w-full" : "self-start"}
      // Clips the Android ripple to the button's shape.
      style={{ borderRadius: controlShape.buttonRadius, overflow: "hidden" }}
    >
      {({ pressed }) => (
        <View
          className={`flex-row items-center justify-center ${controlShape.buttonRadiusClass} ${sizeClass} ${
            pressed && !isDisabled && pressFeedback.showsPressedHighlight ? classes.pressed : classes.container
          }`}
          style={{ opacity: isDisabled && !isLoading ? 0.5 : 1 }}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={SPINNER_COLOR[variant]} />
          ) : (
            <>
              {icon && iconPosition === "left" ? (
                <Icon name={icon} size={iconSizePx} color={SPINNER_COLOR[variant]} />
              ) : null}
              <Text className={`${textSize} font-semibold ${classes.text}`} numberOfLines={1}>
                {label}
              </Text>
              {icon && iconPosition === "right" ? (
                <Icon name={icon} size={iconSizePx} color={SPINNER_COLOR[variant]} />
              ) : null}
            </>
          )}
        </View>
      )}
    </Pressable>
  );
}
