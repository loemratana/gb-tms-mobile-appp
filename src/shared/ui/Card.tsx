import type { ReactNode } from "react";
import { Pressable, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";

export type CardVariant = "default" | "subtle";

type CardProps = Pick<ViewProps, "accessibilityLabel" | "accessibilityHint"> & {
  children: ReactNode;
  /** `default` = surface with a soft shadow; `subtle` = filled panel for summaries. */
  variant?: CardVariant;
  /** Drop the built-in padding (e.g. for lists of rows with their own padding). */
  isFlush?: boolean;
  onPress?: () => void;
  className?: string;
  style?: StyleProp<ViewStyle>;
};

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: "bg-surface",
  subtle: "bg-subtle",
};

/** Content container. Flat surface cards without borders or shadows (docs/DESIGN_SYSTEM.md). */
export function Card({ children, variant = "default", isFlush = false, onPress, className = "", style, ...a11y }: CardProps) {
  const classes = `rounded-2xl ${VARIANT_CLASSES[variant]} ${isFlush ? "" : "p-4"} ${className}`.trim();

  if (!onPress) {
    return (
      <View className={classes} style={style} {...a11y}>
        {children}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className={`${classes} active:bg-field`}
      style={style}
      {...a11y}
    >
      {children}
    </Pressable>
  );
}
