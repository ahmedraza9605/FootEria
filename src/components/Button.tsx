import { useRef } from "react";
import {
    ActivityIndicator,
    Animated,
    GestureResponderEvent,
    Platform,
    Pressable,
    Text,
    TextStyle,
    ViewStyle,
} from "react-native";

import {
  AppAppearance,
  customerRadius,
  radius,
  useAppTheme,
} from "@/hooks/useAppTheme";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = {
  label: string;
  onPress: (event: GestureResponderEvent) => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
  appearance?: AppAppearance;
};

const SIZE_STYLES: Record<ButtonSize, { paddingVertical: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { paddingVertical: 8, paddingHorizontal: 14, fontSize: 13 },
  md: { paddingVertical: 14, paddingHorizontal: 20, fontSize: 15 },
  lg: { paddingVertical: 17, paddingHorizontal: 24, fontSize: 16 },
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  icon,
  fullWidth = false,
  style,
  accessibilityLabel,
  appearance = "standard",
}: ButtonProps) {
  const { colors, isDark } = useAppTheme(appearance);
  const scale = useRef(new Animated.Value(1)).current;
  const isInteractive = !disabled && !loading;

  const animateTo = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: Platform.OS !== "web",
      speed: 40,
      bounciness: 6,
    }).start();
  };

  const palette: Record<ButtonVariant, { bg: string; fg: string; borderColor?: string }> = {
    primary: { bg: colors.primary, fg: colors.white },
    secondary: { bg: colors.secondary, fg: colors.white },
    danger: { bg: colors.error, fg: colors.white },
    outline: { bg: "transparent", fg: colors.primary, borderColor: colors.primary },
    ghost: { bg: "transparent", fg: colors.textPrimary },
  };

  const { bg, fg, borderColor } = palette[variant];
  const sizeStyle = SIZE_STYLES[size];

  const containerStyle: ViewStyle = {
    backgroundColor: bg,
    borderRadius: appearance === "customer" ? customerRadius.sm : radius.md,
    paddingVertical: sizeStyle.paddingVertical,
    paddingHorizontal: sizeStyle.paddingHorizontal,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    width: fullWidth ? "100%" : undefined,
    opacity: disabled ? 0.5 : 1,
    ...(borderColor ? { borderWidth: 1.5, borderColor } : null),
    ...(appearance === "standard" &&
    variant !== "outline" &&
    variant !== "ghost" &&
    !isDark
      ? {
          shadowColor: colors.shadow,
          shadowOpacity: 1,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: 3,
        }
      : null),
  };

  const textStyle: TextStyle = {
    color: fg,
    fontSize: sizeStyle.fontSize,
    fontWeight: "700",
  };

  return (
    <Pressable
      onPress={isInteractive ? onPress : undefined}
      onPressIn={() => isInteractive && animateTo(0.96)}
      onPressOut={() => isInteractive && animateTo(1)}
      disabled={!isInteractive}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      accessibilityLabel={accessibilityLabel ?? label}
    >
      <Animated.View style={[containerStyle, style, { transform: [{ scale }] }]}>
        {loading ? (
          <ActivityIndicator size="small" color={fg} />
        ) : (
          <>
            {icon}
            <Text style={textStyle}>{label}</Text>
          </>
        )}
      </Animated.View>
    </Pressable>
  );
}
